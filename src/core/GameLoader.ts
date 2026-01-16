import { GameInfo, Team } from '../types';

export class GameLoader {
  private static gamesCache: GameInfo[] | null = null;

  static async loadAllGames(): Promise<GameInfo[]> {
    if (this.gamesCache) {
      return this.gamesCache;
    }

    try {
      const gameFiles = await this.getGameFiles();

      const games: GameInfo[] = [];
      for (const fileName of gameFiles) {
        try {
          const gameData = await this.loadGameFile(fileName);
          games.push(gameData);
        } catch (error) {
          console.error(`Failed to load game file ${fileName}:`, error);
        }
      }

      games.sort((a, b) => {
        if (!a.date || !b.date) return 0;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });

      this.gamesCache = games;
      return games;
    } catch (error) {
      console.error('Failed to load games:', error);
      return [];
    }
  }

  private static async getGameFiles(): Promise<string[]> {
    try {
      const response = await fetch('/games/index.json');
      if (response.ok) {
        const index = await response.json();
        return index.games || [];
      }
    } catch (error) {
      console.warn('Failed to load games index, using fallback list:', error);
    }

    return [
      'game-001.json',
      'game-002.json',
      'game-003.json'
    ];
  }

  private static async loadGameFile(fileName: string): Promise<GameInfo> {
    const response = await fetch(`/games/${fileName}`);
    if (!response.ok) {
      throw new Error(`Failed to load ${fileName}: ${response.statusText}`);
    }

    const data = await response.json();

    return this.validateAndTransformGameData(data);
  }

  private static validateAndTransformGameData(data: any): GameInfo {
    if (!data.id || !data.homeTeam || !data.awayTeam || !data.eventsFile) {
      throw new Error('Invalid game data: missing required fields');
    }

    const gameInfo: GameInfo = {
      id: data.id,
      title: data.title || `${data.homeTeam.name} vs ${data.awayTeam.name}`,
      homeTeam: this.transformTeamData(data.homeTeam),
      awayTeam: this.transformTeamData(data.awayTeam),
      date: data.date,
      venue: data.venue,
      status: this.validateStatus(data.status),
      eventsFile: data.eventsFile
    };

    return gameInfo;
  }

  private static transformTeamData(teamData: any): Team {
    const players = teamData.players ? teamData.players.map((p: any) => ({
      id: p.id,
      name: p.name,
      jerseyNumber: p.jerseyNumber || 0,
      position: p.position || 'N/A'
    })) : [];

    return {
      id: teamData.id,
      name: teamData.name,
      abbreviation: teamData.abbreviation || teamData.name,
      logo: teamData.logo || '',
      players: players,
      score: 0,
      stats: {
        twoPoints: 0,
        threePoints: 0,
        freeThrows: 0,
        rebounds: 0,
        assists: 0,
        steals: 0
      }
    };
  }

  private static validateStatus(status: string): 'live' | 'upcoming' | 'finished' {
    const validStatuses = ['live', 'upcoming', 'finished'];
    if (validStatuses.includes(status)) {
      return status as 'live' | 'upcoming' | 'finished';
    }
    return 'finished';
  }

  static getEventsFilePath(gameInfo: GameInfo): string {
    return `/events/${gameInfo.eventsFile}`;
  }
}
