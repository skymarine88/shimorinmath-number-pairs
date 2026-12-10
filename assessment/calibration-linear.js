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
  },
  {
    "skill": "points",
    "total": 3,
    "correct": 3,
    "answered": 3,
    "seconds": 89.962,
    "date": "2026-12-07T20:24:05.457Z",
    "format": "exact",
    "gradingPolicy": "three-task"
  },
  {
    "skill": "par",
    "total": 3,
    "correct": 3,
    "answered": 3,
    "seconds": 54.575,
    "date": "2026-12-10T08:05:43.342Z",
    "format": "exact",
    "gradingPolicy": "three-task"
  },
  {
    "skill": "perp",
    "total": 3,
    "correct": 3,
    "answered": 3,
    "seconds": 98.072,
    "date": "2026-12-10T10:08:40.219Z",
    "format": "exact",
    "gradingPolicy": "three-task"
  },
  {
    "skill": "pp",
    "total": 3,
    "correct": 3,
    "answered": 3,
    "seconds": 69.794,
    "date": "2026-12-10T10:12:00.553Z",
    "format": "exact",
    "gradingPolicy": "three-task"
  }
];
const norms=Object.fromEntries(history.map(s=>[s.skill,globalThis.SHIMAssessment.norm(history,s.skill)]));globalThis.SHIMLinearConfig={history,norms};})();
