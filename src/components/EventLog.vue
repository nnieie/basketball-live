<template>
  <div class="event-log-container">
    <div class="log-header">比赛实况</div>
    <div class="log-list" ref="logList">
      <div v-for="(event, index) in reversedEvents" :key="index" class="log-item">
        <span class="time">{{ event.time }}</span>
        <span class="type">[{{ formatType(event.type) }}]</span>
        <span class="desc">{{ event.description }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { GameEvent } from '../types';

const props = defineProps<{
  events: GameEvent[];
}>();

const reversedEvents = computed(() => {
  return [...props.events].reverse();
});

const formatType = (type: string) => {
  const map: Record<string, string> = {
    'TWO_POINT_MADE': '2分命中',
    'THREE_POINT_MADE': '3分命中',
    'TWO_POINT_MISS': '投篮不中',
    'THREE_POINT_MISS': '投篮不中',
    'FREE_THROW_MADE': '罚球命中',
    'FREE_THROW_MISS': '罚球不中',
    'REBOUND': '篮板',
    'ASSIST': '助攻',
    'STEAL': '抢断',
    'BLOCK': '盖帽',
    'FOUL': '犯规',
    'TURNOVER': '失误',
    'TIMEOUT': '暂停',
    'SUBSTITUTION': '换人',
    'QUARTER_START': '本节开始',
    'QUARTER_END': '本节结束',
    'GAME_START': '比赛开始',
    'GAME_END': '比赛结束',
    'POSSESSION_CHANGE': '交换球权'
  };
  return map[type] || type.replace(/_/g, ' ');
};
</script>

<style scoped>
.event-log-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--panel-bg);
  border-left: 1px solid var(--border-color);
}

.log-header {
  padding: 10px;
  background: #f0f0f0;
  color: #666;
  font-weight: bold;
  font-size: 12px;
  border-bottom: 1px solid #ddd;
}

.log-list {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

.log-item {
  display: flex;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
  color: var(--text-color);
  gap: 10px;
}

.log-item:hover {
  background: #f9f9f9;
}

.time {
  color: #999;
  font-family: 'Courier New', monospace;
  width: 50px;
}

.type {
  color: #666;
  font-size: 11px;
  text-transform: uppercase;
  width: 80px;
}

.desc {
  color: #333;
  flex: 1;
}
</style>
