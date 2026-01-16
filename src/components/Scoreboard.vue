<template>
  <div class="scoreboard-container">
    <div class="system-bar">
      <div class="left-controls">
        <span class="system-label">比赛场次:</span>
        <el-select 
          v-model="selectedGameId" 
          placeholder="选择比赛" 
          size="small" 
          class="broadcast-select"
          :popper-append-to-body="false"
          effect="light"
          @change="$emit('switch-game', selectedGameId)"
        >
          <el-option
            v-for="game in games"
            :key="game.id"
            :label="game.title || (game.homeTeam.name + ' vs ' + game.awayTeam.name)"
            :value="game.id"
          />
        </el-select>
      </div>

    </div>

    <div class="scoreboard">
      <div class="team home-team">
        <div class="team-name" :style="{ color: 'var(--team-home-secondary)' }">{{ homeTeam.name }}</div>
        <div class="score">{{ homeScore }}</div>
      </div>
      
      <div class="match-info">
        <div class="quarter">第 {{ quarter }} 节</div>
        <div class="timer" :class="{ active: isLive }">{{ time }}</div>
        <div class="possession">
          当前球权: 
          <span :class="{ active: possession === 'home' }">主队</span>
          <span class="divider">|</span>
          <span :class="{ active: possession === 'away' }">客队</span>
        </div>
        <div class="controls">
          <el-button-group>
            <el-button type="primary" size="small" @click="$emit('toggle-match')">
              {{ (isLive && !isPaused) ? '暂停' : '开始' }}
            </el-button>
            <el-button type="info" size="small" @click="$emit('next-step')">下一步</el-button>
            <el-button type="danger" size="small" @click="$emit('reset-match')">重置</el-button>
          </el-button-group>
        </div>
      </div>

      <div class="team away-team">
        <div class="score">{{ awayScore }}</div>
        <div class="team-name" :style="{ color: 'var(--team-away-secondary)' }">{{ awayTeam.name }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Team, GameInfo } from '../types';

const props = defineProps<{
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  quarter: number;
  time: string;
  possession: string;
  isLive: boolean;
  isPaused: boolean;
  games: GameInfo[];
  currentGameId: string;
}>();

const emit = defineEmits(['toggle-match', 'reset-match', 'next-step', 'switch-game']);

const selectedGameId = ref(props.currentGameId);

watch(() => props.currentGameId, (newId) => {
  selectedGameId.value = newId;
});

</script>

<style scoped>
.scoreboard-container {
  display: flex;
  flex-direction: column;
  background: var(--panel-bg);
  border-bottom: 2px solid var(--border-color);
}

.system-bar {
  height: 32px;
  background: #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid #ddd;
}

.left-controls, .right-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.system-label {
  color: #666;
  font-size: 12px;
  font-weight: bold;
  margin-right: 8px;
}

.live-indicator {
  color: #444;
  font-size: 12px;
  font-weight: bold;
}

.live-indicator.active {
  color: #f00;
  text-shadow: 0 0 5px #f00;
}

.broadcast-select {
  width: 220px;
}

:deep(.broadcast-select .el-input__wrapper) {
  background-color: #fff !important;
  box-shadow: none !important;
  border: 1px solid #ccc !important;
  padding: 0 8px !important;
}

:deep(.broadcast-select .el-input__inner) {
  color: #333 !important;
  font-size: 12px;
  font-weight: bold;
  height: 24px !important;
}

:deep(.broadcast-select .el-select__caret) {
  color: #666;
}

:deep(.el-popper.is-light) {
  background: #fff !important;
  border: 1px solid #ddd !important;
}

.scoreboard {
  height: 80px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 40px;
  position: relative;
  background: #fff;
}

.team {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 300px;
}

.home-team {
  justify-content: flex-start;
}

.away-team {
  justify-content: flex-end;
}

.team-name {
  font-size: 24px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-color);
}

.score {
  font-family: 'Courier New', monospace;
  font-size: 48px;
  font-weight: bold;
  color: #333;
  background: #f5f5f5;
  padding: 0 15px;
  border: 1px solid #ddd;
}

.match-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #666;
}

.quarter {
  font-size: 14px;
  font-weight: bold;
  color: #888;
}

.timer {
  font-family: 'Courier New', monospace;
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.timer.active {
  color: #009900;
}

.possession {
  font-size: 12px;
  margin-top: 4px;
}

.possession span {
  color: #999;
  margin: 0 4px;
}

.possession span.active {
  color: #333;
  font-weight: bold;
}

.divider {
  color: #ccc !important;
}

.controls {
  margin-top: 8px;
}
</style>
