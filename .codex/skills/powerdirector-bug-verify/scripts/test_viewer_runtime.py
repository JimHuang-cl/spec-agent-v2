"""Optional Node synthetic-DOM test; browser interaction still needs manual QA."""
from pathlib import Path
import shutil
import subprocess
import unittest


class ViewerRuntimeTests(unittest.TestCase):
    @unittest.skipUnless(shutil.which('node'), 'Node unavailable; use documented browser checks for viewer')
    def test_shipped_viewer_state_round_trip(self):
        result = subprocess.run([shutil.which('node'), str(Path(__file__).with_name('test_evidence_viewer.cjs'))], capture_output=True, text=True, timeout=20)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('PASS:', result.stdout)
