import { EventType, GameEvent, GameState, TeamStats, PlayerStats, Team } from '../types';

export class GameManager {
  private gameState: GameState;
  private eventQueue: GameEvent[] = [];
  private currentEventIndex = 0;

  constructor(homeTeam: Team, awayTeam: Team, gameId: string) {
    this.gameState = {
      gameId,
      homeTeam,
      awayTeam,
      homeScore: 0,
      awayScore: 0,
      quarter: 1,
      time: '12:00',
      possession: 'home',
      homeTeamStats: this.initTeamStats(),
      awayTeamStats: this.initTeamStats(),
      homePlayerStats: new Map(),
      awayPlayerStats: new Map(),
      events: [],
      isLive: false,
      isPaused: true,
    };

    this.initPlayerStats();
  }

  private initTeamStats(): TeamStats {
    return {
      score: 0,
      twoPointers: 0,
      threePointers: 0,
      freeThrows: 0,
      rebounds: 0,
      assists: 0,
      steals: 0,
      blocks: 0,
      fouls: 0,
      turnovers: 0,
    };
  }

  private initPlayerStats(): void {
    if (this.gameState.homeTeam.players) {
      this.gameState.homeTeam.players.forEach((player) => {
        this.gameState.homePlayerStats.set(player.id, {
          playerId: player.id,
          playerName: player.name,
          jerseyNumber: player.jerseyNumber,
          points: 0,
          twoPointers: 0,
          threePointers: 0,
          freeThrows: 0,
          rebounds: 0,
          assists: 0,
          steals: 0,
          blocks: 0,
          fouls: 0,
          turnovers: 0,
        });
      });
    }

    if (this.gameState.awayTeam.players) {
      this.gameState.awayTeam.players.forEach((player) => {
        this.gameState.awayPlayerStats.set(player.id, {
          playerId: player.id,
          playerName: player.name,
          jerseyNumber: player.jerseyNumber,
          points: 0,
          twoPointers: 0,
          threePointers: 0,
          freeThrows: 0,
          rebounds: 0,
          assists: 0,
          steals: 0,
          blocks: 0,
          fouls: 0,
          turnovers: 0,
        });
      });
    }
  }

  private getOrCreatePlayerStats(
    playerId: string,
    playerName: string,
    playerStatsMap: Map<string, PlayerStats>,
    teamPlayers?: any[]
  ): PlayerStats {
    let playerStats = playerStatsMap.get(playerId);

    if (!playerStats) {
      let jerseyNumber = 0;
      if (teamPlayers) {
        const player = teamPlayers.find(p => p.id === playerId || p.name === playerName);
        if (player) {
          jerseyNumber = player.jerseyNumber;
        }
      }

      playerStats = {
        playerId,
        playerName,
        jerseyNumber,
        points: 0,
        twoPointers: 0,
        threePointers: 0,
        freeThrows: 0,
        rebounds: 0,
        assists: 0,
        steals: 0,
        blocks: 0,
        fouls: 0,
        turnovers: 0,
      };
      playerStatsMap.set(playerId, playerStats);
    }

    return playerStats;
  }

  loadEvents(events: GameEvent[]): void {
    this.eventQueue = events;
    this.currentEventIndex = 0;
  }

  processNextEvent(): GameEvent | null {
    if (this.currentEventIndex >= this.eventQueue.length) {
      return null;
    }

    const event = this.eventQueue[this.currentEventIndex];
    this.processEvent(event);
    this.currentEventIndex++;
    return event;
  }

