export interface BeginnerAlg {
  name: string;
  moves: string;
  note?: string;
  /** true when the alg is meant to leave the first two layers untouched (checked by tests) */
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
  { move: "R", text: "Turn the right face clockwise (as if you were looking at it)." },
  { move: "R'", text: "An apostrophe means counter-clockwise: R prime." },
  { move: "R2", text: "A 2 means a half turn (180°)." },
  { move: "L", text: "Left face clockwise." },
  { move: "U", text: "Top (up) face clockwise." },
  { move: "D", text: "Bottom (down) face clockwise." },
  { move: "F", text: "Front face clockwise." },
  { move: "B", text: "Back face clockwise." },
  { move: "r", text: "Lower case = turn two layers (wide move): r moves the right two layers." },
  { move: "M", text: "Middle slice, in the direction of L." },
  { move: "x", text: "Rotate the whole cube like R. y rotates like U, z like F." },
  { move: "y", text: "Rotate the whole cube like U (left/right turn)." },
];

export const STEPS: BeginnerStep[] = [
  {
    id: "cross",
    title: "White cross",
    goal: "Make a white plus sign on the top face, with each edge's side colour matching its centre.",
    body: [
      "Pick a face with a white centre and look for the four white edge pieces. Move each one next to its matching centre colour, then turn that face so the white sticker lines up on top.",
      "There is no algorithm to memorise here. Take your time and think about where each piece needs to go. When the cross is done, flip the cube over so white is on the bottom for the rest of the guide.",
    ],
    algs: [],
    tip: "Check the side colours: the red/white edge must sit between the white and red centres.",
  },
  {
    id: "corners",
    title: "White corners",
    goal: "Finish the whole bottom (white) layer by inserting the four white corners.",
    body: [
      "Find a white corner in the top layer. Turn U until it sits directly above the slot where it belongs (the spot between its other two colours).",
      "Repeat the move below until the corner drops in with white facing down. It takes between one and five repeats. A corner stuck in the bottom layer in the wrong place can be lifted out by doing the move once.",
    ],
    algs: [{ name: "Insert corner", moves: "R U R' U'", note: "Repeat until the corner is solved" }],
  },
  {
    id: "middle",
    title: "Middle layer edges",
    goal: "Solve the four edges between the top and bottom layers.",
    body: [
      "Look for an edge in the top layer with no yellow on it. Turn U until its front colour matches the front centre. If the edge belongs on the right, use the first algorithm. If it belongs on the left, use the second.",
      "If an edge is stuck in the middle layer in the wrong spot, run either algorithm once to pop it out, then re-insert it.",
    ],
    algs: [
      { name: "Edge goes right", moves: "U R U' R' U' F' U F", keepsF2L: false },
      { name: "Edge goes left", moves: "U' L' U L U F U' F'", keepsF2L: false },
    ],
  },
  {
    id: "yellow-cross",
    title: "Yellow cross",
    goal: "Make a yellow plus sign on the top face.",
    body: [
      "You will see a dot, an L-shape or a straight line of yellow. Do the algorithm once (holding the line horizontally, or the L with the two yellow edges at the back and left). Repeat until you see the cross.",
    ],
    algs: [{ name: "Make the cross", moves: "F R U R' U' F'", note: "Repeat up to three times", keepsF2L: true }],
  },
  {
    id: "yellow-edges",
    title: "Match the yellow edges",
    goal: "Move the yellow-cross edges so each one matches the centre below it.",
    body: [
      "Turn U until at least two edges match their centres. If two neighbouring edges match, hold them at the back and right. If opposite edges match, do the algorithm once, then turn U and try again.",
    ],
    algs: [{ name: "Swap edges", moves: "R U R' U R U2 R' U", note: "Repeat until all four edges match", keepsF2L: true }],
  },
  {
    id: "yellow-corners-place",
    title: "Place the yellow corners",
    goal: "Get each yellow corner into the right spot (it can still be twisted).",
    body: [
      "Look for a corner that is already in the right place, meaning its three colours match the three faces around it. Hold it at the front-right of the top and do the algorithm. If no corner is correct, do it once from any angle and look again.",
    ],
    algs: [{ name: "Cycle corners", moves: "U R U' L' U R' U' L", keepsF2L: true }],
  },
  {
    id: "yellow-corners-twist",
    title: "Twist the yellow corners",
    goal: "Turn each corner so the yellow faces up, and the cube is solved.",
    body: [
      "Hold a corner with yellow not on top at the front-right of the top layer. Repeat the move until its yellow faces up. The cube will look scrambled while you do this.",
      "Do not rotate the whole cube. Only turn U to bring the next unsolved corner to the front-right, and keep going. At the end, one last U turn finishes the cube.",
    ],
    algs: [{ name: "Twist corner", moves: "R' D' R D", note: "Repeat 2 or 4 times per corner" }],
    tip: "It is normal for the bottom layers to look wrong in the middle of this step. Trust the process.",
  },
];
