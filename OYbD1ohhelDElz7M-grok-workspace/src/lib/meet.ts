import raw from "../data/meet-2026.json";

export type Gender = "men" | "women";

export type TeamId =
  | "texas"
  | "florida"
  | "auburn"
  | "georgia"
  | "tamu"
  | "tennessee"
  | "lsu"
  | "alabama"
  | "missouri"
  | "scarolina"
  | "kentucky"
  | "arkansas"
  | "vanderbilt";

export type Heat = "A" | "B" | "C" | "timed" | "relay";

export type ClassYear = "FR" | "SO" | "JR" | "SR" | "5T" | "5Y" | "GS";

export type RelayLeg = {
  name: string;
  year?: ClassYear;
  split?: string | null;
};

export type ResultEntry = {
  place: number;
  team: TeamId;
  name: string;
  time: string;
  note?: string;
  lineup?: string;
  year?: ClassYear;
  years?: ClassYear[];
  splits?: string[];
  legs?: RelayLeg[];
};

export type SwimEvent = {
  id: string;
  num: number;
  gender: Gender;
  name: string;
  isRelay: boolean;
  isDiving?: boolean;
  timedFinal?: boolean;
  night: number;
  heat: Heat;
  record?: string;
  results: ResultEntry[];
  prelims?: Record<string, string>;
};

export type Night = {
  index: number;
  date: string;
  label: string;
  subtitle: string;
};

export type TeamInfo = {
  id: TeamId;
  name: string;
  short: string;
  abbr: string;
  color: string;
  men: boolean;
  women: boolean;
};

export const TEAMS: TeamInfo[] = [
  { id: "texas", name: "Texas", short: "Texas", abbr: "TEX", color: "#bf5700", men: true, women: true },
  { id: "florida", name: "Florida", short: "Florida", abbr: "FLA", color: "#0021a5", men: true, women: true },
  { id: "tennessee", name: "Tennessee", short: "Tennessee", abbr: "TENN", color: "#ff8200", men: true, women: true },
  { id: "auburn", name: "Auburn", short: "Auburn", abbr: "AUB", color: "#e87722", men: true, women: true },
  { id: "georgia", name: "Georgia", short: "Georgia", abbr: "UGA", color: "#ba0c2f", men: true, women: true },
  { id: "tamu", name: "Texas A&M", short: "Texas A&M", abbr: "TAMU", color: "#500000", men: true, women: true },
  { id: "lsu", name: "LSU", short: "LSU", abbr: "LSU", color: "#461d7c", men: true, women: true },
  { id: "alabama", name: "Alabama", short: "Alabama", abbr: "BAMA", color: "#9e1b32", men: true, women: true },
  { id: "missouri", name: "Missouri", short: "Missouri", abbr: "MIZ", color: "#f1b82d", men: true, women: true },
  { id: "scarolina", name: "South Carolina", short: "S. Carolina", abbr: "SCAR", color: "#73000a", men: true, women: true },
  { id: "kentucky", name: "Kentucky", short: "Kentucky", abbr: "UK", color: "#0033a0", men: true, women: true },
  { id: "arkansas", name: "Arkansas", short: "Arkansas", abbr: "ARK", color: "#9d2235", men: false, women: true },
  { id: "vanderbilt", name: "Vanderbilt", short: "Vanderbilt", abbr: "VANDY", color: "#866d4b", men: false, women: true },
];

export const TEAM_BY_ID: Record<TeamId, TeamInfo> = Object.fromEntries(
  TEAMS.map((t) => [t.id, t]),
) as Record<TeamId, TeamInfo>;

export function teamsFor(gender: Gender): TeamInfo[] {
  return TEAMS.filter((t) => (gender === "men" ? t.men : t.women));
}

export const INDIV_24 = [
  32, 28, 27, 26, 25, 24, 23, 22, 20, 17, 16, 15, 14, 13, 12, 11, 9, 7, 6, 5, 4, 3, 2, 1,
] as const;

