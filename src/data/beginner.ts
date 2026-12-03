export interface BeginnerAlg {
  name: string;
  moves: string;
  note?: string;
  /** True when the alg leaves the first two layers untouched (checked by tests). */
  keepsF2L?: boolean;
}
/** A small top-down picture of a cube state. */
export interface Diagram {
  title: string;
  /** Moves applied to a solved cube to reach the pictured state. The 3D cube shows the same state. */
  setup: string;
  /** Circled stickers: t0-t8 (top face), f/b/l/r0-2 (side rows). */
  ring?: string[];
  /** Hide the colours of the corners (they do not matter at this step). */
  grey?: boolean;
}
export interface BeginnerStep {
  look: string;
  hold: string;
  done: string;
  diagrams: Diagram[];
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
    look: "Find the white edge pieces. They have white on one side and another colour on the other.",
    hold: "Start with white on top. Green faces you.",
    done: "A white plus sign on top, and each edge's side colour matches the centre below it.",
    diagrams: [
      { title: "Almost", setup: "R D R' F D' F' L D2 L' B D B' R2 F2", grey: true },
      { title: "Goal", setup: "R D R' F D' F' L D2 L' B D B'", grey: true },
    ],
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
    look: "Find a white corner in the top layer. It has white and two other colours.",
    hold: "Turn the top layer until the corner sits above the gap between its two other colours.",
    done: "The whole white layer is solved and the side colours match their centres.",
    diagrams: [{ title: "White corner on top", setup: "z2 U R U' R'", ring: ["t8", "f2", "r2"] }],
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
    look: "Look at the top layer for an edge with no yellow on it.",
    hold: "Turn the top layer until the edge's front colour matches the front centre.",
    done: "All four middle edges are in place and only the yellow layer is left.",
    diagrams: [{ title: "Edge without yellow", setup: "z2 F' U' F U R U R' U'", ring: ["t7", "f1"] }],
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
    look: "Count the yellow pieces on top. You will see a dot, an L shape or a line.",
    hold: "For the L shape, put its ends at the back and left. For the line, make it go left to right.",
    done: "A yellow plus sign on top. The corners can be any colour.",
    diagrams: [
      { title: "Dot", setup: "z2 F R U R' U' F' f R U R' U' f'", grey: true },
      { title: "L shape", setup: "z2 f U R U' R' f' U2", grey: true },
      { title: "Line", setup: "z2 F U R U' R' F'", grey: true },
      { title: "Goal", setup: "z2 R U R' U R U2 R'", grey: true },
    ],
    title: "Yellow cross",
    goal: "Make a yellow cross on the top face.",
    body: [
      "Hold an L-shape with the yellow edges at the back and left, or hold a line horizontally. Repeat until the cross appears.",
    ],
    algs: [{ name: "Make the cross", moves: "F R U R' U' F'", note: "Up to 3 times", keepsF2L: true }],
  },
  {
    id: "yellow-edges",
    look: "Turn the top layer and see how many yellow edges match the centre below them.",
    hold: "If two match side by side, put them at the back and right. If two are opposite, run the moves once and look again.",
    done: "All four yellow edges match their centres.",
    diagrams: [
      { title: "Two match", setup: "z2 U' R U2 R' U' R U' R'", ring: ["b1", "r1"], grey: true },
      { title: "Goal", setup: "z2 U R U' L' U R' U' L", grey: true },
    ],
    title: "Match the yellow edges",
    goal: "Match each yellow edge to the centre below it.",
    body: [
      "Turn U until two edges match. If they sit side by side, hold them at the back and right. If they sit opposite, run the algorithm once and try again.",
    ],
    algs: [{ name: "Swap edges", moves: "R U R' U R U2 R' U", note: "Repeat until all four match", keepsF2L: true }],
  },
  {
    id: "yellow-corners-place",
    look: "Find a yellow corner whose three colours match the three centres around it. The yellow side can face any way.",
    hold: "Put that corner at the front right of the top layer.",
    done: "Every corner is in the right spot. Some may still be twisted.",
    diagrams: [{ title: "Right corner at front right", setup: "z2 L' U R U' L U R' U'", ring: ["t8", "f2", "r2"] }],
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
    look: "Find a corner where yellow does not face up.",
    hold: "Put it at the front right. Repeat the moves until yellow faces up, then turn only the top layer to bring the next one.",
    done: "Yellow faces up on every corner. A last turn of the top layer solves the cube.",
    diagrams: [
      { title: "Twisted corner", setup: "z2 R U R' U R U2 R'", ring: ["t8", "f2", "r2"] },
      { title: "Fixed", setup: "z2 U" },
    ],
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
