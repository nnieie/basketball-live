import { EventType, GameEvent } from '../types';

export class EventParser {
  static parseEventStream(
    text: string,
    homeTeamId: string,
    awayTeamId: string,
    homeTeamName?: string,
    awayTeamName?: string
  ): GameEvent[] {
    const events: GameEvent[] = [];
    const lines = text.split('\n').filter(line => line.trim());

    lines.forEach((line, index) => {
      const event = this.parseLine(line, index, homeTeamId, awayTeamId, homeTeamName, awayTeamName);
      if (event) {
        events.push(event);
      }
    });

    return events;
  }

  private static parseLine(
    line: string,
    index: number,
    homeTeamId: string,
    awayTeamId: string,
    homeTeamName?: string,
    awayTeamName?: string
  ): GameEvent | null {
    const timeMatch = line.match(/\[Q(\d+)\s+(\d{1,2}:\d{2})\]\s+(.*)/);
    if (!timeMatch) return null;

    const quarter = parseInt(timeMatch[1]);
    const time = timeMatch[2];
    const content = timeMatch[3].trim();

    let teamId = homeTeamId;
    if (awayTeamName && content.includes(awayTeamName)) {
      teamId = awayTeamId;
    } else if (content.includes('客队') || content.includes('Warriors')) {
      teamId = awayTeamId;
    }

    const event: GameEvent = {
      id: `event-${index}`,
      type: EventType.POSSESSION_CHANGE,
      timestamp: Date.now() + index * 1000,
      quarter,
      time,
      teamId,
      description: content,
    };

    if (content.includes('比赛开始') || content.includes('game start')) {
      event.type = EventType.GAME_START;
    } else if (content.includes('比赛结束') || content.includes('game end')) {
      event.type = EventType.GAME_END;
    } else if (content.includes('节开始') || content.includes('quarter start')) {
      event.type = EventType.QUARTER_START;
    } else if (content.includes('节结束') || content.includes('quarter end')) {
      event.type = EventType.QUARTER_END;
    } else if (content.includes('2分投篮命中') || content.includes('2-point made')) {
      event.type = EventType.TWO_POINT_MADE;
      event.points = 2;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('2分投篮不中') || content.includes('2-point miss')) {
      event.type = EventType.TWO_POINT_MISS;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('3分投篮命中') || content.includes('3-point made')) {
      event.type = EventType.THREE_POINT_MADE;
      event.points = 3;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('3分投篮不中') || content.includes('3-point miss')) {
      event.type = EventType.THREE_POINT_MISS;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('罚球命中') || content.includes('free throw made')) {
      event.type = EventType.FREE_THROW_MADE;
      event.points = 1;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('罚球不中') || content.includes('free throw miss')) {
      event.type = EventType.FREE_THROW_MISS;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('篮板') || content.includes('rebound')) {
      event.type = EventType.REBOUND;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('助攻') || content.includes('assist')) {
      event.type = EventType.ASSIST;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('抢断') || content.includes('steal')) {
      event.type = EventType.STEAL;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('盖帽') || content.includes('block')) {
      event.type = EventType.BLOCK;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('犯规') || content.includes('foul')) {
      event.type = EventType.FOUL;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('失误') || content.includes('turnover')) {
      event.type = EventType.TURNOVER;
      this.extractPlayerInfo(content, event);
    } else if (content.includes('暂停') || content.includes('timeout')) {
      event.type = EventType.TIMEOUT;
    } else if (content.includes('换人') || content.includes('substitution')) {
      event.type = EventType.SUBSTITUTION;
    }

    return event;
  }

  private static extractPlayerInfo(content: string, event: GameEvent): void {
    const playerMatch = content.match(/队\s+([^\s]+)\s+/);
    if (playerMatch) {
      event.playerName = playerMatch[1];
      event.playerId = `player-${playerMatch[1]}`;
    }

    const assistMatch = content.match(/助攻[:：]\s*([^\s)]+)/);
    if (assistMatch) {
      event.assistPlayerName = assistMatch[1];
      event.assistPlayerId = `player-${assistMatch[1]}`;
    }
  }

  static async loadFromFile(
    filePath: string,
    homeTeamId: string,
    awayTeamId: string,
    homeTeamName?: string,
    awayTeamName?: string
  ): Promise<GameEvent[]> {
    try {
      const response = await fetch(filePath);
      const text = await response.text();
      return this.parseEventStream(text, homeTeamId, awayTeamId, homeTeamName, awayTeamName);
    } catch (error) {
      console.error('Failed to load event file:', error);
      return [];
    }
  }
}
