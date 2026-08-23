import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChartLine,
  ChevronLeft,
  ChevronRight,
  Info,
  ListOrdered,
  Minus,
  Timer,
  Trophy,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  EVENTS,
  NIGHTS,
  OFFICIAL_SCORES,
  TEAM_BY_ID,
  buildStandings,
  eventCuts,
  eventsThrough,
  formatPts,
  formatSplits,
  heatPoints,
  ordinal,
  pointsForTiedPlaces,
  relayStrokeLabels,
  returningByTeam,
  teamsFor,
  type EventCuts,
  type SwimEvent,
  type TeamId,
} from "@/lib/meet";
import { useMeetStore } from "@/store/meet-store";
import { cn } from "@/lib/utils";
import { Badge, Button, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, Slider } from "./ui";

export function HomeScreen() {
  const tab = useMeetStore((s) => s.tab);
  return (
    <div className="min-h-screen pb-24">
      <AppHeader />
      <ReplayBar />
      <main className="mx-auto max-w-3xl px-4 py-5">
        {tab === "scores" ? (
          <div className="flex flex-col gap-6">
            <Leaderboard />
            <ScoringLegend />
          </div>
        ) : null}
        {tab === "results" ? <ResultsList /> : null}
        {tab === "cuts" ? <CutsTab /> : null}
        {tab === "trends" ? <TrendsChart /> : null}
      </main>
      <BottomNav />
      <TeamSheet />
      <EventSheet />
    </div>
  );
}

function SecMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 28" className={className} aria-hidden="true">
      <rect width="64" height="28" rx="3" fill="currentColor" />
      <text
        x="32"
        y="15"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#0b1428"
        fontFamily="Oswald, Arial Narrow, sans-serif"
        fontSize="16"
        fontWeight="700"
        letterSpacing="1.4"
      >
        SEC
      </text>
    </svg>
  );
}

