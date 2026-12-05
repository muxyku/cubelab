export interface BeginnerAlg {
  name: string;
  moves: string;
  note?: string;
  /** True when the alg leaves the first two layers untouched (checked by tests). */
  keepsF2L?: boolean;
  /** The 3D cube is set up so that these moves are the solution, which shows the case they fix. */
  fromSolved?: boolean;
  /** Cross cases only: tests check that the other three cross edges stay in place. */
  crossCase?: boolean;
  /** Display only: how many moves go in each group, so a long string reads in short pieces. */
  chunks?: number[];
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
  /** Only used to put the 3D cube in a state. It is not offered as a choice. */
  hold?: boolean;
  /** Dims every piece except these on the 3D cube (cubing.js stickering mask). */
  focus?: string;
}
/** One small screen of a step: one big sentence, and optionally a picture choice or a row of moves. */
export interface Part {
  text: string;
  hint?: string;
  /** The 3D cube shows this diagram's state. */
  diagram?: number;
  /** Big buttons to pick from: the step's diagrams, or its algorithms. */
  choose?: "diagrams" | "algs";
  /** Shows this algorithm as move tiles. */
  alg?: number;
  /** A one-line way to check your own cube against the finished step. */
  check?: string;
}
export interface BeginnerStep {
  parts: Part[];
  look: string;
  hold: string;
  done: string;
  diagrams: Diagram[];
  id: string;
  title: string;
  goal: string;
  /** Numbered instructions shown before the moves. */
  how?: string[];
  body: string[];
  algs: BeginnerAlg[];
  tip?: string;
}

const TURNS: Record<string, { side: string; cw: string; ccw: string }> = {
  R: { side: "right side", cw: "the front edge goes up", ccw: "the front edge goes down" },
  L: { side: "left side", cw: "the front edge goes down", ccw: "the front edge goes up" },
  U: { side: "top layer", cw: "the front goes to the left", ccw: "the front goes to the right" },
  D: { side: "bottom layer", cw: "the front goes to the right", ccw: "the front goes to the left" },
  F: { side: "front face", cw: "the top goes to the right", ccw: "the top goes to the left" },
  B: { side: "back face", cw: "the top goes to the left", ccw: "the top goes to the right" },
};

/** A move in plain words, with the cube held yellow on top and green in front. */
export function moveWords(move: string): string {
  const t = TURNS[move[0]];
  if (!t) return "";
  const mod = move.slice(1);
  if (mod === "2") return `Turn the ${t.side} a half turn. Either way is fine.`;
  return `Turn the ${t.side} so ${mod === "'" ? t.ccw : t.cw}.`;
}

/** What each face letter in a move list stands for, plus any modifier. */
export function legend(moves: string): string {
  const list = moves.split(/\s+/);
  const faces = [...new Set(list.map((m) => m[0]))].map((f) => `${f} is the ${TURNS[f].side}`);
  const extra = [];
  if (list.some((m) => m.endsWith("'"))) extra.push("' means turn it the other way");
  if (list.some((m) => m.endsWith("2"))) extra.push("2 means a half turn");
  return [...faces, ...extra].join(". ") + ".";
}

export const NOTATION: { move: string; text: string; later?: boolean }[] = [
  { move: "R", text: "Right face, clockwise as you look at that face." },
  { move: "R'", text: "An apostrophe means counter-clockwise." },
  { move: "R2", text: "A 2 means a half turn." },
  { move: "L", text: "Left face, clockwise as you look at that face." },
  { move: "U", text: "Top face, clockwise as you look at that face." },
  { move: "D", text: "Bottom face, clockwise as you look at that face." },
  { move: "F", text: "Front face, clockwise as you look at that face." },
  { move: "B", text: "Back face, clockwise as you look at that face." },
  { move: "r", text: "Lower case turns two layers.", later: true },
  { move: "M", text: "Middle slice, in the direction of L.", later: true },
  { move: "x", text: "Rotate the whole cube like R.", later: true },
  { move: "y", text: "Rotate the whole cube like U.", later: true },
];

