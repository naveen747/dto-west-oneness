"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBoard, useNow } from "@/lib/useBoard";
import { EVENT } from "@/lib/content";
import { TEAMS, type TeamId } from "@/lib/teams";
import type { TeamTotals } from "@/lib/types";
import Splash from "./Splash";
import Countdown from "./Countdown";
import Icon from "./Icon";
import { CheerSection, EventInfo, Hero, LockedTeaser } from "./Hype";
import { Leaderboard, RaceChart, ResultsFeed, Stats } from "./Scoreboard";
import { GamesView, TeamsView } from "./TeamsRules";
import { FeedbackCTA, PhotoHero, Recap } from "./AfterEvent";
import FeedbackView, { FEEDBACK_DONE_KEY } from "./Feedback";

type Tab = "home" | "scores" | "teams" | "games" | "feedback";
const zero: TeamTotals = { green: 0, red: 0, blue: 0, yellow: 0 };
const START = Date.parse(EVENT.startISO);

async function burst(colors: string[], big = false) {
  try {
    const confetti = (await import("canvas-confetti")).default;
    const opts = { colors: [...colors, "#ffffff", "#f28c28"], disableForReducedMotion: true };
    confetti({ ...opts, particleCount: big ? 160 : 90, spread: big ? 110 : 75, origin: { y: 0.6 } });
    if (big) {
      setTimeout(() => confetti({ ...opts, particleCount: 80, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } }), 250);
      setTimeout(() => confetti({ ...opts, particleCount: 80, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } }), 400);
    }
  } catch {}
}

