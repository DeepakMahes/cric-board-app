export interface Player {
  id: string;
  name: string;
  role?: 'batsman' | 'bowler' | 'allrounder';
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
}

export interface BatsmanScore {
  playerId: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  outType?: string;
}

export interface BowlerScore {
  playerId: string;
  overs: number;
  runs: number;
  wickets: number;
  maidens: number;
}

export interface Innings {
  teamId: string;
  totalRuns: number;
  wickets: number;
  overs: number;
  batsmen: BatsmanScore[];
  bowlers: BowlerScore[];
  extras: {
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
  };
  isComplete: boolean;
}

export interface Match {
  id: string;
  teamA: Team;
  teamB: Team;
  totalOvers: number;
  battingFirst: 'teamA' | 'teamB';
  tossWinner: 'teamA' | 'teamB';
  tossDecision: 'bat' | 'bowl';
  openingBatsmen: [string, string];
  openingBowler: string;
  firstInnings: Innings;
  secondInnings: Innings;
  rules: string[];
  result?: {
    winner: 'teamA' | 'teamB' | 'draw';
    margin: string;
  };
}

export interface MatchRules {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export type MatchState = 'setup' | 'scoring' | 'completed';