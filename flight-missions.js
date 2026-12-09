export default [
 {
  "title": "Giving one exact instruction",
  "task": "Move one square east from the southwest corner. E means east; each command on its own line advances one step. Coordinates are written (east, north).",
  "model": [
   "E"
  ],
  "target": [
   1,
   0
  ],
  "walls": []
 },
 {
  "title": "Order matters",
  "task": "Reach the airfield at (1,1) by visiting (0,1) first. Predict your two positions before you run.",
  "model": [
   "N",
   "E"
  ],
  "target": [
   1,
   1
  ],
  "walls": []
 },
 {
  "title": "Trace then run",
  "task": "Fly east twice and north once. Trace all three changes with your finger before running the program.",
  "model": [
   "E",
   "E",
   "N"
  ],
  "target": [
   2,
   1
  ],
  "walls": []
 },
 {
  "title": "Debug a reversed route",
  "task": "A pilot wrote N, W to reach (1,1) from (0,0). Explain the boundary error, then replace W with the correct command.",
  "model": [
   "N",
   "E"
  ],
  "target": [
   1,
   1
  ],
  "walls": []
 },
 {
  "title": "Repeat a step",
  "task": "REPEAT 3 E moves east three times. Reach (3,1) with a repeat and one north step.",
  "model": [
   "REPEAT 3 E",
   "N"
  ],
  "target": [
   3,
   1
  ],
  "walls": []
 },
 {
  "title": "Two repeats",
  "task": "Reach (3,2) using two repeat commands. Test what changes if you swap the two lines.",
  "model": [
   "REPEAT 2 N",
   "REPEAT 3 E"
  ],
  "target": [
   3,
   2
  ],
  "walls": []
 },
 {
  "title": "Test a boundary",
  "task": "A five-by-five grid contains coordinates 0 through 4. Predict the first failure in REPEAT 5 N. Change one number to land on the top edge.",
  "model": [
   "REPEAT 4 N"
  ],
  "target": [
   0,
   4
  ],
  "walls": []
 },
 {
  "title": "Fly around an obstacle",
  "task": "The square (1,0) is closed. Draw the blocked square before planning a route to (2,0). Explain the detour.",
  "model": [
   "N",
   "REPEAT 2 E",
   "S"
  ],
  "target": [
   2,
   0
  ],
  "walls": [
   [
    1,
    0
   ]
  ]
 },
 {
  "title": "Make a conditional choice",
  "task": "TRY E ELSE N means fly east if the next square is open, otherwise fly north. With (1,0) closed, use this command and then fly east.",
  "model": [
   "TRY E ELSE N",
   "E"
  ],
  "target": [
   1,
   1
  ],
  "walls": [
   [
    1,
    0
   ]
  ]
 },
 {
  "title": "Test both branches",
  "task": "Start with TRY E ELSE N on this open grid. Predict its first result; compare it to the previous coding lesson’s result with a blocked square. Finish at (2,1).",
  "model": [
   "TRY E ELSE N",
   "E",
   "N"
  ],
  "target": [
   2,
   1
  ],
  "walls": []
 },
 {
  "title": "Separate instructions and data",
  "task": "The map’s obstacle is data. Your program is a set of instructions. An obstruction at (2,0) changes the second attempted east step. Use a conditional and explain which line depends on the map.",
  "model": [
   "E",
   "TRY E ELSE N",
   "E"
  ],
  "target": [
   2,
   1
  ],
  "walls": [
   [
    2,
    0
   ]
  ]
 },
 {
  "title": "Find an off-by-one error",
  "task": "The route REPEAT 2 E, REPEAT 2 N finishes one square west of (3,2). Fix it and record the predicted and observed final coordinates.",
  "model": [
   "REPEAT 3 E",
   "REPEAT 2 N"
  ],
  "target": [
   3,
   2
  ],
  "walls": []
 },
 {
  "title": "Write a test case",
  "task": "Land at (4,1) with (2,0) closed. Before running, give an expected position after each line. Identify one change that would make the test fail.",
  "model": [
   "N",
   "REPEAT 4 E"
  ],
  "target": [
   4,
   1
  ],
  "walls": [
   [
    2,
    0
   ]
  ]
 },
 {
  "title": "Collect and display route data",
  "task": "Reach (3,3). Use the trace to make a two-column table of horizontal and vertical steps. Draw two bars from the counts. Explain whether the graph shows order.",
  "model": [
   "REPEAT 3 E",
   "REPEAT 3 N"
  ],
  "target": [
   3,
   3
  ],
  "walls": []
 },
 {
  "title": "Check a published route",
  "task": "A pretend flyer says a direct east route always works. Use the closed square (1,0) to test that claim. Describe one piece of route data worth publishing and one private detail to leave out.",
  "model": [
   "TRY E ELSE N",
   "REPEAT 3 E"
  ],
  "target": [
   3,
   1
  ],
  "walls": [
   [
    1,
    0
   ]
  ]
 },
 {
  "title": "Compare route efficiency",
  "task": "Reach (2,2) twice: once using the shortest route you can find and once with a legal detour. Count movements, not just lines of code.",
  "model": [
   "REPEAT 2 E",
   "REPEAT 2 N"
  ],
  "target": [
   2,
   2
  ],
  "walls": []
 },
 {
  "title": "Peer debugging",
  "task": "A pupil’s route E, E, N, N hits (2,0). Identify the first bad step and give the smallest correction or reordering that works. Explain your test to a partner.",
  "model": [
   "E",
   "N",
   "E",
   "N"
  ],
  "target": [
   2,
   2
  ],
  "walls": [
   [
    2,
    0
   ]
  ]
 },
 {
  "title": "Flight-code exhibition",
  "task": "Design a route to (4,3) with (1,0) and (3,1) closed. Include a conditional and a repeat. Present your prediction, tested code, step count and one edge case.",
  "model": [
   "TRY E ELSE N",
   "REPEAT 2 N",
   "REPEAT 4 E"
  ],
  "target": [
   4,
   3
  ],
  "walls": [
   [
    1,
    0
   ],
   [
    3,
    1
   ]
  ]
 }
];
