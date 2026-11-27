"use client";
import { useEffect, useState } from "react";
import { EVENT } from "@/lib/content";
import { TEAMS, WIN_POINTS, RUNNER_POINTS, type TeamId } from "@/lib/teams";
import type { TeamTotals } from "@/lib/types";
import Icon from "./Icon";

export function Hero({ compact = false }: { compact?: boolean }) {
  return (
    <header className="hero" style={compact ? { paddingTop: 6 } : undefined}>
      <div className="org-line">
        {EVENT.org} · {EVENT.subtitle}
        <small>{EVENT.host}</small>
      </div>
      <h1 className="wordmark" style={compact ? { fontSize: "clamp(44px,14vw,64px)" } : undefined}>
        {EVENT.title}
      </h1>
      <p className="tagline">
        <span className="t1">{EVENT.purpose}</span>
        <span className="t3 pillars">{EVENT.pillars.join(" · ")}</span>
      </p>
      {!compact && <div className="retreat-pill">🏆 {EVENT.cup.toUpperCase()}</div>}
    </header>
  );
}

export function EventInfo() {
  return (
    <div className="section">
      <div className="info-grid">
        <div className="info-tile">
          <div className="ic"><Icon name="calendar" /></div>
          <b>{EVENT.dateShort}</b>
          <span>{EVENT.timeLabel}</span>
        </div>
        <div className="info-tile">
          <div className="ic"><Icon name="pin" /></div>
          <b>{EVENT.venue}</b>
          <span>{EVENT.venueArea}</span>
        </div>
        <div className="info-tile">
          <div className="ic"><Icon name="flag" /></div>
          <b>Agenda</b>
          <span>{EVENT.agenda} · Oneness Cup games</span>
        </div>
        <div className="info-tile">
          <div className="ic"><Icon name="team" /></div>
          <b>4 teams</b>
          <span>{TEAMS.map((t) => t.short).join(" · ")}</span>
        </div>
      </div>
      <a className="btn btn-navy btn-block" style={{ marginTop: 12 }} href={EVENT.mapsUrl} target="_blank" rel="noopener noreferrer">
        <Icon name="pin" /> Open location in Maps
      </a>
    </div>
  );
}

const CHEER_KEY = "dto-oneness-cheer";

export function CheerSection({ cheers }: { cheers: TeamTotals }) {
  const [mine, setMine] = useState<TeamId | null>(null);
  const [local, setLocal] = useState<TeamTotals>(cheers);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const v = localStorage.getItem(CHEER_KEY);
      if (v) setMine(v as TeamId);
    } catch {}
  }, []);
  useEffect(() => setLocal(cheers), [cheers]);

  const total = Math.max(1, Object.values(local).reduce((a, b) => a + b, 0));

  async function pick(team: TeamId) {
    if (busy || team === mine) return;
    const prev = mine;
    setBusy(true);
    setMine(team);
    setLocal((c) => ({ ...c, [team]: c[team] + 1, ...(prev ? { [prev]: Math.max(0, c[prev] - 1) } : {}) }));
    try {
      localStorage.setItem(CHEER_KEY, team);
    } catch {}
    try {
      const confetti = (await import("canvas-confetti")).default;
      const t = TEAMS.find((x) => x.id === team)!;
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.7 }, colors: [t.color, "#ffffff", "#f28c28"], disableForReducedMotion: true });
      await fetch("/api/cheer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ team, prev }) });
    } catch {}
    setBusy(false);
  }

  return (
    <section className="section">
      <div className="section-title">
        <h2>Who are you cheering for?</h2>
        <small>Tap a team</small>
      </div>
      <div className="team-grid">
        {TEAMS.map((t) => (
          <button
            key={t.id}
            className={`team-card ${t.id}${mine === t.id ? " picked" : ""}`}
            style={{ background: t.gradient }}
            onClick={() => pick(t.id)}
            aria-pressed={mine === t.id}
          >
            {mine === t.id && <span className="tc-badge">Your pick ✓</span>}
            <span className="tc-name">{t.name}</span>
            <span className="tc-sub">
              <Icon name="heart" width={14} height={14} /> {local[t.id]} cheers
            </span>
          </button>
        ))}
      </div>
      <div className="cheer-bars" aria-hidden>
        {TEAMS.map((t) => (
          <i key={t.id} style={{ width: `${(local[t.id] / total) * 100}%`, background: t.color }} />
        ))}
      </div>
    </section>
  );
}

export function LockedTeaser({ onGames }: { onGames?: () => void }) {
  return (
    <section className="section">
      <div className="locked">
        <div className="lock-ic"><Icon name="lock" width={24} height={24} /></div>
        <h3>Live leaderboard unlocks {EVENT.dateShort}, 9:00 AM</h3>
        <p>Every game win is +{WIN_POINTS} and runner-up is +{RUNNER_POINTS}. Box cricket is worth 100. Watch the points climb live right here.</p>
        <div className="ghost-rows">
          {TEAMS.map((t) => (
            <div key={t.id} className="ghost-row">
              <span className="dot" style={{ background: t.color, width: 12, height: 12 }} />
              {t.name}
              <span className="q">???</span>
            </div>
          ))}
        </div>
        {onGames && (
          <button className="btn btn-gold btn-block" style={{ marginTop: 16 }} onClick={onGames}>
            <Icon name="list" /> See all the games
          </button>
        )}
      </div>
    </section>
  );
}
