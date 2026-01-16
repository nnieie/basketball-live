<template>
  <div class="app-container">
    <Scoreboard 
      :home-team="gameState.homeTeam"
      :away-team="gameState.awayTeam"
      :home-score="gameState.homeScore"
      :away-score="gameState.awayScore"
      :quarter="gameState.quarter"
      :time="gameState.time"
      :possession="gameState.possession"
      :is-live="gameState.isLive"
      :is-paused="gameState.isPaused"
      :games="allGames"
      :current-game-id="gameState.gameId"
      @toggle-match="toggleMatch"
      @reset-match="resetMatch"
      @next-step="nextStep"
      @switch-game="switchGame"
    />
    
    <div class="main-content">
      <div class="court-panel">
        <BasketballCourt 
          :event="currentEvent" 
          :home-team-name="gameState.homeTeam.name"
          :away-team-name="gameState.awayTeam.name"
          :possession="gameState.possession"
        />
      </div>
      <div class="log-panel">
        <EventLog :events="gameState.events" />
      </div>
    </div>

    <div class="stats-panel">
      <PlayerStats 
        :home-players="homePlayerStats" 
        :away-players="awayPlayerStats"
        :home-team-name="gameState.homeTeam.name"
        :away-team-name="gameState.awayTeam.name"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import Scoreboard from './components/Scoreboard.vue';
import BasketballCourt from './components/BasketballCourt.vue';
import EventLog from './components/EventLog.vue';
import PlayerStats from './components/PlayerStats.vue';
import { GameManager } from './core/GameManager';
import { GameLoader } from './core/GameLoader';
import { EventParser } from './core/EventParser';
import { GameEvent, GameState } from './types';

const gameManager = ref<GameManager | null>(null);
const gameState = ref<GameState>({
  gameId: '',
  homeTeam: { id: '', name: '', players: [] },
  awayTeam: { id: '', name: '', players: [] },
  homeScore: 0,
  awayScore: 0,
  quarter: 1,
  time: '12:00',
  possession: 'home',
  homeTeamStats: {} as any,
  awayTeamStats: {} as any,
  homePlayerStats: new Map(),
  awayPlayerStats: new Map(),
  events: [],
  isLive: false,
  isPaused: true
});
const currentEvent = ref<GameEvent | null>(null);
const playbackSpeed = 1000;
const allGames = ref<any[]>([]);
let timer: any = null;

const homePlayerStats = computed(() => gameManager.value ? gameManager.value.getPlayerStats('home') : []);
const awayPlayerStats = computed(() => gameManager.value ? gameManager.value.getPlayerStats('away') : []);

onMounted(async () => {
  try {
    const games = await GameLoader.loadAllGames();
    allGames.value = games;
    
    if (games.length === 0) {
      console.error("No games found");
      return;
    }
    
    await loadGame(games[0].id);
  } catch (err) {
    console.error("Failed to load games", err);
  }
});

async function loadGame(gameId: string) {
  const gameInfo = allGames.value.find(g => g.id === gameId);
  if (!gameInfo) return;

  if (timer) clearInterval(timer);
  currentEvent.value = null;

  const manager = new GameManager(gameInfo.homeTeam, gameInfo.awayTeam, gameInfo.id);
  manager.reset();
  gameManager.value = manager;
  updateState();

  try {
    const eventsPath = GameLoader.getEventsFilePath(gameInfo);
    const events = await EventParser.loadFromFile(
      eventsPath,
      gameInfo.homeTeam.id,
      gameInfo.awayTeam.id,
      gameInfo.homeTeam.name,
      gameInfo.awayTeam.name
    );
    manager.loadEvents(events);
    updateState();
  } catch (err) {
    console.error("Failed to load game events", err);
  }
}

function switchGame(gameId: string) {
  loadGame(gameId);
}

function updateState() {
  if (gameManager.value) {
    gameState.value = gameManager.value.getGameState();
  }
}

function toggleMatch() {
  if (!gameManager.value) return;
  if (gameState.value.isLive && !gameState.value.isPaused) {
    gameManager.value.pause();
    clearInterval(timer);
  } else {
    gameManager.value.start();
    gameManager.value.resume();
    timer = setInterval(() => {
      if (gameManager.value) {
        const event = gameManager.value.processNextEvent();
        if (event) {
          currentEvent.value = event;
          updateState();
        } else {
          clearInterval(timer);
        }
      }
    }, playbackSpeed);
  }
  updateState();
}

function nextStep() {
  if (gameManager.value) {
     const event = gameManager.value.processNextEvent();
     if (event) {
       currentEvent.value = event;
       updateState();
     }
  }
}

function resetMatch() {
  if (gameManager.value) {
    clearInterval(timer);
    gameManager.value.reset();
    currentEvent.value = null;
    updateState();
  }
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg-color);
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
}

.court-panel {
  flex: 2;
  background: var(--panel-bg);
  display: flex;
  justify-content: center;
  align-items: center;
  border-right: 1px solid var(--border-color);
}

.log-panel {
  flex: 1;
  background: var(--panel-bg);
  overflow: hidden;
}

.stats-panel {
  height: 250px;
  background: var(--panel-bg);
  overflow: hidden;
}
</style>
