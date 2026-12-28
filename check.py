"""Replay the four small examples from the public Golden Spectrum studies.

This verifier only needs Python 3.10+. The two full binary grids use 0 for a hit.
The 20-clue search is independent of the data in those grids.
"""
from collections import Counter
from functools import cache
from itertools import combinations, product
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
POINTS = "ABCDEFGHIJKLM"


def require(test, message):
    if not test:
        raise ValueError(message)


def hits(rows):
    n = len(rows)
    require(all(len(row) == n and set(row) <= set("01") for row in rows), "Bad grid")
    return ["".join(p for p, bit in zip(POINTS, row) if bit == "0") for row in rows]


def cut_count(rows):
    """Maximise over every strict transition, including ones that skip levels."""
    sets = [frozenset(row) for row in rows]

    @cache
    def depth(left):
        smaller = {left & row for row in sets if left - row}
        return max((1 + depth(s) for s in smaller), default=0)

    return depth(frozenset().union(*sets))


def validate(lines):
    require(len(lines) == 13 and all(len(s) == 4 for s in lines), "Line sizes")
    require(Counter("".join(lines)) == Counter(POINTS * 4), "Point degrees")
    pairs = Counter(pair for line in lines for pair in combinations(sorted(line), 2))
    require(pairs == Counter(combinations(POINTS, 2)), "Incomplete or repeated pair")
    require(all(len(set(x) & set(y)) == 1 for x, y in combinations(lines, 2)), "Intersection")


def reconstruct(raw):
    require(cut_count(hits(raw)) == 3, "Unexpected dimension for grid 1")
    # Remove the all-hit axes for zero, then put tests on the rows.
    visible = [row for row in raw if "1" in row]
    tests = hits([col for col in zip(*visible) if "1" in col])
    require(len(tests) == 12, "Expected 12 recorded tests")
    seen = Counter("".join(tests))
    missing = "".join(p for p in POINTS[:-1] if seen[p] == 3)
    completed = [s + ("M" if len(s) == 3 else "") for s in tests] + [missing]
    validate(completed)
    require(missing == "AEIK" and [i for i, s in enumerate(completed, 1) if "M" in s] == [1, 2, 9, 10],
            "Unexpected reconstruction")
    return tests, completed


# Index all 715 possible lines by the six point pairs that each would use.
PAIRS = list(combinations(POINTS, 2))
PAIR_BITS = {pair: 1 << i for i, pair in enumerate(PAIRS)}
MASK = {"".join(line): sum(PAIR_BITS[p] for p in combinations(line, 2))
        for line in combinations(POINTS, 4)}
CONTAINS = {bit: [line for line, mask in MASK.items() if mask & bit] for bit in PAIR_BITS.values()}


def planes(clues):
    """Enumerate named point geometries. Unused test labels are irrelevant."""
    options = [[line for line in MASK if set(need) <= set(line)] for need in clues]
    options.sort(key=len)
    answers = set()

    def visit(chosen, free):
        if not free:
            validate(chosen)
            answers.add(tuple(sorted(chosen)))
            return
        # Complete the constrained tests first. After that, picking a fixed
        # uncovered pair avoids permuting the remaining, unlabelled lines.
        named = len(chosen) < len(options)
        choices = options[len(chosen)] if named else CONTAINS[free & -free]
        for line in choices:
            if MASK[line] & free != MASK[line]:
                continue
            if named and any(set(line).isdisjoint(other) for other in chosen):
                continue
            visit(chosen + [line], free ^ MASK[line])

    visit([], (1 << len(PAIRS)) - 1)
    return answers


def clue_results(clues, counts, original):
    target = tuple(sorted(original))
    require(sum(map(len, clues.values())) == 20 and planes(clues.values()) == {target}, "Certificate")
    results = {}
    for test, points in clues.items():
        for point in points:
            key = point + test
            keep = points.replace(point, "")
            changed = dict(clues, **{test: keep})
            found = planes(changed.values())
            require(len(found) == counts[key] and target in found, f"Wrong plane count for {key}")
            frequencies = Counter(next(s for s in plane if set(keep) <= set(s)) for plane in found)
            actual = original[int(test) - 1]
            require(frequencies[actual] == 1, f"Ambiguous original for {key}")
            results[key] = {"count": len(found), "lines": dict(sorted(frequencies.items()))}
    require(len(results) == len(counts) == 20, "Removal coverage")
    return results


def combine(x, y):
    if x == y:
        return x
    return next(n for n in range(3) if n != x and n != y)


def replay():
    data = json.loads((ROOT / "examples.json").read_text())
    for x, y in product(range(3), repeat=2):
        require(combine(0, combine(x, y)) == (x + y) % 3, "Triple arithmetic")
    print("GS54   All 9 ordered choices give addition modulo three.")
    rows = hits(data["gs73_record_2201"])
    require(rows == ["ABCD", "B", "AB", "BD"] and cut_count(rows) == 2, "Cut chain")
    print("GS73   Record 2201 has longest chain 2, effective order 4.")
    tests, lines = reconstruct(data["gs74_grid_1"])
    print("GS74   Missing line AEIK. M on 1, 2, 9, 10. All 78 pairs and 78 intersections checked.")
    clues = data["gs75_clues"]
    results = clue_results(clues, data["gs75_counts"], lines)
    print("GS75   One plane with all 20 clues. All 20 single omissions match the published counts.")
    return {"tests": tests, "clues": clues, "drops": results, "rows": rows}


if __name__ == "__main__":
    replay()
