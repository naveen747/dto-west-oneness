"use client";
import { useState } from "react";
import { CATEGORIES, TEAMS, teamById, WIN_POINTS, RUNNER_POINTS, type TeamId } from "@/lib/teams";
import { EVENT } from "@/lib/content";
import type { PublicGame, PublicMember, ResultItem } from "@/lib/types";
import Icon from "./Icon";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

export function TeamsView({ members, open }: { members?: Record<TeamId, PublicMember[]>; open: boolean }) {
  const [sel, setSel] = useState<TeamId>(TEAMS[0].id);
  const team = TEAMS.find((t) => t.id === sel)!;
  const list = members?.[sel] ?? [];

  if (!open) {
    return (
      <section className="section">
        <div className="section-title"><h2>The four teams</h2></div>
        <div className="card pad" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40 }}>🎟️</div>
          <h3 style={{ fontFamily: "var(--display)", margin: "6px 0 4px", fontSize: 21 }}>Four teams, one purpose</h3>
          <p className="muted" style={{ margin: 0 }}>
            The organisers will post who's on which team. Check back here on {EVENT.dateShort} to find your teammates!
          </p>
        </div>
        <div className="team-grid" style={{ marginTop: 12 }}>
          {TEAMS.map((t) => (
            <div key={t.id} className={`team-card ${t.id}`} style={{ background: t.gradient, cursor: "default" }}>
              <span style={{ fontSize: 22, position: "relative", zIndex: 1 }}>{t.emoji}</span>
              <span className="tc-name">{t.name}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const groups: { cat: string; people: PublicMember[] }[] = [];
  const known = new Set<string>(CATEGORIES);
  for (const c of CATEGORIES) {
    const people = list.filter((p) => p.category === c);
    if (people.length) groups.push({ cat: c, people });
  }
  const others = list.filter((p) => !p.category || !known.has(p.category));
  if (others.length) groups.push({ cat: groups.length ? "Members" : "Team members", people: others });

  return (
    <section className="section">
      <div className="section-title"><h2>Teams</h2><small>{Object.values(members ?? {}).reduce((a, b) => a + b.length, 0)} participants</small></div>
      <div className="team-tabs" role="tablist">
        {TEAMS.map((t) => (
          <button
            key={t.id}
            className="team-tab"
            aria-pressed={sel === t.id}
            onClick={() => setSel(t.id)}
            style={sel === t.id ? { background: t.gradient, color: t.id === "yellow" ? "#3d2a00" : "#fff", borderColor: "transparent" } : undefined}
          >
            <span className="sw" style={{ background: t.gradient, boxShadow: sel === t.id ? "0 0 0 2px rgba(255,255,255,.8)" : undefined }} />
            {t.short}
          </button>
        ))}
      </div>
      <div className={`roster-head ${team.id}`} style={{ background: team.gradient }}>
        <h3>{team.name}</h3>
        <div className="count"><b>{list.length}</b>members</div>
      </div>
      {list.length === 0 ? (
        <div className="card empty" style={{ marginTop: 12 }}>
          <div className="big">⏳</div>
          <b>Team list coming up soon.</b>
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.cat} className="cat-block">
            <div className="cat-title"><span>{g.cat}</span><span>{g.people.length}</span></div>
            <div className="names">
              {g.people.map((p, i) => (
                <div key={`${p.name}-${i}`} className="name-chip">
                  <span className="av" style={{ background: team.gradient, color: team.id === "yellow" ? "#3d2a00" : "#fff" }}>{initials(p.name)}</span>
                  <span>{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export function GamesView({ games, results, open }: { games: PublicGame[]; results: ResultItem[]; open: boolean }) {
  const byGame = new Map(results.map((r) => [r.gameId, r]));
  const total = games.reduce((a, g) => a + g.win, 0);
  const played = games.filter((g) => g.played).length;
  return (
    <section className="section">
      <div className="cup-card">
        <div className="eyebrow" style={{ color: "#ffd18a" }}>{EVENT.org} presents</div>
        <h2>{EVENT.cup} 🏆</h2>
        <p>{EVENT.cupLine}</p>
        <div className="cup-stats">
          <span><b>{games.length}</b>games</span>
          <span><b>{total}</b>pts up for grabs</span>
          <span><b>{open ? played : 0}</b>played</span>
        </div>
      </div>
      <div className="scoring-note">
        <Icon name="trophy" /> Winner <b>+{WIN_POINTS}</b> · Runner-up <b>+{RUNNER_POINTS}</b> · 3rd &amp; 4th 0
        <span>Box cricket: winner +100 · runner-up +60</span>
      </div>
      <div className="section-title" style={{ marginTop: 18 }}><h2>Game schedule</h2><small>In order of play</small></div>
      {!games.length && <div className="card empty"><b>Games will be listed here soon.</b></div>}
      <div className="games-list">
        {games.map((g, i) => {
          const r = byGame.get(g.id);
          return (
            <article key={g.id} className={`game-card${g.played ? " played" : ""}`}>
              <div className="gc-top">
                <span className="gc-n">{i + 1}</span>
                <h3>{g.name}</h3>
                <span className="gc-pts">{g.win}<small>pts</small></span>
              </div>
              {g.description && <p className="gc-desc">{g.description}</p>}
              <div className="gc-meta">
                {g.players && <span><Icon name="users" /> {g.players}</span>}
                {g.duration && <span><Icon name="timer" /> {g.duration}</span>}
                <span><Icon name="medal" /> Runner-up {g.runner}</span>
              </div>
              {r && (
                <div className="gc-result">
                  {r.winners.map((t) => (
                    <span key={t} className="tpill" style={{ background: teamById(t).soft, color: teamById(t).deep }}>🏆 {teamById(t).name} <span className="pts">+{r.winPts}</span></span>
                  ))}
                  {r.runners.map((t) => (
                    <span key={t} className="tpill" style={{ background: teamById(t).soft, color: teamById(t).deep }}>🥈 {teamById(t).name} <span className="pts">+{r.runPts}</span></span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
      <div className="motto">Connect · Collaborate · Celebrate · Grow Together</div>
    </section>
  );
}
