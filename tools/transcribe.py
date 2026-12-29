"""Estimate an editable arrangement from a steady-tempo recording."""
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


def spectrum(samples, step, count, centres=None):
    # Two frames per step. A wide window resolves the low notes. A narrower
    # one follows quick attacks on top. Work in batches even on long songs.
    if centres is None:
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
    return levels.reshape(count, -1, len(PITCH))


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


def ensemble(energy, step):
    """Trace independent attacks and releases instead of imposing one melody."""
    levels = energy.copy()
    for interval, fraction in [(12, .26), (19, .16), (24, .08), (28, .055), (31, .04), (36, .03)]:
        levels[:, interval:] -= np.maximum(levels[:, :-interval], 0) * fraction
    levels = np.maximum(0, levels) * key_weights(energy)
    # Reject the skirts of a stronger peak. Do not wrap the keyboard.
    raw = levels.copy()
    for distance in (1, 2):
        neighbours = np.maximum(np.pad(raw[:, :-distance], ((0, 0), (distance, 0))),
                                np.pad(raw[:, distance:], ((0, 0), (0, distance))))
        levels -= neighbours * np.where(PITCH < 42, .61, .32) / distance
    events = []
    for j, pitch in enumerate(PITCH):
        amp = levels[:, j]
        start = None
        for i, val in enumerate(np.r_[amp, 0]):
            before = amp[i-1] if i else 0
            burst = val > .24 and val > before * 1.86 and val-before > .15
            if start is not None and (val < .105 or ((i-start)*step > .18 and burst)):
                peak = amp[start:i].max()
                if peak > .185 and ((i-start)*step >= .115 or peak > .36):
                    velocity = round(min(115, 15 + peak**.78 * 72))
                    events.append((start, int(pitch), i-start, velocity))
                start = None
            if start is None and val > .145:
                start = i
    layers = []

    def section(voice, gain, pans):
        group = []
        for pan in pans:
            lane = dict(voice=voice, gain=gain, pan=pan, notes=[])
            layers.append(lane)
            group.append(lane['notes'])
        return group

    low = section('nylon', .59, [0, -.18])
    inner = section('nylon', .51, [-.35, .29, -.09])
    lead = section('nylon', .58, [.11, -.16, .29])
    top = section('flute', .33, [-.18, .24])
    spare = section('harp', .45, [-.28, .38])
    for start, pitch, length, velocity in sorted(events, key=lambda e: (e[0], -e[3])):
        lanes = low if pitch < 49 else inner if pitch < 61 else (
            top if pitch > 74 and length*step > .6 else lead)
        for notes in lanes + spare:
            if not notes or notes[-1][0] + notes[-1][2] <= start:
                notes.append([start, pitch, length, velocity])
                break
    if not any(t['notes'] for t in layers):
        raise ValueError('No sustained pitches detected')
    return [t for t in layers if t['notes']]


def snapped(samples, meter, division, grid):
    """Sample a regular musical grid while leaving the source audio unwarped."""
    duration = len(samples) / RATE
    if not 1 <= duration <= 600 or not np.isfinite(samples).all():
        raise ValueError('Expected 1 second to 10 minutes of finite audio')
    anchors = np.asarray(grid, dtype=float)
    if (anchors.ndim != 2 or anchors.shape[1] != 2 or not 2 <= len(anchors) <= 514
            or not np.isfinite(anchors).all() or anchors[0].any()
            or np.any(np.diff(anchors, axis=0) <= 0)):
        raise ValueError('Grid needs increasing [step, seconds] pairs starting at [0, 0]')
    steps, times = anchors.T
    count = int(steps[-1])
    if (np.any(steps != np.floor(steps)) or count % (meter * division)
            or count > 512 * meter * division or times[-1] > duration+.03):
        raise ValueError('Grid must cover whole bars within the recording')
    tempos = 60 * np.diff(steps) / (division * np.diff(times))
    if np.any((tempos < 30) | (tempos > 300)):
        raise ValueError('Grid implies a tempo outside 30–300 BPM')
    # Measure after the onset. Vary spacing with the local tempo, rather
    # than shortening the FFT window, which would blur bass pitches.
    edges = np.interp(np.arange(count+1), steps, times)
    positions = edges[:-1, None] + np.diff(edges)[:, None] * np.array([.23, .48, .66])
    centres = np.rint(np.minimum(duration, positions.ravel())*RATE).astype(int)
    step = duration/count
    levels = spectrum(samples, step, count, centres).mean(axis=1)
    peak = np.percentile(levels.max(axis=1), 93)
    if peak < 1e-5:
        raise ValueError('No audible pitches detected')
    changes = [[int(at), bpm] for at, bpm in zip(steps[1:-1], tempos[1:])]
    return dict(version=1, title='Untitled', bpm=tempos[0], tempo=changes, meter=meter,
                division=division, bars=count//(meter*division), tracks=ensemble(levels/peak, step))


def arrange(samples, bpm, meter, division, poly=False):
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
    if poly:
        return dict(version=1, title='Untitled', bpm=bpm, meter=meter, division=division,
                    bars=bars, tracks=ensemble(energy, step))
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
    parser.add_argument('--grid', type=Path, help='JSON anchors [[step, seconds], ...] for a changing tempo')
    parser.add_argument('--ensemble', action='store_true', help='Follow up to twelve overlapping voices')
    parser.add_argument('--meter', type=int, default=3, choices=range(1, 13))
    parser.add_argument('--division', type=int, default=2, choices=range(1, 9))
    args = parser.parse_args()
    if args.bpm is not None and not 30 <= args.bpm <= 300:
        parser.error('Tempo must be between 30 and 300 BPM')
    try:
        samples = decode(args.source)
        if args.grid and args.bpm is not None:
            parser.error('Choose --grid or --bpm')
        if args.grid:
            result = snapped(samples, args.meter, args.division, json.loads(args.grid.read_text()))
        elif args.bpm is None:
            guesses = loop_tempos(samples, args.meter)
            args.bpm = guesses[0]
            print('Estimated %.3f BPM for a complete loop. Other candidates' % args.bpm,
                  ', '.join('%.3f' % bpm for bpm in guesses[1:4]) or 'none', file=sys.stderr)
        if not args.grid:
            result = arrange(samples, args.bpm, args.meter, args.division, args.ensemble)
    except ValueError as error:
        parser.error(str(error))
    result['title'] = args.source.stem.replace('-', ' ').title()[:100]
    print(json.dumps(result, separators=(',', ':'), allow_nan=False))
