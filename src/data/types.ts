export interface Alg {
  moves: string;
  tags?: string[]; // e.g. "2H", "OH", "beginner"
}

export interface AlgCase {
  id: string; // unique within the set, e.g. "oll-21"
  name: string;
  group: string; // shape / family used for filtering
  algs: Alg[]; // first alg is the default shown
  note?: string;
}

export type CaseView = "LL" | "net" | "iso"; // how thumbnails are drawn

export interface AlgSet {
  id: string;
  title: string;
  method: "Beginner" | "CFOP" | "Roux" | "ZZ" | "Advanced";
  stage: string;
  blurb: string;
  view: CaseView;
  stickering: string; // cubing experimental-stickering value for thumbnails
  cases: AlgCase[];
}
