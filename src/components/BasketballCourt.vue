<template>
  <div class="court-container">
    <div class="court">
      <div class="center-circle"></div>
      <div class="center-line"></div>
      
      <div class="basket-area home-area">
        <div class="key"></div>
        <div class="three-point"></div>
        <div class="hoop"></div>
      </div>

      <div class="basket-area away-area">
        <div class="key"></div>
        <div class="three-point"></div>
        <div class="hoop"></div>
      </div>

      <div class="possession-indicator" :class="possession">
        <div class="arrow"></div>
      </div>

      <div v-for="player in players" :key="player.id" 
           class="player" 
           :class="player.team"
           :style="{ left: player.x + '%', top: player.y + '%' }">
        <div class="jersey-number">{{ player.jerseyNumber }}</div>
      </div>

      <div v-if="showBall" class="ball" :style="{ left: ballPosition.x + '%', top: ballPosition.y + '%' }">
        <div class="ball-graphic"></div>
      </div>
      
      <div v-if="eventIndicator" class="event-indicator">
        {{ eventIndicator }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { GameEvent, EventType } from '../types';

const props = defineProps<{
  event: GameEvent | null;
  homeTeamName: string;
  awayTeamName: string;
  possession: string;
}>();

const ballPosition = ref({ x: 50, y: 50 });
const showBall = ref(true);
const eventIndicator = ref('');

const players = ref([
  { id: 'h1', x: 20, y: 30, team: 'home', jerseyNumber: 23 },
  { id: 'h2', x: 15, y: 50, team: 'home', jerseyNumber: 3 },
  { id: 'h3', x: 20, y: 70, team: 'home', jerseyNumber: 1 },
  { id: 'h4', x: 30, y: 40, team: 'home', jerseyNumber: 15 },
  { id: 'h5', x: 30, y: 60, team: 'home', jerseyNumber: 28 },
  { id: 'a1', x: 80, y: 30, team: 'away', jerseyNumber: 30 },
  { id: 'a2', x: 85, y: 50, team: 'away', jerseyNumber: 11 },
  { id: 'a3', x: 80, y: 70, team: 'away', jerseyNumber: 23 },
  { id: 'a4', x: 70, y: 40, team: 'away', jerseyNumber: 22 },
  { id: 'a5', x: 70, y: 60, team: 'away', jerseyNumber: 5 },
]);

watch(() => props.event, (newEvent) => {
  if (!newEvent) return;
  
  const isHomeEvent = newEvent.description.includes(props.homeTeamName) || newEvent.description.includes(props.homeTeamName.replace('队', ''));

  let newX = ballPosition.value.x;
  let indicator = '';

  switch (newEvent.type) {
    case EventType.TWO_POINT_MADE:
    case EventType.THREE_POINT_MADE:
      newX = isHomeEvent ? 10 : 90;
      indicator = newEvent.type === EventType.THREE_POINT_MADE ? '3分命中' : '2分命中';
      break;
    case EventType.TWO_POINT_MISS:
    case EventType.THREE_POINT_MISS:
      newX = isHomeEvent ? 15 : 85;
      indicator = '投篮不中';
      break;
    case EventType.FREE_THROW_MADE:
      newX = isHomeEvent ? 25 : 75;
      indicator = '罚球命中';
      break;
    case EventType.REBOUND:
      newX = isHomeEvent ? 15 : 85; 
      indicator = '篮板球';
      break;
    case EventType.TURNOVER:
      newX = 50;
      indicator = '失误';
      break;
    case EventType.FOUL:
      indicator = '犯规';
      break;
    default:
      newX = props.possession === 'home' ? 30 : 70;
  }
  
  ballPosition.value = { x: newX, y: 50 };
  eventIndicator.value = indicator;
  
  if (indicator) {
    setTimeout(() => {
        if (eventIndicator.value === indicator) eventIndicator.value = '';
    }, 2000);
  }
});
</script>

<style scoped>
.court-container {
  width: 100%;
  height: 100%;
  padding: 20px;
  background: var(--panel-bg);
  display: flex;
  justify-content: center;
  align-items: center;
}

.court {
  width: 800px;
  height: 420px;
  border: 4px solid #333;
  position: relative;
  background: #fdfdfd;
  background-image: 
    linear-gradient(#eee 1px, transparent 1px),
    linear-gradient(90deg, #eee 1px, transparent 1px);
  background-size: 40px 40px;
}

.center-circle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 80px;
  height: 80px;
  border: 2px solid #333;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.center-line {
  position: absolute;
  top: 0;
  left: 50%;
  width: 2px;
  height: 100%;
  background: #333;
  transform: translateX(-50%);
}

.basket-area {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 150px;
  height: 200px;
}

.home-area { left: 0; }
.away-area { right: 0; }

.key {
  width: 100%;
  height: 120px;
  border: 2px solid #333;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.home-area .key { border-left: none; }
.away-area .key { border-right: none; }

.hoop {
  width: 15px;
  height: 15px;
  border: 2px solid #fa0;
  border-radius: 50%;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.home-area .hoop { left: 10px; }
.away-area .hoop { right: 10px; }

.player {
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 10px;
  font-weight: bold;
  transform: translate(-50%, -50%);
  transition: all 0.5s ease;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
}

.player.home {
  background: var(--team-home-primary);
  color: var(--team-home-secondary);
  border: 1px solid var(--team-home-secondary);
}

.player.away {
  background: var(--team-away-primary);
  color: #fff;
  border: 1px solid #fff;
}

.ball {
  position: absolute;
  transition: all 0.5s ease-out;
  transform: translate(-50%, -50%);
  z-index: 10;
}

.ball-graphic {
  width: 16px;
  height: 16px;
  background: #fa0;
  border-radius: 50%;
  border: 1px solid #333;
}

.event-indicator {
  position: absolute;
  top: 10%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255,255,255,0.9);
  color: #000;
  padding: 5px 15px;
  font-size: 18px;
  border: 1px solid #ccc;
  text-transform: uppercase;
  font-weight: bold;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.possession-indicator {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
}
</style>
