<template>
  <div class="stats-container">
    <div class="team-stats-wrapper">
      <div class="stats-header lakers-header">{{ homeTeamName }} 数据统计</div>
      <el-table 
        :data="homePlayers" 
        style="width: 100%" 
        size="small"
        :header-cell-style="{ background: '#f9f9f9', color: '#666', borderColor: '#ddd' }"
        :cell-style="{ background: '#ffffff', color: '#333', borderColor: '#ddd' }"
        border
      >

        <el-table-column prop="jerseyNumber" label="号码" width="50" />
        <el-table-column prop="playerName" label="球员" />
        <el-table-column prop="points" label="得分" width="60" sortable />
        <el-table-column prop="assists" label="助攻" width="60" sortable />
        <el-table-column prop="rebounds" label="篮板" width="60" sortable />
        <el-table-column prop="steals" label="抢断" width="60" />
        <el-table-column prop="blocks" label="盖帽" width="60" />
        <el-table-column prop="fouls" label="犯规" width="60" />
      </el-table>
    </div>

    <div class="team-stats-wrapper">
      <div class="stats-header wolves-header">{{ awayTeamName }} 数据统计</div>
      <el-table 
        :data="awayPlayers" 
        style="width: 100%" 
        size="small"
        :header-cell-style="{ background: '#f9f9f9', color: '#666', borderColor: '#ddd' }"
        :cell-style="{ background: '#ffffff', color: '#333', borderColor: '#ddd' }"
        border
      >
        <el-table-column prop="jerseyNumber" label="号码" width="50" />
        <el-table-column prop="playerName" label="球员" />
        <el-table-column prop="points" label="得分" width="60" sortable />
        <el-table-column prop="assists" label="助攻" width="60" sortable />
        <el-table-column prop="rebounds" label="篮板" width="60" sortable />
        <el-table-column prop="steals" label="抢断" width="60" />
        <el-table-column prop="blocks" label="盖帽" width="60" />
        <el-table-column prop="fouls" label="犯规" width="60" />
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue';
import { PlayerStats } from '../types';

defineProps({
  homePlayers: {
    type: Array as PropType<PlayerStats[]>,
    required: true
  },
  awayPlayers: {
    type: Array as PropType<PlayerStats[]>,
    required: true
  },
  homeTeamName: String,
  awayTeamName: String
});
</script>

<style scoped>
.stats-container {
  display: flex;
  height: 100%;
}

.team-stats-wrapper {
  flex: 1;
  overflow: auto;
  border-right: 1px solid var(--border-color);
}

.stats-header {
  padding: 5px 10px;
  font-weight: bold;
  font-size: 14px;
  background: #f0f0f0;
  color: #333;
  border-bottom: 1px solid #ddd;
}

.lakers-header {
  border-left: 5px solid var(--team-home-primary);
}

.wolves-header {
  border-left: 5px solid var(--team-away-primary);
}

:deep(.el-table) {
  --el-table-border-color: #ddd;
  --el-table-header-bg-color: #f9f9f9;
  --el-table-row-hover-bg-color: #f0f0f0;
  --el-table-header-text-color: #333;
  --el-table-text-color: #333;
  --el-table-bg-color: #fff;
  --el-table-tr-bg-color: #fff;
}
</style>
