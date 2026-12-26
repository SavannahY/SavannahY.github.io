'use strict';

Object.assign(items, {
  '334': {
    short: 'ISTP pointers',
    title: 'ISTP pointer targets',
    commit: 'c392095',
    branch: 'istp-pointers',
    intro: 'CDF keeps unresolved target names. NetCDF preserves multidimensional numeric targets and handles pointers on axes.',
    warning: 'Hold for slice alignment. Exporting PSP EPI-Lo counts[10:20] for 1 January 2022 leaves 10 count records and 133 flux records. If a reader pairs rows by position, 530 of 2,560 valid flux cells differ from the expected slice.',
    story: [['What to inspect', 'Both writers preserve the empty label grid (0, 8, 48) and reject masked targets. Full files can pass while a slice retains the entire flux array. The upstream CDF export already shows this mismatch.']],
    checks: [
      ['Inspect pointer handling', 'Check that unresolved names survive and masked values trigger an error.', 'diff'],
      ['Compare complete files', 'Verify that both formats match all 34,048 valid flux cells in the January file.', 'checks'],
      ['Decide how to handle slices', 'Assess whether to align flux with the selected times or reject the export when alignment is uncertain.', 'evidence']
    ],
    logs: ['earlier/alignment-local.json', 'earlier/alignment-upstream.json', 'earlier/re_interop.log', 'earlier/re_real.log']
  },
  '409': {
    short: 'Line gaps',
    title: 'Break plotted lines across gaps',
    commit: '24751f4',
    branch: 'line-gaps',
    intro: 'The plot uses global and local sampling intervals to detect gaps. The full MMS 1 series splits into three segments while retaining all 9,087 measurements.',
    warning: 'Hold for two display failures. A three-sample MMS window still bridges the 8,909-second gap. With markers off, the isolated PSP density of 387 cm⁻³ at 03:56:47 UTC on 5 November 2018 becomes invisible.',
    story: [['What to inspect', 'The MMS figure shows the longer of two gaps on 18 November 2015. A separate PSP check tests whether slower sampling stays visible. The patch changes line rendering only.']],
    checks: [
      ['Compare the MMS panels', 'Check that the line stops at each edge of the long gap and the measured endpoints stay in place.', 'evidence'],
      ['Inspect the short window', 'Compare three path starts for the full day with one start for the three-sample window.', 'checks'],
      ['Check isolated samples', 'Compare the PSP point with markers off and on and decide how the default plot should show it.', 'checks']
    ],
    logs: ['earlier/plot-local.json', 'earlier/plot-upstream.json', 'earlier/mms.log', 'earlier/cadence_checked.log']
  },
  '376': {
    short: 'AMDA inventory',
    title: 'Retry blank AMDA downloads',
    commit: '0e5e817',
    branch: 'amda-private-inventory',
    intro: 'An HTTP 200 response can carry a blank download URL or an empty inventory file. Returning None lets the existing client skip that failed download and retry later.',
    story: [['What to inspect', 'PR #453 covers failed downloads. This patch handles blank responses after HTTP success and leaves truncated XML outside its scope. Tests simulate the private inventory service.']],
    checks: [
      ['Inspect the URL guard', 'Confirm that the client never requests a whitespace-only URL after unwrapping the response.', 'diff'],
      ['Compare blank and valid files', 'Check that a blank body returns None while an empty XML root remains a valid inventory.', 'diff'],
      ['Check the scope against PR #453', 'Verify that the draft limits its claim to blank responses and identifies the mocked tests.', 'draft']
    ],
    logs: ['earlier/targeted.log', 'earlier/final3.12.log']
  },
  '451': {
    short: 'Empty inputs',
    title: 'Skip resampling when an input has no records',
    commit: '407f8a3',
    branch: 'empty-expression-input',
    intro: 'A missing input or one with no timestamps now returns None before grid construction. A one-day request at one-second cadence previously produced 86,400 NaNs for an empty input.',
    story: [['What to inspect', 'A series with timestamps and only NaN values still carries timing information. Preserving that distinction covers item 6 of #451 and item 8 of #468.']],
    checks: [
      ['Trace the early return', 'Confirm that one empty input stops grid construction even when other inputs have data.', 'diff'],
      ['Check timestamped NaNs', 'Verify that the regression test compares the output time axis and checks the NaN values.', 'diff'],
      ['Review the issue references', 'Check that the draft claims only the two empty-input items.', 'draft']
    ],
    logs: ['earlier/targeted.log', 'earlier/final3.12.log']
  },
  '468': {
    short: 'Virtual products',
    title: 'Validate virtual product inputs and paths',
    commit: '76b360b',
    branch: 'virtual-inputs',
    intro: 'Virtual expressions reject invalid alignment inputs earlier. Registration checks child paths before they can overwrite existing product metadata.',
    warning: 'Hold for a registration decision. Adding a parent after its child can still hide the child on both inventory backends. This also occurs upstream.',
    story: [['What to inspect', 'This patch covers items 1–5 and 7. Item 6 remains open because registration collapses blank path segments while lookup requires an exact match. Item 8 is covered under #451.']],
    checks: [
      ['Inspect alignment inputs', 'Check that lists, tuples and generators work while a lone product or a constant in the list fails early.', 'diff'],
      ['Check expression formatting', 'Verify that unlisted NumPy functions use call syntax and expressions such as 10 * B still work.', 'diff'],
      ['Assess registration order', 'Decide whether protecting existing metadata is sufficient while adding a parent can still hide its child.', 'evidence']
    ],
    logs: ['earlier/targeted.log', 'earlier/final3.14.log', 'earlier/finalnat.log']
  }
});