export const STEPS: BeginnerStep[] = [
  {
    id: "cross",
    parts: [
      {
        text: "Make a daisy: four white edges around the yellow centre.",
        hint: "White faces up on every edge. The cube above shows a finished daisy.",
        diagram: 0,
      },
      {
        text: "Find a white edge that is not on top yet.",
        hint: "Turn the whole cube until that edge is in front of you. Turn the top layer until the gap at the front of the top layer is empty.",
      },
      {
        text: "In the top layer with white on its side? Turn the front face once.",
        hint: "That drops it into the middle layer. Then pick the matching case in the next part.",
      },
      {
        text: "Where is that edge? Pick the match.",
        hint: "Repeat until all four white edges are on top.",
        choose: "algs",
      },
      {
        text: "Now drop the petals.",
        hint: "Turn the top layer until one petal's side colour matches the centre below it. Turn that face twice. Repeat for all four.",
        diagram: 1,
      },
      {
        text: "A white plus sign is on the bottom.",
        hint: "Each white edge's side colour matches its centre.",
        check:
          "Turn your cube upside down. You should see a white plus, and each side colour matches the centre next to it.",
      },
    ],
    look: "Find the four white edges. Each has white on one side and another colour on the other.",
    hold: "Start with yellow on top. The centre of the top face is yellow.",
    done: "A white plus sign on the bottom, and each white edge's side colour matches its centre.",
    diagrams: [
      { title: "A daisy", setup: "z2 F2 R2 B2 L2 U", grey: true },
      { title: "Petals matched", setup: "z2 F2 R2 B2 L2", grey: true },
    ],
    title: "White cross",
    goal: "Make a white cross on the bottom. First build a daisy on top, then drop each petal down.",
    how: [
      "Part 1, the daisy: bring all four white edges to the top layer with white facing up. They form a flower around the yellow centre.",
      "Pick a white edge that is not on top yet. Turn the whole cube so it is at the front. Turn the top layer until the top front spot is empty.",
      "Use the row below that matches where the edge is. Repeat for all four edges.",
      "Part 2, the drop: turn the top layer until one petal's side colour matches the centre below it. Turn that face twice. Repeat until all four petals are down.",
    ],
    body: [
      "A white edge that is in the top layer with white on the side: turn the face above it once. That drops it into the middle layer, and you can use the middle layer rows.",
      "If you turn the cube to bring an edge to the front, the petals you already have stay where they are.",
      "The red and white edge belongs between the red and white centres.",
    ],
    algs: [
      {
        name: "Bottom layer, white facing down",
        moves: "F2",
        note: "Turn the bottom layer until the edge is at the front bottom.",
        fromSolved: true,
        crossCase: true,
      },
      {
        name: "Bottom layer, white facing the side",
        moves: "R' D R F'",
        note: "Turn the bottom layer until the edge is at the front bottom.",
        fromSolved: true,
        crossCase: true,
      },
      {
        name: "Middle layer, front right, white on the right",
        moves: "F'",
        fromSolved: true,
        crossCase: true,
      },
      {
        name: "Middle layer, front right, white on the front",
        moves: "U' R U",
        fromSolved: true,
        crossCase: true,
      },
    ],
  },
  {
    id: "corners",
    parts: [
      { text: "Find a white corner.", hint: "It has white and two other colours.", diagram: 0 },
      {
        text: "Turn the top layer until it sits right above its home.",
        hint: "Its home is between the two centres that match its other two colours.",
      },
      {
        text: "Do the moves. Repeat until white faces down.",
        hint: "Keep the white layer on the bottom the whole time.",
        alg: 0,
        diagram: 0,
      },
      {
        text: "The white layer is solved.",
        hint: "The side colours match their centres.",
        check:
          "Turn your cube upside down. The whole bottom is white, and the first row of every side matches its centre.",
      },
    ],
    look: "Find a white corner. It has white and two other colours, and it can be in the top layer or in the wrong spot in the bottom layer.",
    hold: "Turn the top layer until the corner sits above the gap between its two other colours.",
    done: "The whole white layer is solved and the side colours match their centres.",
    diagrams: [{ title: "White corner on top", setup: "z2 U R U' R'", ring: ["t8", "f2", "r2"] }],
    title: "White corners",
    goal: "Fill the white layer with the four white corners.",
    body: [
      "Turn U until a white corner sits above its slot, between its two other colours.",
      "Repeat the move until the corner drops in with white facing down.",
      "If no white corner is in the top layer, or one sits in the white layer in the wrong place or twisted, hold it at the front right and run the move once. That lifts it to the top layer, and you can place it as above.",
    ],
    algs: [{ name: "Insert corner", moves: "R U R' U'", note: "Repeat 1 to 5 times" }],
    tip: "Keep the white layer on the bottom the whole time.",
  },
  {
    id: "middle",
    parts: [
      {
        text: "Find an edge in the top layer with no yellow.",
        hint: "If there is none, an edge may be stuck in the middle layer.",
        diagram: 0,
      },
      { text: "Turn the top layer until its front colour matches the front centre." },
      { text: "Does the edge go right or left?", choose: "algs" },
      {
        text: "The first two layers are solved.",
        hint: "Only the yellow layer is left.",
        diagram: 1,
        check: "The bottom and middle layers are done, and every side matches below the top layer.",
      },
    ],
    look: "Look at the top layer for an edge with no yellow on it. If there is none, an edge may be stuck in the middle layer.",
    hold: "Turn the top layer until the edge's front colour matches the front centre.",
    done: "All four middle edges are in place and only the yellow layer is left.",
    diagrams: [
      { title: "Edge without yellow", setup: "z2 F' U' F U R U R' U'", ring: ["t7", "f1"] },
      { title: "Two layers done", setup: "z2 F R U R' U' F' f R U R' U' f'", grey: true },
    ],
    title: "Middle layer",
    goal: "Solve the four edges of the middle layer.",
    body: [
      "Find a top edge with no yellow. Turn U until its front colour matches the front centre.",
      "Use the first algorithm if the edge belongs on the right, and the second if it belongs on the left.",
      "If an edge is already in the middle layer but in the wrong place or flipped, hold it at the front right and run the first algorithm once. That pushes it up to the top layer, and you can place it again.",
    ],
    algs: [
      { name: "Edge goes right", moves: "U R U' R' U' F' U F", chunks: [4, 4] },
      { name: "Edge goes left", moves: "U' L' U L U F U' F'", chunks: [4, 4] },
    ],
  },
  {
    id: "yellow-cross",
    parts: [
      { text: "Look at the yellow pieces on top.", hint: "Which one do you see?", choose: "diagrams" },
      {
        text: "Hold the cube like this.",
        hint: "For the L shape, put its ends at the back and left. For the line, make it go left to right.",
      },
      { text: "Do the moves. Repeat up to 3 times.", alg: 0 },
      {
        text: "A yellow plus sign is on top.",
        hint: "The corners can be any colour.",
        diagram: 3,
        check: "Four yellow edges on top. The corners may be any colour.",
      },
    ],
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
    algs: [
      { name: "Make the cross", moves: "F R U R' U' F'", note: "Up to 3 times", keepsF2L: true, chunks: [1, 4, 1] },
    ],
  },
  {
    id: "yellow-edges",
    parts: [
      {
        text: "Turn the top layer and count the edges that match.",
        hint: "A match is an edge with the same colour as the centre below it.",
      },
      {
        text: "Two side by side? Put them at the back and right.",
        hint: "If two are opposite, or only one or none match, do the moves once and look again.",
        diagram: 0,
      },
      { text: "Do the moves. Repeat until all four match.", alg: 0 },
      {
        text: "All four yellow edges match.",
        diagram: 1,
        check: "Every top edge has the same colour as the centre below it.",
      },
    ],
    look: "Turn the top layer and see how many yellow edges match the centre below them.",
    hold: "If two match side by side, put them at the back and right. If two are opposite, or only one or none match, run the moves once and look again.",
    done: "All four yellow edges match their centres.",
    diagrams: [
      { title: "Two match", setup: "z2 U' R U2 R' U' R U' R'", ring: ["b1", "r1"], grey: true },
      { title: "Goal", setup: "z2 U R U' L' U R' U' L", grey: true },
    ],
    title: "Match the yellow edges",
    goal: "Match each yellow edge to the centre below it.",
    body: [
      "Turn U until two edges match. If they sit side by side, hold them at the back and right. If they sit opposite, or only one or none match, run the algorithm once from any side and try again.",
    ],
    algs: [
      {
        name: "Swap edges",
        moves: "R U R' U R U2 R' U",
        note: "Repeat until all four match",
        keepsF2L: true,
        chunks: [4, 4],
      },
    ],
  },
  {
    id: "yellow-corners-place",
    parts: [
      {
        text: "Find a corner in the right place.",
        hint: "Its three colours match the three centres around it. The yellow side can face any way.",
        diagram: 0,
      },
      {
        text: "Put it at the front right of the top layer.",
        hint: "If no corner is right, do the moves once from any side and look again.",
      },
      { text: "Do the moves.", alg: 0 },
      {
        text: "Every corner is in the right place.",
        hint: "Some may still be twisted.",
        diagram: 1,
        check: "Each top corner sits between the three centres that match its colours. Yellow may face a side.",
      },
    ],
    look: "Find a yellow corner whose three colours match the three centres around it. The yellow side can face any way.",
    hold: "Put that corner at the front right of the top layer.",
    done: "Every corner is in the right spot. Some may still be twisted.",
    diagrams: [
      { title: "Right corner at front right", setup: "z2 L' U R U' L U R' U'", ring: ["t8", "f2", "r2"] },
      { title: "Corners in place", setup: "z2 R U R' U R U2 R'" },
    ],
    title: "Place the yellow corners",
    goal: "Move each yellow corner to its correct spot. It can still be twisted.",
    body: [
      "Find a corner whose three colours match the three faces around it, and hold it at the front right. Run the algorithm.",
      "If no corner is correct, run it once from any angle and look again.",
    ],
    algs: [{ name: "Cycle corners", moves: "U R U' L' U R' U' L", keepsF2L: true, chunks: [4, 4] }],
  },
  {
    id: "yellow-corners-twist",
    parts: [
      { text: "Find a corner where yellow does not face up.", diagram: 0 },
      { text: "Put it at the front right.", hint: "Do not turn the whole cube from now on." },
      {
        text: "Do the moves until yellow faces up.",
        hint: "The cube looks scrambled until the last corner is done.",
        alg: 0,
      },
      {
        text: "Turn only the top layer to bring the next one.",
        hint: "A final turn of the top layer solves the cube.",
        diagram: 1,
        check: "Yellow faces up on all four corners. Turn the top layer until every side is one colour.",
      },
    ],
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
    tip: "The cube looks scrambled until the last corner is done. Do not turn the whole cube. A final U turn finishes it.",
  },
];
