<template>
  <div class="app-container">
    <MenuBar />
    <div class="app-body">
      <ToolBar @tool-change="handleToolChange" />
      <div class="app-content">
        <LayerPanel
          :elements="document.elements"
          :selected-ids="selectedIds"
          @select="handleSelect"
          @toggle-visible="toggleVisibility"
          @toggle-lock="toggleLock"
          @delete="deleteElement"
          @move-up="moveUp"
          @move-down="moveDown"
          @move-to-top="moveToTop"
          @move-to-bottom="moveToBottom"
        />
        <main class="canvas-area">
          <Canvas
            ref="canvasRef"
            :document="document"
            @element-change="handleElementChange"
            @selection-change="handleSelectionChange"
            @element-add="addElement"
          />
        </main>
        <PropertyPanel
          :selected-element="selectedElement"
          @update="updateElement"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Canvas from '../ui/components/Canvas/index.vue'
import MenuBar from '../ui/components/MenuBar/index.vue'
import ToolBar from '../ui/components/ToolBar/index.vue'
import LayerPanel from '../ui/components/LayerPanel/index.vue'
import PropertyPanel from '../ui/components/PropertyPanel/index.vue'
import { useCanvas } from '@/ui/composables/useCanvas'
import type { ToolType } from '../ui/components/ToolBar/index.vue'

const canvasRef = ref<InstanceType<typeof Canvas> | null>(null)

const {
  document,
  selectedIds,
  selectedElement,
  addElement,
  updateElement,
  deleteElement,
  toggleVisibility,
  toggleLock,
  handleElementChange,
  handleSelectionChange,
  handleSelect,
  moveToTop,
  moveToBottom,
  moveUp,
  moveDown,
} = useCanvas()

const handleToolChange = (tool: ToolType) => {
  if (tool === 'zoomIn' || tool === 'zoomOut') {
    return
  }
  if (tool === 'hand') {
    canvasRef.value?.setTool('select')
  } else {
    canvasRef.value?.setTool(tool)
  }
}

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
  overflow: hidden;
}

.app-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.app-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.canvas-area {
  flex: 1;
  display: flex;
  overflow: hidden;
  background: #ffffff;
}
</style>
