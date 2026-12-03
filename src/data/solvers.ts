export interface Source { label: string; url: string }
export interface SolverEntry {
  wcaId: string;
  name: string;
  country: string;
  methods: string[]; // human readable
  uses: string[]; // stage keys used by the algorithm browser: F2L, OLL, PLL, CMLL, ...
  blurb: string;
  sources: Source[];
  /** Fallback shown only if the live WCA request fails. Values in seconds. */
  snapshot: { single: number; singleRank: number; average: number; averageRank: number; asOf: string };
}

const CFOP_WIKI: Source = { label: "CFOP method (Wikipedia)", url: "https://en.wikipedia.org/wiki/CFOP_method" };
const AS_OF = "3 Dec 2026";

// Every WCA ID below was checked against the official WCA API on 3 Dec 2026.
// Method claims come from the linked public sources; the WCA does not record methods.
export const SOLVERS: SolverEntry[] = [
  {
    wcaId: "2019WANY36", name: "Yiheng Wang", country: "CN",
    methods: ["CFOP"], uses: ["F2L", "OLL", "PLL"],
    blurb: "Listed among CFOP users on the CFOP method page.",
    sources: [CFOP_WIKI, { label: "Yiheng Wang (Wikipedia)", url: "https://en.wikipedia.org/wiki/Yiheng_Wang" }],
    snapshot: { single: 2.77, singleRank: 4, average: 3.51, averageRank: 1, asOf: AS_OF },
  },
  {
    wcaId: "2023GENG02", name: "Xuanyi Geng", country: "CN",
    methods: ["ZB (CFOP variant)"], uses: ["F2L", "ZBLL"],
    blurb: "The CFOP method page reports that top solvers including Geng have switched to ZB, which replaces OLL and PLL with ZBLL.",
    sources: [CFOP_WIKI],
    snapshot: { single: 2.51, singleRank: 1, average: 3.67, averageRank: 2, asOf: AS_OF },
  },
  {
    wcaId: "2016KOLA02", name: "Tymon Kolasiński", country: "PL",
    methods: ["ZB (CFOP variant)"], uses: ["F2L", "ZBLL"],
    blurb: "Reported on the CFOP method page as a top solver who has moved to ZB.",
    sources: [CFOP_WIKI],
    snapshot: { single: 3.56, singleRank: 21, average: 4.49, averageRank: 11, asOf: AS_OF },
  },
  {
    wcaId: "2012PARK03", name: "Max Park", country: "US",
    methods: ["CFOP"], uses: ["F2L", "OLL", "PLL"],
    blurb: "Listed among CFOP users on the CFOP method page.",
    sources: [CFOP_WIKI, { label: "Max Park (Wikipedia)", url: "https://en.wikipedia.org/wiki/Max_Park" }],
    snapshot: { single: 3.13, singleRank: 5, average: 4.86, averageRank: 15, asOf: AS_OF },
  },
  {
    wcaId: "2009ZEMD01", name: "Feliks Zemdegs", country: "AU",
    methods: ["CFOP"], uses: ["F2L", "OLL", "PLL", "COLL", "ZBLL"],
    blurb: "Has solved with CFOP since age 12 and is familiar with subsets such as COLL and ZBLL. A well-known COLL algorithm set is credited to him and Andy Klise.",
    sources: [
      { label: "Feliks Zemdegs (Wikipedia)", url: "https://en.wikipedia.org/wiki/Feliks_Zemdegs" },
      { label: "COLL algorithms (CubeSkills PDF)", url: "https://www.cubeskills.com/uploads/pdf/tutorials/coll-algorithms.pdf" },
    ],
    snapshot: { single: 4.12, singleRank: 57, average: 5.53, averageRank: 53, asOf: AS_OF },
  },
  {
    wcaId: "2017VILL41", name: "Sean Patrick Villanueva", country: "PH",
    methods: ["Roux"], uses: ["CMLL"],
    blurb: "A Filipino Roux solver, noted for a sub-5 single with Roux.",
    sources: [
      { label: "Speedsolving forum thread", url: "https://www.speedsolving.com/threads/sean-patrick-villanueva-4-98-3x3-single-philippine-national-record.75822/post-1339416" },
      { label: "Profile mirror", url: "https://www.worddisk.com/wiki/Sean_Patrick_Villanueva" },
    ],
    snapshot: { single: 4.11, singleRank: 56, average: 5.45, averageRank: 47, asOf: AS_OF },
  },
  {
    wcaId: "2015MANS03", name: "Kian Mansour", country: "CA",
    methods: ["Roux"], uses: ["CMLL"],
    blurb: "A Canadian solver known as a Roux specialist, with a strong one-handed record history.",
    sources: [{ label: "Speedsolving wiki", url: "https://www.speedsolving.com/wiki/index.php/Special:Search/Kian_Mansour" }],
    snapshot: { single: 5.64, singleRank: 905, average: 6.52, averageRank: 304, asOf: AS_OF },
  },
];

export const wcaProfile = (id: string) => `https://www.worldcubeassociation.org/persons/${id}`;