  private processEvent(event: GameEvent): void {
    this.gameState.events.push(event);
    this.gameState.time = event.time;
    this.gameState.quarter = event.quarter;

    const isHomeTeam = event.teamId === this.gameState.homeTeam.id;
    const teamStats = isHomeTeam ? this.gameState.homeTeamStats : this.gameState.awayTeamStats;
    const playerStatsMap = isHomeTeam ? this.gameState.homePlayerStats : this.gameState.awayPlayerStats;
    const teamPlayers = isHomeTeam ? this.gameState.homeTeam.players : this.gameState.awayTeam.players;

    let playerStats: PlayerStats | undefined;
    if (event.playerId && event.playerName) {
      playerStats = this.getOrCreatePlayerStats(event.playerId, event.playerName, playerStatsMap, teamPlayers);
    }

    switch (event.type) {
      case EventType.TWO_POINT_MADE:
        this.handleScore(event, 2, isHomeTeam, teamStats, playerStatsMap, teamPlayers);
        teamStats.twoPointers++;
        if (playerStats) {
          playerStats.twoPointers++;
        }
        break;

      case EventType.THREE_POINT_MADE:
        this.handleScore(event, 3, isHomeTeam, teamStats, playerStatsMap, teamPlayers);
        teamStats.threePointers++;
        if (playerStats) {
          playerStats.threePointers++;
        }
        break;

      case EventType.FREE_THROW_MADE:
        this.handleScore(event, 1, isHomeTeam, teamStats, playerStatsMap, teamPlayers);
        teamStats.freeThrows++;
        if (playerStats) {
          playerStats.freeThrows++;
        }
        break;

      case EventType.REBOUND:
        teamStats.rebounds++;
        if (playerStats) {
          playerStats.rebounds++;
        }
        break;

      case EventType.ASSIST:
        teamStats.assists++;
        if (playerStats) {
          playerStats.assists++;
        }
        break;

      case EventType.STEAL:
        teamStats.steals++;
        if (playerStats) {
          playerStats.steals++;
        }
        break;

      case EventType.BLOCK:
        teamStats.blocks++;
        if (playerStats) {
          playerStats.blocks++;
        }
        break;

      case EventType.FOUL:
        teamStats.fouls++;
        if (playerStats) {
          playerStats.fouls++;
        }
        break;

      case EventType.TURNOVER:
        teamStats.turnovers++;
        if (playerStats) {
          playerStats.turnovers++;
        }
        break;

      case EventType.POSSESSION_CHANGE:
        this.gameState.possession = isHomeTeam ? 'away' : 'home';
        break;

      case EventType.GAME_START:
        this.gameState.isLive = true;
        this.gameState.isPaused = false;
        break;

      case EventType.GAME_END:
        this.gameState.isLive = false;
        this.gameState.isPaused = true;
        break;
    }
  }

  private handleScore(
    event: GameEvent,
    points: number,
    isHomeTeam: boolean,
    teamStats: TeamStats,
    playerStatsMap: Map<string, PlayerStats>,
    teamPlayers?: any[]
  ): void {
    if (isHomeTeam) {
      this.gameState.homeScore += points;
    } else {
      this.gameState.awayScore += points;
    }

    teamStats.score += points;

    if (event.playerId && event.playerName) {
      const playerStats = this.getOrCreatePlayerStats(event.playerId, event.playerName, playerStatsMap, teamPlayers);
      playerStats.points += points;
    }

    if (event.assistPlayerId && event.assistPlayerName) {
      const assistPlayerStats = this.getOrCreatePlayerStats(event.assistPlayerId, event.assistPlayerName, playerStatsMap, teamPlayers);
      assistPlayerStats.assists++;
      teamStats.assists++;
    }
  }

  start(): void {
    this.gameState.isLive = true;
    this.gameState.isPaused = false;
  }

  pause(): void {
    this.gameState.isPaused = true;
  }

  resume(): void {
    this.gameState.isPaused = false;
  }

  reset(): void {
    this.gameState.homeScore = 0;
    this.gameState.awayScore = 0;
    this.gameState.quarter = 1;
    this.gameState.time = '12:00';
    this.gameState.possession = 'home';
    this.gameState.homeTeamStats = this.initTeamStats();
    this.gameState.awayTeamStats = this.initTeamStats();
    this.gameState.events = [];
    this.gameState.isLive = false;
    this.gameState.isPaused = true;
    this.currentEventIndex = 0;
    this.initPlayerStats();
  }

  getGameState(): GameState {
    return { ...this.gameState };
  }

  getPlayerStats(teamType: 'home' | 'away'): PlayerStats[] {
    const statsMap = teamType === 'home' ? this.gameState.homePlayerStats : this.gameState.awayPlayerStats;
    return Array.from(statsMap.values());
  }
}
