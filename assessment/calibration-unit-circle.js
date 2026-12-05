"use strict";
/* Preliminary norms: one complete grade-five teacher run, x2, ceil to 5 seconds. Mixed degrees/radians. */
(function(){const history=[
  {
    "skill": "given",
    "seconds": 58.763,
    "correct": 9,
    "total": 10,
    "answered": 10,
    "date": "2026-12-05T21:08:36.878Z"
  },
  {
    "skill": "place",
    "seconds": 137.946,
    "correct": 10,
    "total": 10,
    "answered": 10,
    "date": "2026-12-05T21:12:31.178Z"
  },
  {
    "skill": "mental",
    "seconds": 155.528,
    "correct": 9,
    "total": 10,
    "answered": 10,
    "date": "2026-12-05T21:16:09.597Z"
  }
];
const norms=Object.fromEntries(history.map(s=>[s.skill,globalThis.SHIMAssessment.norm(history,s.skill)]));
globalThis.SHIMUnitCircleConfig={version:1,history,norms};})();
