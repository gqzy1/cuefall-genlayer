import unittest
from pathlib import Path

source = Path("cuefall.py").read_text()
exec(source[source.index("def check"):source.index("class CueFall")])


class Audit(unittest.TestCase):
    def test_conflict_overrides_missing(self):
        self.assertEqual(analyze([[1,-1],[0,0]])["status"], "CONFLICT")

    def test_minimal(self):
        self.assertEqual(analyze([[1,1,1],[1,0,1],[1,1,0]])["cuts"], [[0,2],[0,1]])

    def test_missing(self):
        self.assertEqual(analyze([[0,0],[1,0]])["cuts"], [[]])

    def test_fragile(self):
        self.assertEqual(analyze([[1,0]])["status"], "FRAGILE")

    def test_duplicate(self):
        with self.assertRaisesRegex(Exception, "DUPLICATE"):
            audit_inputs(["Gate B","gate  b"],2,5,700)

    def test_invalid(self):
        for matrix in ([[True,0]], [[1]], [], [[1,2]]):
            with self.assertRaises(Exception):
                check(matrix, ["fact"], ["one","two"])

    def test_all_two_fact_three_feed_outages(self):
        from itertools import product
        outages = [set(i for i in range(3) if bits[i])
                   for bits in product((0, 1), repeat=3)]
        for cells in product((-1, 0, 1), repeat=6):
            matrix = [cells[:3], cells[3:]]
            failed = [off for off in outages if any(
                not any(x == 1 and i not in off for i, x in enumerate(row))
                for row in matrix)]
            expected = [sorted(off) for off in failed
                        if not any(other < off for other in failed)]
            self.assertCountEqual(analyze(matrix)["cuts"], expected)
