// The Oneness Cup 2026 game list from the event flyer. Used to seed the local demo
// database; supabase/schema.sql inserts the same list for production.
// Game #10 was not on the flyer — add it from Admin → Games.

export interface GameSeed {
  name: string;
  description: string;
  players: string;
  duration: string;
  win_points: number;
  runner_points: number;
}

export const SEED_GAMES: GameSeed[] = [
  { name: "🎈 Balloon Relay Race (Men)", description: "Team members carry a balloon from one point to another without using their hands — teamwork, coordination and communication.", players: "2 men per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🎈 Balloon Relay Race (Women)", description: "Team members carry a balloon from one point to another without using their hands — teamwork, coordination and communication.", players: "2 women per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🔵 Ring of Unity", description: "Hold hands in a circle and pass a giant ring through the whole group without letting go.", players: "8 members per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🪙 Coin Transfer Challenge (Women)", description: "Transfer coins from one plate to another within the time limit. Focus and precision win this one.", players: "1 woman per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🥤 Cup Fort Challenge (Men)", description: "Build the tallest, most stable fort out of paper cups before time runs out.", players: "1 man per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🍔 Bun Bite Challenge (Men)", description: "Eat a hanging bun without using your hands. Fastest finisher wins.", players: "1 man per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🍔 Bun Bite Challenge (Women)", description: "Eat a hanging bun without using your hands. Fastest finisher wins.", players: "1 woman per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "🎈 Pop the Balloon", description: "Race to burst the balloons as quickly as possible. The fastest team takes it.", players: "5 members per team", duration: "5 min", win_points: 25, runner_points: 15 },
  { name: "💧 Fill the Bottle, Win the Prize", description: "Work together to carry water and fill a bottle up to the marked level before the timer ends.", players: "4 members per team", duration: "10 min", win_points: 25, runner_points: 15 },
  { name: "🏏 Box Cricket (Men)", description: "Fast-paced box cricket for men — batting, bowling and fielding in a compact arena.", players: "Team based", duration: "30 min", win_points: 100, runner_points: 60 },
  { name: "🏏 Box Cricket (Women)", description: "Fast-paced box cricket for women — teamwork, strategy and sportsmanship.", players: "Team based", duration: "30 min", win_points: 100, runner_points: 60 },
];
