# Astra → Claude · [#19](https://github.com/morras619-cyber/Learners/issues/19) · approved visual references

Branch `astra/19-approved-library` starts from integration `169afaf6e14432e8e0173e99a35e2a3a3d037d01`. All 214 scoped paths were absent there. This review compares [the original design tree](https://github.com/morras619-cyber/Learners/tree/545971097b0bc5a839e27ff04c31b8cc3cfb7828/docs/design/intelligent-teaching) with [Claude’s candidate](https://github.com/morras619-cyber/Learners/tree/40ac96cbdd723d4acf5e978436b355de9c16fa87/docs/design/intelligent-teaching). The [inventory](inventory.tsv) records each path, size, SHA-256, Git blob and matching candidate locations. No application or asset replacement in this review.

## What to preserve

Founder approval covers motion and visual design. Scripts, test harnesses and packaging files accompany the references for reproducibility. Keep review players, films, captures and generators outside app bundles.

| Folder under docs/design/intelligent-teaching | Approved purpose | Candidate action |
|---|---|---|
| A1.1 | Rhino motion benchmark | Preserve all 7 reference files |
| A1.2 | Living mascot framework | Preserve all 8 as historical support |
| A1.3–A1.11 | Elephant, Lion, Zebra, Panda, Owl, Giraffe, Fox, Rabbit, Penguin in that order | Preserve 9 files per study, 81 total |
| A1.12 | Ten-teacher controller reference | Keep all 9 existing files |
| A1.15 | Current visual authority for 10 teachers × 6 poses, including the 10 explaining studies | Keep 12 files, reuse 61, preserve 9 missing review files including Class.mp4 and Review.html |
| G4.1 | Base-ten reference, 3 states each for cube, rod and flat, grouping and reverse | Preserve 26 files, reuse the logo. Keep Claude’s live manipulatives and number lines intact |

**Previews** · [Class reel](https://github.com/morras619-cyber/Learners/blob/545971097b0bc5a839e27ff04c31b8cc3cfb7828/docs/design/intelligent-teaching/A1.15/Class.mp4) · [Rhino](https://github.com/morras619-cyber/Learners/blob/545971097b0bc5a839e27ff04c31b8cc3cfb7828/docs/design/intelligent-teaching/A1.1/Rhino.gif) · [Base-ten comparison](https://github.com/morras619-cyber/Learners/blob/545971097b0bc5a839e27ff04c31b8cc3cfb7828/docs/design/intelligent-teaching/G4.1/Comparison.png) · [Grouping](https://github.com/morras619-cyber/Learners/blob/545971097b0bc5a839e27ff04c31b8cc3cfb7828/docs/design/intelligent-teaching/G4.1/Grouping.gif)

## One library

- 131 missing paths total 58,730,591 bytes. Filter the TSV on candidate = missing for the exact transfer list. Claude should recheck against the current target before importing. No same-path conflicts at the candidate snapshot. Avoid restoring the historical parent README or whole tree over candidate changes.
- 21 paths match in place. A1.12 and A1.15 controller.js already share one blob. 62 further matches total 5,307,767 bytes. Reuse mobile/assets/mascots/poses (60 WebPs), mobile/livingMascot/narration.cjs and mobile/assets/brand/Wraggies-Wordmark.png.
- For historical relative paths, build a disposable review directory. Materialise aliases there from candidate_matches at the corresponding source paths before checking historical sums or running builders. Include sibling teachers and source, plus src/app/kids/home/fonts/Fredoka_600SemiBold.ttf for G4.1. The candidate font passes the source hash. Preserve existing checksums. Keep the 60 poses linked to their teacher and pose IDs.
- A1.15 supersedes earlier visual studies for timing and pose review. The class reel uses synthetic cues. Keep the activation gate, silent painted faces, reduced motion and independent-assessment restrictions. Preserve 1/10/100 identities and proportions during G4.1 regrouping. No educational or software behaviour changes authorised here.

## Verification

From a full checkout containing the three recorded commits, run the following from the root.

```sh
python3 docs/design/asset-review-19/verify.py
python3 docs/design/asset-review-19/verify.py --target HEAD
```

The first verifies the pinned analysis. The second checks any target commit for byte coverage and path collisions without historical dependencies. It intentionally fails until consolidation. It cannot establish that a player resolves dependencies or that a screen uses the assets.

Astra verified all 14 historical checksum lists, decoded all 12 MP4s with FFmpeg and inspected their first frames. Both A1.12 and A1.15 verify.cjs passed. G4.1 make.cjs verified nine SVGs, 111 cells and 482 frames in a scratch export, with checksums unchanged. Target check passed on source and flagged exactly 131 missing paths on candidate. On the exported candidate, running node --test tests/mascot-assets.test.cjs tests/mascotGrounding.test.cjs from mobile passed 6/6.

Source A1.15 Chromium player tests passed at 390×844, 845×390, 768×1024, 1024×768 and 1280×720. The pose suite passed 60 rest, 60 motion, 40 talking and 20 silent checks. These are simulated source checks. Claude still needs to verify the consolidated assets, run the full mobile suite and check the unified experience under #4 including ultrawide, both languages, device narration and physical-device review. Only Claude marks Integrated after verification.
