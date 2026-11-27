"use client";
import { useMemo } from "react";
import { teamById } from "@/lib/teams";
import { EVENT } from "@/lib/content";
import { buildRecap } from "@/lib/recap";
import type { Board } from "@/lib/types";
import { useCountUp } from "./Scoreboard";
import Icon from "./Icon";

export function PhotoHero() {
  return (
    <section className="photo-hero">
      <a className="photo-frame" href="/poster.jpg" target="_blank" rel="noopener" aria-label="Open the event poster">
        <img src="/poster.jpg" alt={`${EVENT.org} ${EVENT.title} team outing poster`} width={1250} height={830} />
        <span className="photo-tag">📍 {EVENT.venue} · 13 Dec 2026</span>
      </a>
      <div className="thanks-card">
        <div className="org-mini">{EVENT.host} · {EVENT.hostLine}</div>
        <h1 className="wordmark thanks-word">{EVENT.title}</h1>
        <h2 className="thanks-title">Thank you, team DTO West! 💙</h2>
        <p className="thanks-text">
          More than colleagues — a stronger us. Thank you for every game played, every cheer shouted and every memory made at{" "}
          {EVENT.venue}. Different people, same purpose: <em>that's oneness</em>.
        </p>
        <blockquote className="thanks-motto">
          <p>Connect · Collaborate · Celebrate · Grow Together</p>
          <cite>Oneness takes us further</cite>
        </blockquote>
      </div>
    </section>
  );
}

function Num({ value, label }: { value: number; label: string }) {
  const v = useCountUp(value, 1400);
  return (
    <div className="stat">
      <b>{v}</b>
      <span>{label}</span>
    </div>
  );
}

export function Recap({ board, onScores }: { board: Board; onScores: () => void }) {
  const recap = useMemo(() => buildRecap(board), [board]);
  const { ranked, champions, numbers, facts } = recap;
  const played = (board.results ?? []).length;

  // Podium order: 2nd, 1st, 3rd (by sorted position), 4th below
  const podium = [ranked[1], ranked[0], ranked[2]].filter(Boolean);
  // Height follows the rank, so tied teams stand on equal blocks
  const heightFor = (rank: number) => ({ 1: 128, 2: 96, 3: 76 } as Record<number, number>)[rank] ?? 64;

  return (
    <>
      {numbers.length > 0 && (
        <section className="section">
          <div className="section-title"><h2>The day in numbers</h2></div>
          <div className="stats">
            {numbers.map((n) => <Num key={n.label} value={n.value} label={n.label} />)}
          </div>
        </section>
      )}

      {played > 0 && (
        <section className="section">
          <div className="section-title">
            <h2>Final standings</h2>
            <button className="btn btn-ghost btn-xs" onClick={onScores}>Full scores <Icon name="arrow" /></button>
          </div>
          <div className="card podium-card">
            {champions.length > 0 && (
              <div className="champ-line">
                <Icon name="crown" /> {champions.length === 1 ? "Champions" : "Joint champions"}:{" "}
                <b>{champions.map((c) => teamById(c).name).join(" & ")}</b>
              </div>
            )}
            <div className="podium">
              {podium.map((r, i) => {
                const t = teamById(r.team);
                return (
                  <div key={r.team} className="pod-col" style={{ animationDelay: `${[200, 0, 400][i]}ms` }}>
                    <div className="pod-top">
                      <span className="pod-medal">{r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : "🥉"}</span>
                      <b className="pod-name">{t.name}</b>
                      <span className="pod-pts">{r.pts} pts</span>
                    </div>
                    <div className={`pod-block ${t.id}`} style={{ height: heightFor(r.rank), background: t.gradient }}>
                      <span>{r.rank}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {ranked[3] && (
              <div className="pod-fourth">
                <span className="lb-rank">{ranked[3].rank}</span>
                <span className="dot" style={{ background: teamById(ranked[3].team).color, width: 12, height: 12 }} />
                <b>{teamById(ranked[3].team).name}</b>
                <span className="grow" />
                <b style={{ color: teamById(ranked[3].team).deep }}>{ranked[3].pts} pts</b>
              </div>
            )}
            <p className="pod-note">Every team played with heart. In the end, we all won together. 🙌</p>
          </div>
        </section>
      )}

      {facts.length > 0 && (
        <section className="section">
          <div className="section-title"><h2>Fun facts</h2><small>From the scoreboard</small></div>
          <div className="facts">
            {facts.map((f, i) => {
              const t = f.team ? teamById(f.team) : null;
              return (
                <div
                  key={f.title}
                  className="fact"
                  style={{ animationDelay: `${Math.min(i, 8) * 60}ms`, ...(t ? { borderLeftColor: t.color, background: `linear-gradient(90deg, ${t.soft}, var(--paper) 55%)` } : {}) }}
                >
                  <span className="fact-emoji" aria-hidden>{f.emoji}</span>
                  <div>
                    <b>{f.title}</b>
                    <p>{f.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

export function FeedbackCTA({ done, open, onGo }: { done: boolean; open: boolean; onGo: () => void }) {
  if (!open && !done) return null;
  return (
    <section className="section">
      <button className={`feedback-cta${done ? " done" : ""}`} onClick={onGo}>
        <span className="fc-emoji" aria-hidden>{done ? "💛" : "📝"}</span>
        <span className="fc-text">
          <b>{done ? "Thanks for your feedback!" : "How was your day? Tell us!"}</b>
          <small>{done ? "See the live joy meter & favourite games" : "🔒 100% anonymous · takes about 2 minutes"}</small>
        </span>
        <Icon name="arrow" />
      </button>
    </section>
  );
}
