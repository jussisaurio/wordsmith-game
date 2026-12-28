"""Optional audio conversion tests. Run with python3 tools/transcribe_test.py."""
import unittest
import numpy as np
from transcribe import RATE, arrange


class ArrangementTest(unittest.TestCase):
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
