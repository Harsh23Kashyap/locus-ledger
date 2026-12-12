# Joint-posterior audit: first results

The unmodified current MsCAVIAR release returned sets below the requested 0.95 joint posterior mass in **16 of 144 authored loci**, evaluated under its own likelihood semantics. The lowest returned-set mass was **0.874551**. This result is specific to source revision ee73afe9414fcd5e9791a58acab76601fbe3acc6 and the registered finite diagnostic; it does not establish that the paper's original experimental code or reported biological calibration was wrong.

The joint-posterior prefix repair added 17 variants across those cases and reached the target in all 144 cases by construction. It returned fewer variants than the conventional excluded-PIP union-bound control in two cases. It matched the exhaustive minimum-cardinality control's set sizes on this grid; this is not a general optimality guarantee or scalable algorithm claim.

The primary issue isolates a distinction between normalized per-variant weight accumulation and the posterior probability that a set contains every causal variant. Separately, the released null-configuration likelihood differs from the paper covariance model's log-determinant normalization. Both posterior conventions are saved; no silent change to the native baseline was made.

The prospective independent checker recomputed all 13,392 configuration likelihoods using SciPy full-covariance Gaussian log density, compared against the runner's NumPy inverse/slogdet calculation, and checked set masses and exact minimum-cardinality sets. The native normalized weights agreed within their printed precision; maximum absolute discrepancy was 4.9691e-7. A supplementary artifact/grid checker was added **after** first collection; it is additional verification, not claimed prospectively frozen.

A separate complete native rerun reproduced all 720 saved native output/log bodies and the complete records and summary byte for byte. Directory-specific input-list paths intentionally differ and are excluded from that byte comparison. Actual LD and Z values were independently checked against the registered input grid.

The inputs are authored positive-definite eight-variant, two-study summary-statistic cases. Planted indices are construction metadata. This is not a biobank replication, a clinical calibration trial or a claim of biological discovery. The guarantees of the repair and exhaustive control are conditional on an enumerated statistical model; no confidence interval or population-generalization claim is supported by this finite grid.

A joint-coverage inspection application, public repository, native UI verification and deployment remain to be completed. The live portfolio count remains 48.

## Application verification

The application has 144 hash-bound case projections, four saved methods, editable sets, both posterior conventions, configuration exports and LD heatmaps. Node checked all 256 sets under both conventions for every case (73,728 comparisons). Browser checks cover methods, editing/undo, actual export, search, comparison selection, keyboard skip and a real missing-case/retry cycle. Widths 390 and 800 have no document overflow. Axe 4.10.3 reports zero violations and 48 passes in each theme after a named-div role repair; the filled CTA retains one overlap-related incomplete check. Spoken-reader, OS reduced-motion and native 200% zoom remain unverified. Initial strict probability assertions failed at roundoff below 7e-16; raw evidence is unchanged, assertions now use 1e-12 tolerance and the visual bar is clamped.