export const RELAY_24 = INDIV_24.map((n) => n * 2);

export function pointsForPlace(place: number, isRelay: boolean): number {
  if (place < 1 || place > 24) return 0;
  return (isRelay ? RELAY_24 : INDIV_24)[place - 1] ?? 0;
}

export function pointsForTiedPlaces(places: number[], isRelay: boolean): Map<number, number> {
  const sorted = [...places].sort((a, b) => a - b);
  const counts = new Map<number, number>();
  for (const p of sorted) counts.set(p, (counts.get(p) ?? 0) + 1);
  const out = new Map<number, number>();
  const seen = new Set<number>();
  for (const p of sorted) {
    if (seen.has(p)) continue;
    seen.add(p);
    const n = counts.get(p) ?? 1;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += pointsForPlace(p + i, isRelay);
    out.set(p, sum / n);
  }
  return out;
}

export function ordinal(n: number): string {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function formatPts(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}

export function relayStrokeLabels(eventName: string): string[] {
  if (/medley/i.test(eventName)) return ["Back", "Breast", "Fly", "Free"];
  return ["Lead", "2nd", "3rd", "Anchor"];
}

export function formatSplits(splits: string[] | undefined): string {
  if (!splits?.length) return "";
  return splits.join(" · ");
}

export const NIGHTS: Night[] = [
  { index: 0, date: "Feb 16", label: "Pre-meet", subtitle: "Before the first final in Knoxville" },
  { index: 1, date: "Feb 17", label: "Relays", subtitle: "1650 · 1-meter · 200 medley & 800 free relays" },
  { index: 2, date: "Feb 18", label: "Stroke night", subtitle: "100 back · 200 fly · 100 breast · 3-meter · 400 medley" },
  { index: 3, date: "Feb 19", label: "Mid-meet", subtitle: "100 fly · 400 IM · 200 free · 3-meter" },
  { index: 4, date: "Feb 20", label: "Sprint night", subtitle: "200 breast · 50 free · 500 free · platform · 200 free relay" },
  { index: 5, date: "Feb 21", label: "Finals", subtitle: "200 IM · 100 free · 200 back · platform · 400 free relay" },
];

export const OFFICIAL_SCORES: Record<Gender, Array<Partial<Record<TeamId, number>>>> = {
  women: [
    {},
    { texas: 232, florida: 190, scarolina: 175, auburn: 169, georgia: 160, tennessee: 153, tamu: 139, alabama: 133, kentucky: 126, missouri: 122, lsu: 114, arkansas: 81, vanderbilt: 58 },
    { tennessee: 377, texas: 345, florida: 340.5, auburn: 274.5, scarolina: 254.5, lsu: 248, alabama: 238, tamu: 211, georgia: 201, missouri: 169.5, kentucky: 132, arkansas: 89, vanderbilt: 58 },
    { texas: 718, tennessee: 647, florida: 563.5, auburn: 431.5, scarolina: 431.5, alabama: 401, lsu: 358.5, georgia: 342, tamu: 325, missouri: 278, kentucky: 197, arkansas: 185, vanderbilt: 86 },
    { texas: 1003.5, tennessee: 817, florida: 804.5, scarolina: 543.5, lsu: 533.5, alabama: 532.5, georgia: 504, auburn: 499.5, tamu: 424, missouri: 344, arkansas: 245, kentucky: 201, vanderbilt: 118 },
    { texas: 1413.5, tennessee: 1086, florida: 1015.5, alabama: 689, lsu: 668.5, scarolina: 666.5, auburn: 654.5, georgia: 604, tamu: 550, missouri: 468, arkansas: 350, kentucky: 284.5, vanderbilt: 146 },
  ],
  men: [
    {},
    { florida: 274, tennessee: 213, texas: 190, lsu: 177, kentucky: 175, georgia: 155, auburn: 146, alabama: 136, missouri: 105, scarolina: 102, tamu: 91 },
    { texas: 470.5, florida: 462, tennessee: 414.5, auburn: 316, lsu: 282, georgia: 281, kentucky: 280, missouri: 206, alabama: 198.5, tamu: 159.5, scarolina: 142 },
    { texas: 813.5, florida: 703, tennessee: 585.5, georgia: 496, auburn: 462, kentucky: 371, lsu: 356, alabama: 313.5, missouri: 279, tamu: 234.5, scarolina: 204 },
    { texas: 1110.5, florida: 1056, tennessee: 840.5, auburn: 595, georgia: 554, lsu: 525, alabama: 505.5, kentucky: 487, tamu: 391.5, missouri: 347, scarolina: 308 },
    { texas: 1449.5, florida: 1292, tennessee: 1061.5, georgia: 721, auburn: 652, alabama: 642.5, lsu: 614, kentucky: 582, tamu: 503.5, missouri: 427, scarolina: 349 },
  ],
};

export const EVENTS = raw as SwimEvent[];

export type StandingRow = {
  team: TeamId;
  points: number;
  prevPoints: number;
  place: number;
  prevPlace: number | null;
  delta: number;
  placeDelta: number | null;
};

export const GRAD_YEARS = new Set<ClassYear>(["SR", "5T", "5Y", "GS"]);

export function eventsThrough(gender: Gender, night: number): SwimEvent[] {
  return EVENTS.filter((ev) => ev.gender === gender && ev.night <= night && night > 0);
}

export function heatPoints(event: SwimEvent): Map<TeamId, number> {
  const tied = pointsForTiedPlaces(event.results.map((r) => r.place), event.isRelay);
  const byTeam = new Map<TeamId, number>();
  for (const r of event.results) {
    byTeam.set(r.team, (byTeam.get(r.team) ?? 0) + (tied.get(r.place) ?? 0));
  }
  return byTeam;
}

export function championshipHeatTotals(gender: Gender, night: number): Record<TeamId, number> {
  const totals = {} as Record<TeamId, number>;
  for (const t of teamsFor(gender)) totals[t.id] = 0;
  for (const ev of eventsThrough(gender, night)) {
    for (const [team, n] of heatPoints(ev)) totals[team] = (totals[team] ?? 0) + n;
  }
  return totals;
}

export function officialTotals(gender: Gender, night: number): Record<TeamId, number> {
  const snapshot = OFFICIAL_SCORES[gender][night] ?? {};
  const totals = {} as Record<TeamId, number>;
  for (const t of teamsFor(gender)) totals[t.id] = snapshot[t.id] ?? 0;
  return totals;
}

export function buildStandings(gender: Gender, night: number, mode: "official" | "heats"): StandingRow[] {
  const now = mode === "official" ? officialTotals(gender, night) : championshipHeatTotals(gender, night);
  const prevNight = Math.max(0, night - 1);
  const prev = mode === "official" ? officialTotals(gender, prevNight) : championshipHeatTotals(gender, prevNight);
  const ranked = (scores: Record<TeamId, number>) =>
    teamsFor(gender)
      .map((t) => ({ team: t.id, points: scores[t.id] ?? 0 }))
      .sort((a, b) => b.points - a.points || a.team.localeCompare(b.team));
  const nowRanked = ranked(now);
  const prevRanked = ranked(prev);
  const prevPlace = new Map<TeamId, number>();
  prevRanked.forEach((row, i) => {
    if (night > 0) prevPlace.set(row.team, i + 1);
  });
  return nowRanked.map((row, i) => {
    const pp = prevPlace.get(row.team) ?? null;
    return {
      team: row.team,
      points: row.points,
      prevPoints: prev[row.team] ?? 0,
      place: i + 1,
      prevPlace: night === 0 ? null : pp,
      delta: row.points - (prev[row.team] ?? 0),
      placeDelta: pp === null ? null : pp - (i + 1),
    };
  });
}

function entryPoints(event: SwimEvent, entry: ResultEntry, tied: Map<number, number>): number {
  return tied.get(entry.place) ?? 0;
}

export function leavingPoints(event: SwimEvent, entry: ResultEntry, tied: Map<number, number>): number {
  const pts = entryPoints(event, entry, tied);
  if (pts <= 0) return 0;
  if (event.isRelay) {
    const years = entry.years ?? [];
    if (years.length === 0) return 0;
    return (pts * years.filter((y) => GRAD_YEARS.has(y)).length) / years.length;
  }
  return entry.year && GRAD_YEARS.has(entry.year) ? pts : 0;
}

export type CutMark = { label: string; value: string; place: number };

export type EventCuts = {
  event: SwimEvent;
  marks: CutMark[];
  source: "prelims" | "timed" | "final";
  total: number;
  returning: number;
  leaving: number;
};

function markAt(event: SwimEvent, place: number): string | undefined {
  return event.results.find((r) => r.place === place)?.time;
}

export function eventCuts(event: SwimEvent): EventCuts {
  const tied = pointsForTiedPlaces(event.results.map((r) => r.place), event.isRelay);
  let total = 0;
  let leaving = 0;
  for (const r of event.results) {
    total += entryPoints(event, r, tied);
    leaving += leavingPoints(event, r, tied);
  }
  const returning = total - leaving;
  const win = event.results[0]?.time ?? "—";
  if (event.isRelay) {
    return {
      event,
      marks: [
        { label: "Win", value: win, place: 1 },
        { label: "3rd", value: markAt(event, 3) ?? "—", place: 3 },
        { label: "5th", value: markAt(event, 5) ?? "—", place: 5 },
        { label: "8th", value: markAt(event, 8) ?? "—", place: 8 },
      ],
      source: "final",
      total,
      returning,
      leaving,
    };
  }
  if (event.timedFinal) {
    return {
      event,
      marks: [
        { label: "Win", value: win, place: 1 },
        { label: "8th", value: markAt(event, 8) ?? "—", place: 8 },
        { label: "16th", value: markAt(event, 16) ?? "—", place: 16 },
        { label: "24th", value: markAt(event, 24) ?? "—", place: 24 },
      ],
      source: "timed",
      total,
      returning,
      leaving,
    };
  }
  return {
    event,
    marks: [
      { label: "Win", value: win, place: 1 },
      { label: "8th", value: event.prelims?.["8"] ?? markAt(event, 8) ?? "—", place: 8 },
      { label: "16th", value: event.prelims?.["16"] ?? markAt(event, 16) ?? "—", place: 16 },
      { label: "24th", value: event.prelims?.["24"] ?? markAt(event, 24) ?? "—", place: 24 },
    ],
    source: "prelims",
    total,
    returning,
    leaving,
  };
}

export type ReturnRow = {
  team: TeamId;
  total: number;
  returning: number;
  leaving: number;
  pct: number;
};

export function returningByTeam(gender: Gender): ReturnRow[] {
  const totals = new Map<TeamId, { total: number; leaving: number }>();
  for (const t of teamsFor(gender)) totals.set(t.id, { total: 0, leaving: 0 });
  for (const ev of EVENTS.filter((e) => e.gender === gender)) {
    const tied = pointsForTiedPlaces(ev.results.map((r) => r.place), ev.isRelay);
    for (const r of ev.results) {
      const row = totals.get(r.team);
      if (!row) continue;
      row.total += entryPoints(ev, r, tied);
      row.leaving += leavingPoints(ev, r, tied);
    }
  }
  return [...totals.entries()]
    .map(([team, row]) => ({
      team,
      total: row.total,
      returning: row.total - row.leaving,
      leaving: row.leaving,
      pct: row.total > 0 ? (row.total - row.leaving) / row.total : 0,
    }))
    .sort((a, b) => b.returning - a.returning || b.pct - a.pct);
}
