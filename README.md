# Emergent Mathematics

**If we erase the numbers and keep only the relationships, how much mathematics can we recover?**

Suppose I tell you that every pair in a group of three numbers shares a prime factor. Does one prime have to divide all three?

Try **6, 10 and 12**. All three are even, so 2 divides them all. Now swap **12** for **15**. Each pair still shares a prime factor. For 6 and 10 it’s 2, for 6 and 15 it’s 3, and for 10 and 15 it’s 5. But no prime divides all three.

Ask each pair “Do you share a prime factor?” and both groups give the same answers. *Yes, yes, yes.*

What if we keep track of *which* prime divides *which* number? Each dot below means the prime on the left divides the number above it.

| Prime | 6 | 10 | 12 | Prime | 6 | 10 | 15 |
|:-----:|:-:|:--:|:--:|:-----:|:-:|:--:|:--:|
| **2** | ● | ● | ● | **2** | ● | ● |   |
| **3** | ● |   | ● | **3** | ● |   | ● |
| **5** |   | ● |   | **5** |   | ● | ● |

Imagine erasing every label. Each group still has six dots. Only the first has three dots in a single row. We can tell that one prime divides all three numbers even though we no longer know which prime it is.

## From prime factors to geometry

In the PolyLabs Research [Golden Spectrum studies](https://github.com/tripptytrip/golden-spectrum/tree/v0.25.0), we tried this with sequences of numbers. In one study, each mark meant that a prime divided at least one term of a sequence. In another, it meant that a prediction about where a zero would appear came true.

Once the labels are gone, **what has to be true in every system that follows the rules of the experiment and gives the same answers?**

The first two experiments show how a pattern of dots can determine a whole geometry. The third asks how many previous terms we need to generate the next term of a sequence. The fourth shows how to build addition from a rule for choosing among three objects.

[**Run all four experiments**](https://polylabs-research.net/emergent-mathematics) · [Offline HTML](https://github.com/PolyLabs-research/emergent-mathematics/releases/download/v0.1.1/explore.html) · [Two-page illustrated summary](summary.pdf) · [Verify the examples](#verify-the-examples)

[**Try the fifth experiment**](https://polylabs-research.net/emergent-mathematics#repair) · [Repair a damaged record](#5-repair-a-damaged-record) · [Follow the Lean proofs](#which-steps-does-lean-check)

## 1. Reconstruct a missing line

Each row of this table represents a line. A mark means the point at the top of that column lies on the line. One row and one column are missing. Can you work out which four points lie on the missing line?

[![A table of twelve observations next to a diagram of the completed plane. Gold diamonds recover the missing point M and the missing line A E I K.](figures/missing-line.png)](https://polylabs-research.net/emergent-mathematics#experiment)

Select **Count**. Every point in this projective plane belongs to four lines. A, E, I and K each appear three times. Those four points must share the missing line. Tests 1, 2, 9 and 10 also have a gap. Each takes the missing point M.

Select **Rebuild** and step through the thirteen lines. Pale connections join pairs that share a test. Filled markers identify the selected group. The circular layout is a way to display membership. Distances and angles carry no information.

## 2. Remove a clue

[![Hiding B on test 3 leaves twelve planes and six possible lines for that test.](figures/twenty-clues.png)](https://polylabs-research.net/emergent-mathematics#clues)

Out of the 144 visible answers, twenty carefully chosen successes determine the whole plane. Hide **B on test 7** and two planes fit. Hide **B on test 3** instead and twelve fit. Try any of the twenty removals to see the possible lines and their frequencies.

The twenty clues were chosen after seeing the table. To guarantee recovery with questions fixed in advance takes 96 answers. The optimal unrestricted adaptive cost is still open between 30 and 54.

## 3. Measure a recurrence

[![Keeping the successes of rows 3 and 2 shrinks ABCD to AB to B. Two strict cuts give effective order four.](figures/dimension.png)](https://polylabs-research.net/emergent-mathematics#dimension)

Pick row 2 first, then restart and try row 3 followed by row 2. For the complete finite-field recurrence tables in GS73, the longest chain of strict cuts plus two gives the effective order. This rule matched all 20,596 census tables. Partial observations can leave the order ambiguous forever.

## 4. Make addition from three choices

[![Two passes of the same rule give 2 plus 2 equals 1 modulo 3.](figures/addition.png)](https://polylabs-research.net/emergent-mathematics#addition)

When the choices agree, keep their value. Otherwise take the third one. Apply the rule again with zero and the result is addition modulo three. Any triple supports this operation. The study's finding was that across 512 triples, repeated combinations of the 26 starting patterns generated just 3¹⁰ = 59,049 of the 3⁵¹² possible patterns.

## 5. Repair a damaged record

Imagine that someone picks a sequence and hides every term. You can name a prime and ask whether it divides any term. How many answers would you trust if you knew one was wrong?

Start with the [offline decoder](https://github.com/tripptytrip/golden-spectrum/releases/download/v0.26.0/decoder.html). Choose pair **1,002** and switch between its two reflected sequences. The numbers change, but every answer stays the same. Eleven carefully chosen questions identify the pair among 1,536 possibilities. They cannot distinguish the two sequences within it.

Now open the [repair experiment](https://github.com/tripptytrip/golden-spectrum/releases/download/v0.26.0/repair.html). Choose **18 primes · mixed damage**, then **Flip + erase**. The decoder can find the original pair even though one answer is wrong and another is blank. Try **Flip two** with the same panel. Why does the decoder stop?

In this catalogue the 18-answer records for different pairs disagree in at least four places. A blank can hide one difference. A wrong answer can hide another. That still leaves at least two disagreements with every rival, while the original record has just one. With two wrong answers and no blank, the decoder can detect damage but cannot always tell which original record to choose.

This companion runs separately from the four experiments above. Download the HTML files and open them in a browser. The [GS14–17 study guide](https://github.com/tripptytrip/golden-spectrum/tree/v0.26.0#the-original-prime-tests) includes the proof, the [geometry diagrams](https://github.com/tripptytrip/golden-spectrum/releases/download/v0.26.0/geometry-match.html) and [instructions for replaying the checks](https://github.com/tripptytrip/golden-spectrum/blob/v0.26.0/VERIFICATION.md#prime-tests-and-reflection-pairs).

## Which steps does Lean check?

The [Golden Spectrum proof guide](https://github.com/tripptytrip/golden-spectrum/blob/v0.27.0/LEAN.md) explains how to run the Lean files and check their assumptions. Start with the question that interests you.

| Question | What the source checks |
| --- | --- |
| How do the coordinates follow from incidences? | [GS74](https://github.com/tripptytrip/golden-spectrum/blob/v0.27.0/gs74/lean/Incidence.lean) checks four local implications used in reconstructing coordinates. |
| How many clues are needed? | [GS75](https://github.com/tripptytrip/golden-spectrum/blob/v0.27.0/gs75/lean/Minimum.lean) checks line counts and arithmetic bounds. The enumeration uses a separate computation. |
| What does the staircase of answers imply? | [GS73](https://github.com/tripptytrip/golden-spectrum/blob/v0.27.0/gs73/lean/Staircase.lean) shows why the triangular pattern gives a lower bound on dimension. |
| How much damage can the record tolerate? | [GS16](https://github.com/tripptytrip/golden-spectrum/blob/v0.27.0/gs16/lean/Bounds.lean) checks counting steps. The paper and catalogue checks supply the other parts of the argument. |

The small examples in this repository use the Python checks below. The Lean sources cover specific mathematical results in the related studies.

## Verify the examples

Use Python 3.10 or later with its standard library. Both commands work offline.

```sh
python3 check.py
python3 build.py
```

Open the resulting `explore.html` in a browser. The experiments run locally. The links to papers and the live site require an internet connection.

- [check.py](check.py) derives the missing line and point from the binary grid, checks every pair and intersection, searches all compatible planes for each clue removal, maximises the cut chain in the four-column example and checks all nine sums.
- [examples.json](examples.json) contains the two public samples, the twenty clues and the expected omission counts. The search uses only the clues when constructing solutions. It checks the result against the reconstructed plane afterwards.
- [build.py](build.py) runs those checks before embedding their results into the page. The interactive source lives in [page.html](page.html), [lab.css](lab.css) and [lab.js](lab.js). The website uses the same sources.
- [browser.cjs](browser.cjs) is an optional interface check. With Node.js, Playwright and its Chromium browser available, run `node browser.cjs` after building. Pass a URL as the first argument to test a deployed page.

## Evidence and scope

The small checker covers the first four experiments. Golden Spectrum supplies the companion checker. The larger census, the computer-assisted exclusion of all nineteen-answer certificates and the original proofs are in the linked AI-assisted working papers. Independent review remains open.

| Study | Published record and input |
|---|---|
| [GS54](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs54/README.md) and [GS55](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs55/README.md) | Anonymous triples, combination rule, measured overlaps and catalogue witnesses |
| [GS73](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs73/README.md) | [Erased tables](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs73/data/bits.txt), record 2,201. Each zero denotes a success. |
| [GS74](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs74/README.md) | [First grid](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs74/data/grids.txt). Remove the all-success row and column, then transpose to put tests on rows. |
| [GS75](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs75/README.md) | [Twenty successes and single omissions](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs75/data/drops.json). Solutions distinguish point labels and ignore permutations of unused test names. |
| [GS77](https://github.com/tripptytrip/golden-spectrum/blob/v0.25.0/gs77/README.md) | Two archives with identical pairwise counts require different first questions. |

The programme asks what a specified observation process preserves. Its conclusions rely on the assumptions in each study. Even in the examples here, a change to the observation process can hide both dimension and arithmetic.
