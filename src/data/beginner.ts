export interface BeginnerAlg {
  name: string;
  moves: string;
  note?: string;
  /** True when the alg leaves the first two layers untouched (checked by tests). */
  keepsF2L?: boolean;
}
export interface BeginnerStep {
  id: string;
  title: string;
  goal: string;
  body: string[];
  algs: BeginnerAlg[];
  tip?: string;
}

export const NOTATION: { move: string; text: string }[] = [
  { move: "R", text: "Right face, clockwise." },
  { move: "R'", text: "An apostrophe means counter-clockwise." },
  { move: "R2", text: "A 2 means a half turn." },
  { move: "L", text: "Left face, clockwise." },
  { move: "U", text: "Top face, clockwise." },
  { move: "D", text: "Bottom face, clockwise." },
  { move: "F", text: "Front face, clockwise." },
  { move: "B", text: "Back face, clockwise." },
  { move: "r", text: "Lower case turns two layers." },
  { move: "M", text: "Middle slice, in the direction of L." },
  { move: "x", text: "Rotate the whole cube like R." },
  { move: "y", text: "Rotate the whole cube like U." },
];

export const STEPS: BeginnerStep[] = [
  {
    id: "cross",
    title: "White cross",
    goal: "Make a white cross on the top face. Each edge's side colour matches its centre.",
    body: [
      "Move each white edge next to its matching centre, then turn that face so white points up.",
      "When the cross is done, flip the cube so white is on the bottom.",
    ],
    algs: [],
    tip: "The red and white edge belongs between the red and white centres.",
  },
  {
    id: "corners",
    title: "White corners",
    goal: "Fill the white layer with the four white corners.",
    body: [
      "Turn U until a white corner sits above its slot, between its two other colours.",
      "Repeat the move until the corner drops in with white facing down. Doing it once lifts out a corner that sits in the wrong place.",
    ],
    algs: [{ name: "Insert corner", moves: "R U R' U'", note: "Repeat 1 to 5 times" }],
  },
  {
    id: "middle",
    title: "Middle layer",
    goal: "Solve the four edges of the middle layer.",
    body: [
      "Find a top edge with no yellow. Turn U until its front colour matches the front centre.",
      "Use the first algorithm if the edge belongs on the right, and the second if it belongs on the left.",
    ],
    algs: [
      { name: "Edge goes right", moves: "U R U' R' U' F' U F" },
      { name: "Edge goes left", moves: "U' L' U L U F U' F'" },
    ],
  },
  {
    id: "yellow-cross",
    title: "Yellow cross",
    goal: "Make a yellow cross on the top face.",
    body: [
      "Hold an L-shape with the yellow edges at the back and left, or hold a line horizontally. Repeat until the cross appears.",
    ],
    algs: [{ name: "Make the cross", moves: "F R U R' U' F'", note: "Up to 3 times", keepsF2L: true }],
  },
  {
    id: "yellow-edges",
    title: "Match the yellow edges",
    goal: "Match each yellow edge to the centre below it.",
    body: [
      "Turn U until two edges match. If they sit side by side, hold them at the back and right. If they sit opposite, run the algorithm once and try again.",
    ],
    algs: [{ name: "Swap edges", moves: "R U R' U R U2 R' U", note: "Repeat until all four match", keepsF2L: true }],
  },
  {
    id: "yellow-corners-place",
    title: "Place the yellow corners",
    goal: "Move each yellow corner to its correct spot. It can still be twisted.",
    body: [
      "Find a corner whose three colours match the three faces around it, and hold it at the front right. Run the algorithm.",
      "If no corner is correct, run it once from any angle and look again.",
    ],
    algs: [{ name: "Cycle corners", moves: "U R U' L' U R' U' L", keepsF2L: true }],
  },
  {
    id: "yellow-corners-twist",
    title: "Twist the yellow corners",
    goal: "Twist each corner until yellow faces up.",
    body: [
      "Hold an unsolved corner at the front right of the top layer and repeat the move until yellow faces up.",
      "Turn only U to bring the next corner forward. The cube looks scrambled until the last corner is done.",
    ],
    algs: [{ name: "Twist corner", moves: "R' D' R D", note: "Repeat 2 or 4 times per corner" }],
    tip: "A final U turn finishes the cube.",
  },
];
