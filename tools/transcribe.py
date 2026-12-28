"""Estimate an editable four-voice arrangement from a steady-tempo recording."""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

RATE = 12000
PITCH = np.arange(30, 89)
FREQ = 440 * 2.0 ** ((PITCH - 69) / 12)


def decode(path):
    command = ['ffmpeg', '-v', 'error', '-nostdin', '-i', str(path.resolve()),
               '-t', '601', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.check_output(command), dtype='<f4')


def loop_tempos(samples, meter):
    """Rank whole-bar tempos by periodic attacks in a trimmed audio loop."""
    seconds = len(samples) / RATE
    if not 3 <= seconds <= 600 or not np.isfinite(samples).all():
        raise ValueError('Tempo detection needs a complete loop of 3 seconds to 10 minutes')
    # Spectral flux finds a bright attack even while lower voices sustain.
    # Work in small batches to avoid a full-recording spectrogram in memory.
    size, hop = 720, 60
    padded = np.pad(samples, (size // 2, size // 2), mode='wrap')
    frames = np.lib.stride_tricks.sliding_window_view(padded, size)[::hop]
    window = np.hanning(size)
    flux = []
    for pos in range(0, len(frames) - 1, 256):
        block = frames[pos:pos + 257] * window
        bins = np.abs(np.fft.rfft(block))[:, :150]
        attacks = np.maximum(0, np.diff(np.log1p(4 * bins), axis=0))
        flux.extend(attacks.sum(axis=1))
    strength = np.abs(np.fft.rfft(flux - np.mean(flux)))
    candidates = []
    for bars in range(1, 513):
        beats = bars * meter
        bpm = beats * 60 / seconds
        if not 60 <= bpm <= 160:
            continue
        # The strongest repeating sound can be an eighth note. Include it
        # without assuming that every such attack marks a quarter note.
        energy = strength[beats] + .65 * strength[beats * 2] + .25 * strength[beats * 4]
        candidates.append((float(energy), bpm))
    if not candidates or max(candidates)[0] < 1e-4:
        raise ValueError('No steady tempo found. Supply --bpm for this recording')
    return [bpm for _, bpm in sorted(candidates, reverse=True)]


def spectrum(samples, step, count):
    # Two frames per step. A wide window resolves the low notes. A narrower
    # one follows quick attacks on top. Work in batches even on long songs.
    centres = np.rint((np.arange(count * 2) + .5) * step * RATE / 2).astype(int)
    levels = np.empty((len(centres), len(PITCH)))
    for lower, upper, size in [(0, 20, 4800), (20, len(PITCH), 2400)]:
        padded = np.pad(samples, (size // 2, size // 2 + round(step * RATE)))
        windows = np.lib.stride_tricks.sliding_window_view(padded, size)
        window = np.hanning(size)
        for start in range(0, len(centres), 64):
            batch = centres[start:start + 64]
            frames = windows[batch] * window
            spec = np.abs(np.fft.rfft(frames, RATE)) * 4 / size
            for i in range(lower, upper):
                f = FREQ[i]
                lo, hi = round(f * .983), round(f * 1.017)
                peak = spec[:, lo:hi + 1].max(axis=1)
                # Penalize spill from a neighbour, particularly down in the bass.
                sides = np.minimum(spec[:, round(f * .945)], spec[:, round(f * 1.055)])
                levels[start:start + len(batch), i] = np.maximum(0, peak - .65 * sides)
    return levels.reshape(count, 2, -1)


def key_weights(energy):
    # Infer a soft key preference. Never forbid accidentals.
    chroma = np.array([energy[:, PITCH % 12 == k].sum() for k in range(12)])
    scale = np.array([0, 2, 4, 5, 7, 9, 11])
    scores = [chroma[(scale + root) % 12].sum() for root in range(12)]
    root = np.argmax(scores)
    weight = np.ones(12)
    if scores[root] > .8 * chroma.sum():
        weight[:] = .35
        weight[(scale + root) % 12] = 1
    return weight[PITCH % 12]


def voice(energy, low, high, jump, quiet):
    # Viterbi path through sounding pitches plus a rest. A strong attack can
    # justify a leap. A weak harmonic shouldn't displace a sustained note.
    use = (PITCH >= low) & (PITCH <= high)
    pitches = np.append(PITCH[use], 0)
    values = energy[:, use]
    reward = np.column_stack((values, np.full(len(values), quiet)))
    distance = np.abs(pitches[:, None] - pitches)
    cost = jump * ((distance != 0) + np.minimum(distance, 12) / 9)
    cost[distance >= 10] *= 1.65
    cost[:-1, -1] = cost[-1, :-1] = jump * .65
    best = reward[0]
    prev = []
    for row in reward[1:]:
        options = best[:, None] - cost
        prev.append(options.argmax(axis=0))
        best = row + options.max(axis=0)
    path = [best.argmax()]
    for choices in reversed(prev):
        path.append(choices[path[-1]])
    return pitches[path[::-1]]


def notes(path, energy, limit):
    events = []
    for at, pitch in enumerate(path):
        if pitch == 0:
            continue
        i = pitch - PITCH[0]
        strength = energy[at, i]
        attack = at and strength > 1.8 * energy[at - 1, i]
        velocity = int(np.clip(round(36 + 60 * strength ** .6), 30, 115))
        if at and path[at - 1] == pitch and not attack and events[-1][2] < limit:
            events[-1][2] += 1
            events[-1][3] = max(events[-1][3], velocity)
        else:
            events.append([at, int(pitch), 1, velocity])
    return events


def arrange(samples, bpm, meter, division):
    seconds = len(samples) / RATE
    if not 1 <= seconds <= 600 or not np.isfinite(samples).all():
        raise ValueError('Expected 1 second to 10 minutes of finite audio')
    step = 60 / bpm / division
    steps = max(1, round(seconds / step))
    bars = int(np.ceil(steps / (division * meter)))
    if bars > 512 or bars * meter * 60 / bpm > 600:
        raise ValueError('Too many bars for the synth')
    frames = spectrum(samples, step, steps)
    levels = .38 * frames[:, 0] + .62 * frames[:, 1]
    reference = np.percentile(levels.max(axis=1), 93)
    if reference < 1e-5:
        raise ValueError('No audible pitches detected')
    energy = levels / reference
    weighted = energy * key_weights(energy)
    bass = voice(weighted, 33, 52, .16, .08)
    # Discount common string overtones before following the upper voices.
    clean = weighted.copy()
    for interval, fraction in [(12, .36), (19, .23), (24, .12)]:
        clean[:, interval:] -= weighted[:, :-interval] * fraction
    clean = np.maximum(clean, 0)
    lead = voice(clean * np.clip((PITCH - 57) / 12, .25, 1.15), 60, 87, .145, .055)
    for selected in [lead, bass]:
        clean[np.abs(selected[:, None] - PITCH) <= 1] = 0
    middle = voice(clean, 50, 72, .12, .055)
    # Follow the strongest new attack in each cell independently of the
    # sustained melody. This recovers the arpeggios underneath long notes.
    previous = np.vstack((np.zeros_like(frames[0, 0]), frames[:-1, 1]))
    onset = np.maximum(0, frames.max(axis=1) - previous) / reference
    onset *= key_weights(energy)
    onset[:, PITCH < 45] = 0
    onset[:, PITCH > 81] = 0
    for selected in [bass, middle, lead]:
        onset[np.abs(selected[:, None] - PITCH) <= 1] = 0
    plucks = PITCH[onset.argmax(axis=1)]
    plucks[onset.max(axis=1) < .085] = 0
    tracks = []
    for path, instrument, gain in [(bass, 'bass', .55), (middle, 'harp', .86),
                                   (lead, 'lute', .71), (plucks, 'bell', .62)]:
        tracks.append(dict(voice=instrument, gain=gain, notes=notes(path, energy, meter * division)))
    return dict(version=1, title='Untitled', bpm=bpm, meter=meter, division=division,
                bars=bars, tracks=tracks)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('--bpm', type=float, help='Omit for a trimmed loop of whole bars')
    parser.add_argument('--meter', type=int, default=3, choices=range(1, 13))
    parser.add_argument('--division', type=int, default=2, choices=range(1, 9))
    args = parser.parse_args()
    if args.bpm is not None and not 30 <= args.bpm <= 300:
        parser.error('Tempo must be between 30 and 300 BPM')
    try:
        samples = decode(args.source)
        if args.bpm is None:
            guesses = loop_tempos(samples, args.meter)
            args.bpm = guesses[0]
            print('Estimated %.3f BPM for a complete loop. Other candidates' % args.bpm,
                  ', '.join('%.3f' % bpm for bpm in guesses[1:4]) or 'none', file=sys.stderr)
        result = arrange(samples, args.bpm, args.meter, args.division)
    except ValueError as error:
        parser.error(str(error))
    result['title'] = args.source.stem.replace('-', ' ').title()[:100]
    print(json.dumps(result, separators=(',', ':'), allow_nan=False))
