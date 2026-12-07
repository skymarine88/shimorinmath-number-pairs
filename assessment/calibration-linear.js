"use strict";
/* Preliminary teacher norms. x2, rounded up to 5 seconds. */
(function(){const history=[
  {
    "skill": "build",
    "total": 10,
    "correct": 9,
    "answered": 10,
    "seconds": 93.963,
    "date": "2026-12-07T11:46:20.781Z",
    "format": "exact"
  },
  {
    "skill": "read",
    "total": 10,
    "correct": 9,
    "answered": 10,
    "seconds": 124.164,
    "date": "2026-12-07T11:50:21.013Z",
    "format": "exact",
    "note": "Preliminary; slope distribution revised after this run."
  }
];
const norms=Object.fromEntries(history.map(s=>[s.skill,globalThis.SHIMAssessment.norm(history,s.skill)]));globalThis.SHIMLinearConfig={history,norms};})();
