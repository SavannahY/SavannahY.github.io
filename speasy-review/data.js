'use strict';
const primary = ['integrals', 'export', 'interpolation'];
const earlier = ['334', '409', '376', '451', '468'];
const order = primary.concat(earlier);
const base = 'https://github.com/SciQLop/speasy';
const revision = 'a11f0835ea18b5e36e96ae629691473aaeedacc8';
const items = {
  integrals: {
    short: 'Band integrals', title: 'Energy band integrals', commit: '253b551', branch: 'band-integral',
    intro: 'The same Wind spectrum gave different flux integrals when processed by day or by hour. The patch keeps the original channel widths when selecting an energy range.',
    source: 'Wind 3DP  ·  16 Oct 2015', stat: '3,215', after: '0', metric: 'of 3,421 spectra disagreed between processing windows',
    heading: 'Daily vs. hourly integration',
    story: [
      ['Where the difference came from', 'Selecting 800–1,200 eV retains columns used by at least one spectrum. Dropping neighboring channels changed the inferred edges. At 23:06:20 UTC, the 886.28 eV channel became wider when processing only the last hour.'],
      ['What the patch does', 'Compute midpoint edges on the original grid and mark their origin with SPEASY_BIN_EDGES=midpoints. Explicit widths and caller-supplied edges still take priority. Both windows now agree with an independent NumPy sum at a relative tolerance of 10⁻¹².'],
      ['A small check by hand', 'Use unit flux at centers [1, 2, 4, 8]. Selecting centers 2 and 4 keeps edges 1.5, 3 and 6. The integral is (3 − 1.5) + (6 − 3) = 4.5. This rule includes whole channels whose centers fall in range.']
    ],
    table: [['Width at 886.28 eV', 'Full day', 'Last hour'], ['Before', '140.38 eV', '151.18 eV'], ['After', '140.38 eV', '140.38 eV']],
    checks: [
      ['Confirm the selection rule', 'Should a range include whole bins selected by center?', 'evidence'],
      ['Verify the reference sum', 'Compare the 4.5 example and the Wind full-grid calculation.', 'evidence'],
      ['Inspect width handling', 'Check explicit edges, inferred widths and invalid samples.', 'diff'],
      ['Review regression coverage', 'Check descending grids, padding and repeated selections.', 'checks']
    ],
    logs: ['wind-before/wind.json','wind-after/wind.json','standalone/wind.json','integrals.log','pipeline.log'], scripts: ['verify_wind.py','verify_pipeline.py']
  },
  export: {
    short: 'CDF & NetCDF', title: 'Axis widths on export', commit: '1015cd6', branch: 'istp-axis-widths',
    intro: 'Flux values and energy centers survived a file round trip, but the integral changed. Both writers now save the actual distances to the bin edges.',
    source: 'Parker Solar Probe · EPI-Lo · 1–3 Jan 2022', heading: 'Integral changes above 10%',
    stat: '267', after: '0', metric: 'of 7,117 positive integrals changed by more than 10%',
    story: [
      ['How the data changed', 'A DELTA reference could point to a missing support variable. On reload, the reader estimated the widths instead. The largest absolute relative change was 21.95%. After the patch, both formats preserved the integrals, including 67 additional zeros.'],
      ['What the writers save', 'Write available widths, units and record dependencies. Preserve missing entries and integer nanosecond intervals. Avoid name collisions with existing variables and unresolved references. Keep explicit singleton channels and fixed grids even when their length equals the record count.'],
      ['Scope of the comparison', 'The integral check retained 898 of 918 records across eight wedges. CDF and NetCDF used the same sample, counted once. The check covers axis geometry. Data-variable uncertainties and time slicing of resolved pointers in #334 are separate concerns.']
    ],
    checks: [
      ['Trace both width references', 'Check units, missing values, time intervals and unresolved names.', 'diff'],
      ['Inspect independent readers', 'Compare the on-disk arrays with the input for both formats.', 'checks'],
      ['Check the denominator', 'Confirm the 7,117 positive values, 67 zeros and daily counts.', 'evidence'],
      ['Check dimension edge cases', 'Review single channels, fixed grids and the 252 shape cases.', 'checks']
    ],
    logs: ['psp-before.json','psp-after.json','standalone/psp.json','shapes.log','psp-check.log','pipeline.log'], scripts: ['verify_psp.py','verify_shapes.py']
  },
  interpolation: {
    short: 'Interpolation', title: 'Spectral interpolation', commit: 'cf8a6fa', branch: 'interpolate-axes',
    intro: 'Asking for the original timestamps could return the right flux with uninitialized energy coordinates. This patch keeps each spectrum paired with its measured axes.',
    source: 'Parker Solar Probe · EPI-Lo · 1–3 Jan 2022', heading: 'Identity interpolation',
    stat: '3', after: '0', metric: 'of 3 observation days had mismatched coordinates or widths',
    story: [
      ['What was tested', 'At the original timestamps, compare energy centers, both energy widths and time intervals. The check covers 29,376 energy cells from one wedge over all 918 records. The result counts days with any mismatch. It does not count every cell as a failure.'],
      ['What happens at new times', 'Measured times copy the matching coordinates, even in reverse order. New timestamps are allowed when centers and widths repeat. A changing grid raises ValueError and asks the caller to rebin first. Generated times have no inferred observation duration.'],
      ['Compatibility decision', 'Existing callers may rely on silent interpolation across varying bins. The patch asks them to choose a common grid. It preserves custom value callbacks and leaves the choice of maximum time gap to the caller.']
    ],
    checks: [
      ['Verify the identity test', 'Check the three daily comparisons of centers and both widths.', 'checks'],
      ['Inspect record alignment', 'Follow a reordered subset and confirm callbacks still run.', 'diff'],
      ['Decide on changing grids', 'Is an explicit error acceptable when new times require rebinning?', 'evidence'],
      ['Check generated time bins', 'Review the 30 s case and absent observation durations.', 'checks']
    ],
    logs: ['psp-before.json','psp-after.json','standalone/psp.json','pipeline.log'], scripts: ['verify_psp.py','verify_pipeline.py']
  }
};
