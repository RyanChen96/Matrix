<template>
  <div class="app-container">
    <header class="app-header">
      <h1>矩阵 Matrix</h1>
      <p>下一代桌面设计工具</p>
      <span class="element-count">{{ elementCount }} 个元素</span>
    </header>
    <main class="app-main">
      <Canvas
        :document="document"
        @element-change="handleElementChange"
        @selection-change="handleSelectionChange"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import Canvas from '../ui/components/Canvas/index.vue'
import { useCanvas } from '@/ui/composables/useCanvas'

const {
  document,
  elementCount,
  handleElementChange,
  handleSelectionChange,
} = useCanvas()

onMounted(() => {
  console.log('Matrix App initialized with Fabric.js canvas engine')
})
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  background: #f8fafc;
}

.app-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 24px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.app-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.app-header p {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.element-count {
  margin-left: auto;
  font-size: 12px;
  color: #94a3b8;
  background: #f1f5f9;
  padding: 4px 12px;
  border-radius: 12px;
}

.app-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}
</style>