function AppHeader() {
  const gender = useMeetStore((s) => s.gender);
  const setGender = useMeetStore((s) => s.setGender);
  const [info, setInfo] = useState(false);

  return (
    <header className="border-b border-border bg-primary">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <SecMark className="mb-3 h-7 w-16 text-accent" />
            <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-muted">
              Swimming & Diving Championships
            </p>
            <h1 className="mt-1 text-3xl text-fg sm:text-4xl">2026 Replay</h1>
            <p className="mt-1 font-sans text-sm normal-case tracking-normal text-muted">
              Knoxville · Feb 16–21 · 24-place scoring
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="About this tracker"
            className="text-accent"
            onClick={() => setInfo((v) => !v)}
          >
            <Info className="size-5" />
          </Button>
        </div>
        {info ? (
          <div className="rounded-md border border-border bg-bg/40 px-4 py-3 font-sans text-sm normal-case tracking-normal text-muted">
            Proof of concept for a 2027 live tracker, rebuilt from the 2026 SEC complete results.
            Men and women score as separate team races. Official totals include diving. The Cuts
            tab shows what it took to win, make A / B / C, and how many 24-place points return
            after seniors graduate.
          </div>
        ) : null}
        <div className="grid grid-cols-2 rounded-md bg-bg/40 p-1">
          {(["women", "men"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={cn(
                "h-11 rounded-sm text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                gender === g ? "bg-accent text-accent-foreground" : "text-muted hover:text-fg",
              )}
            >
              {g === "women" ? "Women" : "Men"}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

function ReplayBar() {
  const night = useMeetStore((s) => s.night);
  const setNight = useMeetStore((s) => s.setNight);
  const current = NIGHTS[night];
  const max = NIGHTS.length - 1;
  return (
    <div className="border-b border-border bg-surface/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous night"
            disabled={night <= 0}
            onClick={() => setNight(Math.max(0, night - 1))}
          >
            <ChevronLeft />
          </Button>
          <div className="min-w-0 text-center">
            <p className="font-display text-sm uppercase tracking-[0.14em] text-accent">
              {current.date} · {current.label}
            </p>
            <p className="truncate font-sans text-xs text-muted">{current.subtitle}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next night"
            disabled={night >= max}
            onClick={() => setNight(Math.min(max, night + 1))}
          >
            <ChevronRight />
          </Button>
        </div>
        <Slider
          min={0}
          max={max}
          step={1}
          value={[night]}
          onValueChange={(v) => setNight(v[0] ?? 0)}
          aria-label="Replay night"
        />
        <div className="flex justify-between font-sans text-[10px] uppercase tracking-wider text-faint">
          {NIGHTS.map((n) => (
            <button
              key={n.index}
              type="button"
              onClick={() => setNight(n.index)}
              className={n.index === night ? "text-accent" : "hover:text-muted"}
            >
              {n.index === 0 ? "Pre" : n.index}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const TABS = [
  { id: "scores", label: "Scores", icon: Trophy },
  { id: "results", label: "Results", icon: ListOrdered },
  { id: "cuts", label: "Cuts", icon: Timer },
  { id: "trends", label: "Trends", icon: ChartLine },
] as const;

function BottomNav() {
  const tab = useMeetStore((s) => s.tab);
  const setTab = useMeetStore((s) => s.setTab);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-primary pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-3xl">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] uppercase tracking-[0.12em]",
                active ? "text-accent" : "text-muted",
              )}
            >
              <Icon className="size-5" />
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Leaderboard() {
  const gender = useMeetStore((s) => s.gender);
  const night = useMeetStore((s) => s.night);
  const openTeam = useMeetStore((s) => s.openTeam);
  const rows = buildStandings(gender, night, "official");
  const champ = rows[0];
  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base text-accent">Team scores</h2>
          <p className="font-sans text-xs normal-case tracking-normal text-muted">
            Official running totals, including diving
          </p>
        </div>
        {night === 5 && champ ? (
          <p className="font-sans text-xs text-muted">Champion · {TEAM_BY_ID[champ.team].name}</p>
        ) : null}
      </div>
      {night === 0 ? (
        <p className="rounded-md border border-border bg-surface px-4 py-8 text-center font-sans text-sm text-muted">
          Drag the replay bar to see how the meet unfolded night by night.
        </p>
      ) : (
        <ol className="overflow-hidden rounded-xl border border-border bg-surface">
          {rows.map((row, i) => {
            const team = TEAM_BY_ID[row.team];
            return (
              <li key={row.team} className={i > 0 ? "border-t border-border" : ""}>
                <button
                  type="button"
                  onClick={() => openTeam(row.team)}
                  className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-surface-2/60"
                >
                  <span className={cn("w-7 shrink-0 font-display text-lg", i === 0 ? "text-accent" : "text-muted")}>
                    {row.place}
                  </span>
                  <span
                    className="h-8 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: team.color }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-sm font-medium text-fg">{team.name}</span>
                    <span className="font-sans text-[11px] text-muted">
                      {row.prevPlace ? `${ordinal(row.prevPlace)} last night` : "on the board"}
                    </span>
                  </span>
                  <PlaceMove delta={row.placeDelta} />
                  <span className="w-16 text-right">
                    <span className="block font-display text-xl tabular-nums text-fg">{formatPts(row.points)}</span>
                    {row.delta > 0 ? (
                      <span className="font-sans text-[11px] tabular-nums text-good">+{formatPts(row.delta)}</span>
                    ) : (
                      <span className="font-sans text-[11px] text-faint">—</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function PlaceMove({ delta }: { delta: number | null }) {
  if (delta === null || delta === 0) return <Minus className="size-3.5 shrink-0 text-faint" aria-hidden />;
  if (delta > 0) {
    return (
      <span className="flex shrink-0 items-center gap-0.5 font-sans text-[11px] text-good">
        <ArrowUp className="size-3.5" />
        {delta}
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center gap-0.5 font-sans text-[11px] text-destructive">
      <ArrowDown className="size-3.5" />
      {Math.abs(delta)}
    </span>
  );
}

function ScoringLegend() {
  const indiv = [32, 28, 27, 26, 25, 24, 23, 22, 20, 17, 16, 15, 14, 13, 12, 11, 9, 7, 6, 5, 4, 3, 2, 1];
  const relay = indiv.map((n) => n * 2);
  return (
    <section className="rounded-xl border border-border bg-surface px-5 py-4">
      <h2 className="text-sm text-accent">24-place scoring</h2>
      <p className="mt-1 font-sans text-xs normal-case tracking-normal text-muted">
        Individual swimming and diving share this table. Relays score double. One scoring relay per team.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-4 font-sans text-xs">
        <div>
          <p className="mb-1 uppercase tracking-wider text-faint">Swim / dive</p>
          <p className="tabular-nums text-fg">{indiv.slice(0, 8).join(" · ")}</p>
          <p className="tabular-nums text-muted">{indiv.slice(8, 16).join(" · ")}</p>
          <p className="tabular-nums text-faint">{indiv.slice(16).join(" · ")}</p>
        </div>
        <div>
          <p className="mb-1 uppercase tracking-wider text-faint">Relay</p>
          <p className="tabular-nums text-fg">{relay.slice(0, 8).join(" · ")}</p>
          <p className="tabular-nums text-muted">{relay.slice(8, 16).join(" · ")}</p>
          <p className="tabular-nums text-faint">{relay.slice(16).join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}

function ResultsList() {
  const gender = useMeetStore((s) => s.gender);
  const night = useMeetStore((s) => s.night);
  const openEvent = useMeetStore((s) => s.openEvent);
  const events = EVENTS.filter((ev) => ev.gender === gender && ev.night <= night && night > 0);
  const grouped = new Map<number, SwimEvent[]>();
  for (const ev of events) {
    const list = grouped.get(ev.night) ?? [];
    list.push(ev);
    grouped.set(ev.night, list);
  }
  if (night === 0) {
    return (
      <p className="rounded-md border border-border bg-surface px-4 py-8 text-center font-sans text-sm text-muted">
        Advance the replay to load swim and dive results.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-base text-accent">Results</h2>
        <p className="font-sans text-xs normal-case tracking-normal text-muted">
          Swimming and diving · 24-place table on listed places
        </p>
      </div>
      {[...grouped.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([n, list]) => (
          <section key={n}>
            <h3 className="mb-2 text-xs text-muted">
              {NIGHTS[n]?.date} · {NIGHTS[n]?.label}
            </h3>
            <div className="flex flex-col gap-2">
              {list.map((ev) => {
                const winner = ev.results[0];
                const teamPts = winner ? heatPoints(ev).get(winner.team) ?? 0 : 0;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => openEvent(ev.id)}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-left hover:bg-surface-2/60"
                  >
                    <div className="min-w-0">
                      <p className="font-sans text-sm font-medium text-fg">{ev.name}</p>
                      {winner ? (
                        <p className="truncate font-sans text-xs text-muted">
                          {winner.name}
                          {winner.year ? ` ${winner.year}` : ""} · {TEAM_BY_ID[winner.team].short} · {winner.time}
                        </p>
                      ) : null}
                      {ev.isRelay && winner?.splits?.length ? (
                        <p className="truncate font-sans text-[11px] tabular-nums text-faint">
                          {formatSplits(winner.splits)}
                        </p>
                      ) : null}
                    </div>
                    <div className="shrink-0 text-right">
                      {ev.isDiving ? (
                        <Badge variant="night" className="mb-1">
                          Dive
                        </Badge>
                      ) : ev.record ? (
                        <Badge variant="record" className="mb-1">
                          Record
                        </Badge>
                      ) : null}
                      <p className="font-display text-lg tabular-nums text-accent">{formatPts(teamPts)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
    </div>
  );
}

function EventResultsTable({ event }: { event: SwimEvent }) {
  const tied = pointsForTiedPlaces(event.results.map((r) => r.place), event.isRelay);
  const markLabel = event.isDiving ? "Score" : "Time";
  const strokes = event.isRelay ? relayStrokeLabels(event.name) : [];
  return (
    <table className="w-full text-left font-sans text-sm">
      <thead>
        <tr className="text-[10px] uppercase tracking-wider text-muted">
          <th className="pb-2 font-medium">Pl</th>
          <th className="pb-2 font-medium">{event.isRelay ? "Team" : event.isDiving ? "Diver" : "Swimmer"}</th>
          <th className="pb-2 text-right font-medium">{markLabel}</th>
          <th className="pb-2 text-right font-medium">Pts</th>
        </tr>
      </thead>
      <tbody>
        {event.results.map((r, i) => {
          const team = TEAM_BY_ID[r.team];
          const pts = tied.get(r.place) ?? 0;
          const legs = r.legs?.filter((leg) => leg.name) ?? [];
          return (
            <tr key={`${r.team}-${r.name}-${i}`} className="border-t border-border">
              <td className="py-2.5 align-top font-display text-muted">{ordinal(r.place)}</td>
              <td className="py-2.5">
                <span className="block text-fg">
                  {r.name}
                  {r.year ? <span className="ml-1.5 text-[10px] uppercase tracking-wider text-faint">{r.year}</span> : null}
                </span>
                {event.isRelay && legs.length > 0 ? (
                  <ul className="mt-1.5 space-y-0.5">
                    {legs.map((leg, li) => (
                      <li key={`${leg.name}-${li}`} className="flex items-baseline justify-between gap-3 text-xs text-muted">
                        <span className="min-w-0 truncate">
                          <span className="text-[10px] uppercase tracking-wider text-faint">{strokes[li] ?? `L${li + 1}`}</span>{" "}
                          {leg.name}
                          {leg.year ? ` ${leg.year}` : ""}
                        </span>
                        {leg.split ? <span className="shrink-0 tabular-nums text-fg">{leg.split}</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-muted">{event.isRelay ? r.lineup ?? team.abbr : team.short}</span>
                )}
              </td>
              <td className="py-2.5 align-top text-right tabular-nums text-fg">{r.time}</td>
              <td className="py-2.5 align-top text-right font-display tabular-nums text-accent">{formatPts(pts)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function sourceLabel(cut: EventCuts): string {
  if (cut.event.isRelay) return "Win / 3rd / 5th / 8th in the timed final";
  if (cut.event.isDiving) return "Win in finals · 8 / 16 / 24 from prelims (higher score)";
  if (cut.source === "prelims") return "Win in finals · 8th / 16th / 24th from prelims";
  if (cut.source === "timed") return "Timed final · 1st / 8th / 16th / 24th";
  return "Final";
}

function CutsTab() {
  const gender = useMeetStore((s) => s.gender);
  const openEvent = useMeetStore((s) => s.openEvent);
  const openTeam = useMeetStore((s) => s.openTeam);
  const events = EVENTS.filter((ev) => ev.gender === gender).sort((a, b) => a.num - b.num);
  const cuts = events.map(eventCuts);
  const teams = returningByTeam(gender);
  const poolTotal = teams.reduce((s, r) => s + r.total, 0);
  const poolReturn = teams.reduce((s, r) => s + r.returning, 0);
  const poolLeave = teams.reduce((s, r) => s + r.leaving, 0);
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="text-base text-accent">Returning for 2027</h2>
        <p className="mb-3 font-sans text-xs normal-case tracking-normal text-muted">
          Championship-heat points from this meet. Seniors, fifth-years, and graduate students leave;
          everyone else returns. Relay points prorate by graduating legs.
        </p>
        <div className="mb-3 grid grid-cols-3 gap-2">
          <Stat label="Scored" value={formatPts(poolTotal)} />
          <Stat label="Return" value={formatPts(poolReturn)} tone="good" />
          <Stat label="Graduate" value={formatPts(poolLeave)} tone="warn" />
        </div>
        <ol className="overflow-hidden rounded-xl border border-border bg-surface">
          {teams.map((row, i) => {
            const team = TEAM_BY_ID[row.team];
            const pct = Math.round(row.pct * 100);
            return (
              <li key={row.team} className={i > 0 ? "border-t border-border" : ""}>
                <button
                  type="button"
                  onClick={() => openTeam(row.team)}
                  className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-surface-2/60"
                >
                  <span className="w-6 shrink-0 font-display text-muted">{i + 1}</span>
                  <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: team.color }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-sm font-medium text-fg">{team.name}</span>
                    <span className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <span className="bg-good" style={{ width: `${pct}%` }} />
                      <span className="bg-warn" style={{ width: `${100 - pct}%` }} />
                    </span>
                  </span>
                  <span className="w-[4.5rem] text-right">
                    <span className="block font-display text-lg tabular-nums text-fg">{formatPts(row.returning)}</span>
                    <span className="font-sans text-[11px] tabular-nums text-muted">
                      {pct}% · −{formatPts(row.leaving)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <section>
        <h2 className="text-base text-accent">What it took</h2>
        <p className="mb-3 font-sans text-xs normal-case tracking-normal text-muted">
          Winning mark in finals. Individuals: last seed into A / B / C (8th, 16th, 24th prelims). Relays:
          win / 3rd / 5th / 8th. Returning is 24-place points that come back next year.
        </p>
        <div className="flex flex-col gap-2">
          {cuts.map((cut) => {
            const ev = cut.event;
            const pct = cut.total > 0 ? Math.round((cut.returning / cut.total) * 100) : 0;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => openEvent(ev.id)}
                className="rounded-xl border border-border bg-surface px-4 py-3 text-left hover:bg-surface-2/60"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-sans text-sm font-medium text-fg">{ev.name}</p>
                  <p className="shrink-0 font-sans text-[11px] tabular-nums text-muted">
                    {formatPts(cut.returning)} back · {formatPts(cut.leaving)} out
                  </p>
                </div>
                <p className="mt-0.5 font-sans text-[10px] uppercase tracking-wider text-faint">{sourceLabel(cut)}</p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {cut.marks.map((mark, i) => {
                    const splits = ev.isRelay ? ev.results.find((r) => r.place === mark.place)?.splits : undefined;
                    return (
                      <div key={mark.label}>
                        <p className="font-sans text-[10px] uppercase tracking-wider text-faint">{mark.label}</p>
                        <p
                          className={cn(
                            "font-display text-sm tabular-nums",
                            i === 0 ? "text-accent" : "text-fg",
                            mark.value === "—" ? "text-faint" : "",
                          )}
                        >
                          {mark.value}
                        </p>
                        {splits?.length ? (
                          <ul className="mt-1 space-y-0.5">
                            {splits.map((split, si) => (
                              <li key={`${split}-${si}`} className="font-sans text-[10px] tabular-nums text-muted">
                                {split}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
                <span className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <span className="bg-good" style={{ width: `${pct}%` }} />
                  <span className="bg-warn" style={{ width: `${100 - pct}%` }} />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-3">
      <p className="font-sans text-[10px] uppercase tracking-wider text-faint">{label}</p>
      <p
        className={cn(
          "font-display text-2xl tabular-nums",
          tone === "good" ? "text-good" : tone === "warn" ? "text-warn" : "text-fg",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function TrendsChart() {
  const gender = useMeetStore((s) => s.gender);
  const night = useMeetStore((s) => s.night);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const teams = teamsFor(gender);
  const top = teams
    .map((t) => ({ id: t.id, final: OFFICIAL_SCORES[gender][Math.max(night, 1)]?.[t.id] ?? 0 }))
    .sort((a, b) => b.final - a.final)
    .slice(0, 6);
  const data = NIGHTS.filter((n) => n.index <= night).map((n) => {
    const row: Record<string, number | string> = { night: n.index === 0 ? "Pre" : n.label };
    for (const t of top) row[t.id] = OFFICIAL_SCORES[gender][n.index]?.[t.id] ?? 0;
    return row;
  });
  return (
    <div>
      <h2 className="text-base text-accent">Team trends</h2>
      <p className="mb-4 font-sans text-xs normal-case tracking-normal text-muted">
        Official score after each night · top 6 at this replay point
      </p>
      <div className="h-72 rounded-xl border border-white/20 bg-white px-2 py-4 shadow-panel">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -4, bottom: 0 }}>
              <CartesianGrid stroke="#d7dee8" vertical={false} />
              <XAxis dataKey="night" tick={{ fill: "#22356b", fontSize: 11, fontWeight: 500 }} axisLine={{ stroke: "#c5d0de" }} tickLine={false} />
              <YAxis tick={{ fill: "#22356b", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} width={48} />
              <Tooltip
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #c5d0de",
                  borderRadius: 8,
                  color: "#0b1428",
                  fontSize: 12,
                  boxShadow: "0 8px 24px rgb(11 20 40 / 16%)",
                }}
                labelStyle={{ color: "#22356b", fontWeight: 600 }}
                itemStyle={{ color: "#0b1428" }}
              />
              {top.map((t) => (
                <Line
                  key={t.id}
                  type="monotone"
                  dataKey={t.id}
                  name={TEAM_BY_ID[t.id as TeamId].short}
                  stroke={TEAM_BY_ID[t.id as TeamId].color}
                  strokeWidth={2.5}
                  dot={{ r: 3, strokeWidth: 0, fill: TEAM_BY_ID[t.id as TeamId].color }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full" />
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {top.map((t) => {
          const team = TEAM_BY_ID[t.id as TeamId];
          return (
            <li key={t.id} className="flex items-center gap-2 font-sans text-xs text-muted">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: team.color }} />
              {team.short}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TeamSheet() {
  const selectedTeam = useMeetStore((s) => s.selectedTeam);
  const openTeam = useMeetStore((s) => s.openTeam);
  const gender = useMeetStore((s) => s.gender);
  const night = useMeetStore((s) => s.night);
  const team = selectedTeam ? TEAM_BY_ID[selectedTeam] : null;
  const events = selectedTeam
    ? eventsThrough(gender, night).filter((ev) => ev.results.some((r) => r.team === selectedTeam))
    : [];
  return (
    <Sheet open={!!selectedTeam} onOpenChange={(o) => !o && openTeam(null)}>
      <SheetContent side="bottom">
        {team ? (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <span className="h-8 w-1.5 rounded-full" style={{ backgroundColor: team.color }} />
                <div>
                  <SheetTitle>{team.name}</SheetTitle>
                  <SheetDescription>Championship-heat scoring through this replay point</SheetDescription>
                </div>
              </div>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {events.length === 0 ? (
                <p className="font-sans text-sm text-muted">No results yet.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {events.map((ev) => {
                    const rows = ev.results.filter((r) => r.team === selectedTeam);
                    const pts = heatPoints(ev).get(team.id) ?? 0;
                    return (
                      <li key={ev.id} className="flex items-start justify-between gap-3 py-3">
                        <div>
                          <p className="font-sans text-sm text-fg">
                            {ev.name}
                            {ev.isDiving ? (
                              <span className="ml-2 text-[10px] uppercase tracking-wider text-faint">Dive</span>
                            ) : null}
                          </p>
                          {rows.map((r) => (
                            <p key={r.name} className="font-sans text-xs text-muted">
                              {ordinal(r.place)} · {r.name}
                              {r.year ? ` ${r.year}` : ""} · {r.time}
                            </p>
                          ))}
                        </div>
                        <span className="font-display text-lg tabular-nums text-accent">{formatPts(pts)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function EventSheet() {
  const selectedEvent = useMeetStore((s) => s.selectedEvent);
  const openEvent = useMeetStore((s) => s.openEvent);
  const event = EVENTS.find((ev) => ev.id === selectedEvent);
  const description = event?.isRelay
    ? "Relay · 24-place scoring"
    : event?.isDiving
      ? "Diving · 24-place scoring"
      : event?.timedFinal
        ? "Timed final · 24-place scoring"
        : "Championship final · 24-place scoring";
  return (
    <Sheet open={!!selectedEvent} onOpenChange={(o) => !o && openEvent(null)}>
      <SheetContent side="bottom">
        {event ? (
          <>
            <SheetHeader>
              <SheetTitle>{event.name}</SheetTitle>
              <SheetDescription>{description}</SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <EventResultsTable event={event} />
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