export default function PublicApp() {
  const { board, offset, online, lastOk } = useBoard();
  const now = useNow(offset);
  const [splash, setSplash] = useState(true);
  const [tab, setTab] = useState<Tab>("home");
  const [gains, setGains] = useState<{ team: TeamId; pts: number; key: number }[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [seenResults, setSeenResults] = useState(0);
  const prevTotals = useRef<TeamTotals | null>(null);
  const prevOpen = useRef<boolean | null>(null);

  const open = !!board?.open;
  const ended = !!board?.ended;
  const [fbDone, setFbDone] = useState(false);
  useEffect(() => {
    try {
      setFbDone(!!localStorage.getItem(FEEDBACK_DONE_KEY));
    } catch {}
  }, []);
  const totals = board?.totals ?? zero;
  const results = board?.results ?? [];
  const games = board?.games ?? [];
  const upNext = games.find((g) => !g.played);

  // Celebrate new points
  useEffect(() => {
    if (!board?.open || !board.totals) return;
    const prev = prevTotals.current;
    prevTotals.current = board.totals;
    if (!prev || splash) return;
    const g = TEAMS.filter((t) => board.totals![t.id] > prev[t.id]).map((t, i) => ({
      team: t.id,
      pts: board.totals![t.id] - prev[t.id],
      key: Date.now() + i,
    }));
    if (!g.length) return;
    setGains(g);
    burst(g.map((x) => TEAMS.find((t) => t.id === x.team)!.color));
    const latest = board.results?.[0];
    if (latest) {
      const names = latest.winners.map((w) => TEAMS.find((t) => t.id === w)?.name).join(" & ");
      setToast(`🏆 ${latest.name}: ${names} ${latest.winners.length > 1 ? "tie for the win!" : "won!"}`);
    }
  }, [board, splash]);

  useEffect(() => {
    if (!gains.length) return;
    const t = setTimeout(() => setGains([]), 2200);
    return () => clearTimeout(t);
  }, [gains]);

  // Leaderboard opening moment
  useEffect(() => {
    if (!board) return;
    if (prevOpen.current === false && board.open) {
      burst(TEAMS.map((t) => t.color), true);
      setToast("🎉 The leaderboard is LIVE!");
    }
    prevOpen.current = board.open;
  }, [board]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (tab === "scores") setSeenResults(results.length);
  }, [tab, results.length]);

  const go = useCallback((t: Tab) => {
    setTab(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const endSplash = useCallback(() => setSplash(false), []);
  const ago = lastOk ? Math.max(0, Math.round((Date.now() - lastOk) / 1000)) : null;

  // Time only exists in the browser — render after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted)
    return (
      <div className="splash" aria-busy="true">
        <div className="rays" aria-hidden />
        <img className="splash-logo" src="/logo.png" alt="Team Sambhrama" width={150} height={150} />
      </div>
    );

  return (
    <>
      {splash && <Splash ready={!!board} onDone={endSplash} />}

      <div className="shell">
        <div className="topbar">
          <img src="/logo.png" alt="" width={36} height={36} />
          <div className="brand">
            <b>ONENESS</b>
            <span>{EVENT.org} · {EVENT.subtitle}</span>
          </div>
          <div className="spacer" />
          {ended ? (
            <span className="chip">THANK YOU 💙</span>
          ) : open ? (
            <span className="live-pill"><span className="live-dot" /> LIVE</span>
          ) : (
            <span className="chip">{EVENT.chip}</span>
          )}
        </div>

        {board?.announcement ? (
          <div className="announce" style={{ marginTop: 6 }}>
            <Icon name="megaphone" />
            <span>{board.announcement}</span>
          </div>
        ) : null}

        {!online && (
          <div className="announce" style={{ marginTop: 8, background: "#fdebec", borderColor: "rgba(179,38,47,.3)", color: "#7a1a20" }}>
            <Icon name="refresh" />
            <span>Weak connection — showing the last scores we got. Retrying…</span>
          </div>
        )}

        {tab === "home" && ended && board && (
          <main>
            <PhotoHero />
            <FeedbackCTA done={fbDone} open={board.feedbackOpen} onGo={() => go("feedback")} />
            <Recap board={board} onScores={() => go("scores")} />
            {!fbDone && board.feedbackOpen && (
              <section className="section">
                <button className="btn btn-primary btn-block" style={{ minHeight: 54 }} onClick={() => go("feedback")}>
                  <Icon name="edit" /> Share your feedback (anonymous)
                </button>
              </section>
            )}
          </main>
        )}

        {tab === "home" && !ended && (
          <main>
            {!open ? (
              <>
                <Hero />
                <a className="hero-poster" href="/poster.jpg" target="_blank" rel="noopener" aria-label="Open the event poster">
                  <img src="/poster.jpg" alt={`${EVENT.org} ${EVENT.title} team outing poster`} width={1250} height={832} />
                </a>
                <Countdown
                  now={now}
                  target={START}
                  label="The outing begins in"
                  when={`${EVENT.dateLabel} · ${EVENT.timeLabel}`}
                />
                <EventInfo />
                <CheerSection cheers={board?.cheers ?? zero} />
                <LockedTeaser onGames={() => go("games")} />
              </>
            ) : (
              <>
                <Hero compact />
                <section className="section">
                  <div className="section-title">
                    <h2>Live standings</h2>
                    <small>{ago !== null && ago < 90 ? "Updated just now" : "Auto-updating"}</small>
                  </div>
                  <Leaderboard totals={totals} wins={board?.wins} gains={gains} />
                </section>
                <section className="section">
                  <div className="section-title">
                    <h2>Latest result</h2>
                    {results.length > 1 && (
                      <button className="btn btn-ghost btn-xs" onClick={() => go("scores")}>
                        All results <Icon name="arrow" />
                      </button>
                    )}
                  </div>
                  <ResultsFeed results={results} limit={1} />
                </section>
                {upNext && !ended && (
                  <section className="section">
                    <div className="section-title">
                      <h2>Up next</h2>
                      <button className="btn btn-ghost btn-xs" onClick={() => go("games")}>All games <Icon name="arrow" /></button>
                    </div>
                    <div className="up-next">
                      <div>
                        <b>{upNext.name}</b>
                        <small>{[upNext.players, upNext.duration].filter(Boolean).join(" · ")}</small>
                      </div>
                      <span className="un-pts">+{upNext.win}<small>to win</small></span>
                    </div>
                  </section>
                )}
                <CheerSection cheers={board?.cheers ?? zero} />
              </>
            )}
          </main>
        )}

        {tab === "scores" && (
          <main>
            {!open ? (
              <>
                <Countdown now={now} target={START} label="Leaderboard unlocks in" when={`${EVENT.dateLabel} · 9:00 AM`} />
                <LockedTeaser onGames={() => go("games")} />
              </>
            ) : (
              <>
                <section className="section">
                  <div className="section-title"><h2>{ended ? "Final scoreboard" : "Scoreboard"}</h2><small>Win +25 · Runner-up +15 · Cricket 100</small></div>
                  <Leaderboard totals={totals} wins={board?.wins} gains={gains} final={ended} />
                </section>
                {board?.wins && (
                  <section className="section">
                    <Stats totals={totals} wins={board.wins} games={results.length} />
                  </section>
                )}
                <section className="section">
                  <div className="section-title"><h2>The race</h2><small>Points after each game</small></div>
                  <RaceChart timeline={board?.timeline ?? []} />
                </section>
                <section className="section">
                  <div className="section-title"><h2>Game results</h2><small>{results.length} played</small></div>
                  <ResultsFeed results={results} />
                </section>
              </>
            )}
          </main>
        )}

        {tab === "teams" && <TeamsView members={board?.members} open={open} />}
        {tab === "feedback" && <FeedbackView active onDone={() => setFbDone(true)} />}
        {tab === "games" && (
          <main>
            <GamesView games={games} results={results} open={open} />
            <EventInfo />
          </main>
        )}

        <p className="footer-note">
          {EVENT.host} · {EVENT.hostLine}
          <br />
          Different people, same purpose 💙
        </p>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}

      <nav className="nav" aria-label="Sections">
        {((ended
          ? [
              ["home", "heart", "Thanks"],
              ["scores", "trophy", "Scores"],
              ["feedback", "edit", "Feedback"],
              ["teams", "users", "Teams"],
            ]
          : [
              ["home", "home", "Home"],
              ["scores", "trophy", "Scores"],
              ["teams", "users", "Teams"],
              ["games", "flag", "Games"],
            ]) as [Tab, string, string][]).map(([id, icon, label]) => (
          <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => go(id)}>
            <Icon name={icon} />
            {label}
            {id === "scores" && open && !ended && tab !== "scores" && results.length > seenResults && <span className="badge" />}
            {id === "feedback" && !fbDone && board?.feedbackOpen && tab !== "feedback" && <span className="badge" />}
          </button>
        ))}
      </nav>
    </>
  );
}
