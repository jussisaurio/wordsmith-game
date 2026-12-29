"""Optional audio conversion tests. Run with python3 tools/transcribe_test.py."""
import unittest
import numpy as np
from transcribe import RATE, arrange, loop_tempos, snapped


class ArrangementTest(unittest.TestCase):
    def test_loop_tempos(self):
        for bpm, meter in [(80, 3), (96, 4), (120, 4), (144, 3)]:
            beat = round(60 * RATE / bpm)
            audio = np.zeros(beat * meter * 4)
            t = np.arange(600) / RATE
            for i in range(0, len(audio), beat):
                audio[i:i+600] = np.sin(2 * np.pi * 440 * t) * np.exp(-100 * t)
            self.assertAlmostEqual(loop_tempos(audio, meter)[0], bpm, places=2)

    def test_no_pulse(self):
        with self.assertRaises(ValueError):
            loop_tempos(np.zeros(4 * RATE), 4)

    def test_short_clip(self):
        audio = np.sin(2 * np.pi * 440 * np.arange(RATE) / RATE)
        self.assertEqual(arrange(audio, 30, 1, 1)['bars'], 1)

    def test_tempo_change_keeps_simultaneous_notes_aligned(self):
        t = np.arange(3*RATE)/RATE
        samples = np.zeros_like(t)
        for start, freq in [(0, 110), (1, 330), (1, 523.25), (2, 440)]:
            samples += .25*np.sin(2*np.pi*freq*t)*(t>=start)*(t<start+.45)
        score = snapped(samples, 4, 2, [[0, 0], [4, 1], [8, 3]])
        self.assertEqual(score['tempo'], [[4, 60]])
        starts = {(n[0], n[1]) for lane in score['tracks'] for n in lane['notes']}
        self.assertTrue({(0, 45), (4, 64), (4, 72), (6, 69)} <= starts, starts)
        for grid in [[], [[0, 0], [8, 4]], [[0, 0], [4, 0], [8, 3]], [[0, 0], [7, 3]]]:
            with self.assertRaises(ValueError):
                snapped(samples, 4, 2, grid)

    def test_silence(self):
        with self.assertRaises(ValueError):
            arrange(np.zeros(RATE * 2), 120, 4, 2)

    def test_fundamental_and_melody(self):
        t = np.arange(2 * RATE) / RATE
        pcm = .4 * np.sin(2 * np.pi * 110 * t)
        pcm += .3 * np.sin(2 * np.pi * np.where(t < 1, 440, 523.25) * t)
        score = arrange(pcm, 120, 4, 2)
        bass, _, lead, _ = score['tracks']
        self.assertEqual(score['bars'], 1)
        self.assertEqual(bass['notes'][0][1], 45)
        self.assertEqual(lead['notes'][0][1], 69)
        self.assertEqual(lead['notes'][-1][1], 72)
        self.assertEqual(lead['notes'][-1][0], 4)


if __name__ == '__main__':
    unittest.main()
