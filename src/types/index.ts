// 球员统计数据接口
export interface PlayerStats {
  playerId: string;
  playerName: string;
  jerseyNumber: number;
  points: number;
  twoPointers: number;
  threePointers: number;
  freeThrows: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  fouls: number;
  turnovers: number;
}

// 球员接口
export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: string;
}

// 球队统计数据接口
export interface TeamStats {
  score: number;
  twoPointers: number;
  threePointers: number;
  freeThrows: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  fouls: number;
  turnovers: number;
}

// 球队接口
export interface Team {
  id: string;
  name: string;
  abbreviation?: string;
  logo: string;
  players?: Player[];
  score?: number;
  stats?: {
    twoPoints?: number;
    threePoints?: number;
    freeThrows?: number;
    rebounds?: number;
    assists?: number;
    steals?: number;
  };
}

// 比赛事件类型
export enum EventType {
  GAME_START = 'GAME_START',
  QUARTER_START = 'QUARTER_START',
  QUARTER_END = 'QUARTER_END',
  GAME_END = 'GAME_END',
  TWO_POINT_MADE = 'TWO_POINT_MADE',
  TWO_POINT_MISS = 'TWO_POINT_MISS',
  THREE_POINT_MADE = 'THREE_POINT_MADE',
  THREE_POINT_MISS = 'THREE_POINT_MISS',
  FREE_THROW_MADE = 'FREE_THROW_MADE',
  FREE_THROW_MISS = 'FREE_THROW_MISS',
  REBOUND = 'REBOUND',
  ASSIST = 'ASSIST',
  STEAL = 'STEAL',
  BLOCK = 'BLOCK',
  FOUL = 'FOUL',
  TURNOVER = 'TURNOVER',
  SUBSTITUTION = 'SUBSTITUTION',
  TIMEOUT = 'TIMEOUT',
  POSSESSION_CHANGE = 'POSSESSION_CHANGE'
}

// 比赛事件接口
export interface GameEvent {
  id: string;
  type: EventType;
  timestamp: number;
  quarter: number;
  time: string;
  teamId: string;
  playerId?: string;
  playerName?: string;
  description: string;
  points?: number;
  assistPlayerId?: string;
  assistPlayerName?: string;
}

// 比赛状态接口
export interface GameState {
  gameId: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  quarter: number;
  time: string;
  possession: string;
  homeTeamStats: TeamStats;
  awayTeamStats: TeamStats;
  homePlayerStats: Map<string, PlayerStats>;
  awayPlayerStats: Map<string, PlayerStats>;
  events: GameEvent[];
  isLive: boolean;
  isPaused: boolean;
}

// 比赛信息接口
export interface GameInfo {
  id: string;
  title?: string;
  homeTeam: Team;
  awayTeam: Team;
  date?: string;
  venue?: string;
  status?: 'upcoming' | 'live' | 'finished';
  eventsFile?: string;
}
