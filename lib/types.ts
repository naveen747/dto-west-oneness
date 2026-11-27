import type { TeamId } from "./teams";

export type TeamTotals = Record<TeamId, number>;

export interface ResultItem {
  gameId: number;
  name: string;
  at: string;
  winners: TeamId[];
  runners: TeamId[];
  winPts: number; // points each winner got
  runPts: number; // points each runner-up got
}

export interface TimelinePoint {
  label: string;
  name: string;
  totals: TeamTotals;
}

export interface PublicMember {
  name: string;
  category: string | null;
}

export interface PublicGame {
  id: number;
  name: string;
  description: string;
  players: string;
  duration: string;
  win: number;
  runner: number;
  played: boolean;
}

export interface Board {
  serverNow: string;
  start: string;
  open: boolean;
  ended: boolean;
  feedbackOpen: boolean;
  announcement: string;
  cheers: TeamTotals;
  games: PublicGame[]; // the schedule is public from day one
  totals?: TeamTotals;
  wins?: TeamTotals;
  results?: ResultItem[]; // newest first
  timeline?: TimelinePoint[]; // oldest first, starts with a zero point
  members?: Record<TeamId, PublicMember[]>;
}
