"use strict";
/* Teacher calibration: one complete grade-five run per variant, x2 rounded up to 5 seconds. Mixed degrees/radians. */
(function(){const history=[
  {
    "skill": "final",
    "total": 10,
    "correct": 10,
    "answered": 10,
    "seconds": 125.456,
    "date": "2026-12-05T21:30:46.436Z",
    "format": "mix"
  },
  {
    "skill": "steps",
    "total": 10,
    "correct": 10,
    "answered": 10,
    "seconds": 207.323,
    "date": "2026-12-05T22:02:15.544Z",
    "format": "mix"
  }
];
const norms=Object.fromEntries(history.map(s=>[s.skill,globalThis.SHIMAssessment.norm(history,s.skill)]));globalThis.SHIMReductionConfig={exclusive:true,history,norms};})();
