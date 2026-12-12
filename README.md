# Locus Ledger

An executable, bounded audit related to MsCAVIAR, with an editable joint-coverage desk.

The frozen authored grid contains 144 two-study, eight-variant loci. The unchanged native release returned 16 sets whose joint posterior mass was below 95% under the release likelihood convention. A prefix repair reaches the target by construction, adding 17 variants in total. This is a finite-model diagnostic, not a biobank replication, clinical calibration result, or general optimality theorem.

## Evidence

- [Reading ledger](READING.md): main paper, supplement and first-party inference source coverage.
- [Prospective protocol](PROTOCOL.md): committed before the experiment.
- [Findings and limitations](FINDINGS.md).
- `results/first/`: original native files and full posterior records.
- `results/fresh-comparison.json`: fresh native reproduction comparison.
- `EVIDENCE_SEAL.json`: original evidence hashes, never silently regenerated.

The independent covariance checker was registered prospectively. The additional native-artifact checker was added after the first outcomes and is labelled accordingly in the findings. Repair, union-bound control and exhaustive control are evaluated under the same finite posterior. The application's alternative paper-covariance view re-evaluates fixed sets; it does not reselect them.

## Check saved evidence and run the app

Install Python, NumPy and SciPy (versions used are in `requirements.txt`), plus Node 22 or newer. From the repository root:

```sh
python -m pip install -r requirements.txt
python study/check_seals.py
python study/check.py
python study/check_native.py
node study/check_site.mjs
python -m http.server 8000 --directory website
```

The independent checker writes `results/independent-check.json`; its values should remain identical. Check seals again after running it. The static site contains only the explicit `website/` runtime files. Private QA harnesses and downloaded papers are not published.

## Native reproduction

`study/build_native.sh` checks out the pinned upstream source and builds it on macOS with Homebrew GCC 15, GSL and OpenBLAS already installed. It does not install those dependencies. The native source is unmodified. The historical binary hash and exact compiler versions are recorded in `study/build-proof.json`; different compilers may produce different binary hashes.

```sh
bash study/build_native.sh
python study/run.py --directory results/new-reproduction
```

Use a new directory: original outcomes must not be overwritten. Inputs are authored summary statistics with no individual-level genetic data. Native input file lists use local absolute paths and are deliberately excluded from Git; their matrices, Z files and resulting evidence are retained.

## Attribution and licensing

LaPierre, Taraszka, Huang, He, Hormozdiari and Eskin, *Identifying causal variants by fine mapping across multiple studies* (PLOS Genetics, 2021), DOI [10.1371/journal.pgen.1009733](https://doi.org/10.1371/journal.pgen.1009733). Paper: CC BY.

The separately acquired [MsCAVIAR](https://github.com/nlapier2/MsCAVIAR) source at `ee73afe9414fcd5e9791a58acab76601fbe3acc6` is GNU AGPLv3 and retains its own notices. No upstream binary or source tree is bundled here. This companion audit is independent of the authors; no endorsement is implied.
