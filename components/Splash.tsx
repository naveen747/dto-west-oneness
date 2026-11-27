"use client";
import { useEffect, useState } from "react";
import { EVENT } from "@/lib/content";
import { TEAMS } from "@/lib/teams";

/** Full-screen welcome screen with the Team Sambhrama logo and the four teams. */
export default function Splash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [minDone, setMinDone] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const a = setTimeout(() => setMinDone(true), 2600);
    const b = setTimeout(() => setLeaving(true), 9000); // never block longer than this
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  useEffect(() => {
    if (minDone && ready) setLeaving(true);
  }, [minDone, ready]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, 600);
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div className={`splash${leaving ? " leaving" : ""}`} onClick={() => setLeaving(true)} role="dialog" aria-label="Welcome">
      <div className="rays" aria-hidden />
      <div className="splash-inner">
        <img className="splash-logo" src="/logo.png" alt={`${EVENT.host} · ${EVENT.hostLine}`} width={150} height={150} />
        <h1 className="wordmark splash-word">{EVENT.title}</h1>
        <p className="splash-purpose">{EVENT.purpose}</p>
        <div className="splash-teams">
          {TEAMS.map((t, i) => (
            <span key={t.id} style={{ background: t.gradient, animationDelay: `${0.5 + i * 0.12}s`, color: t.id === "yellow" ? "#3d2a00" : "#fff" }}>
              {t.name}
            </span>
          ))}
        </div>
      </div>
      <div className="splash-foot">
        TAP TO ENTER
        <div className="splash-bar"><i /></div>
      </div>
    </div>
  );
}
