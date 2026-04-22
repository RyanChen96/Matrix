<script setup lang="ts">
import { ref } from 'vue'

export type ToolType = 
  | 'select' 
  | 'rectangle' 
  | 'circle' 
  | 'text' 
  | 'image' 
  | 'zoomIn' 
  | 'zoomOut' 
  | 'hand'

interface Tool {
  id: ToolType
  icon: string
  label: string
  shortcut?: string
}

type ToolItem = Tool | { id: string }

const tools: ToolItem[] = [
  { id: 'select', icon: '☝️', label: '选择', shortcut: 'V' },
  { id: 'rectangle', icon: '▢', label: '矩形', shortcut: 'R' },
  { id: 'circle', icon: '◯', label: '圆形', shortcut: 'C' },
  { id: 'text', icon: 'T', label: '文本', shortcut: 'T' },
  { id: 'image', icon: '🖼️', label: '图片', shortcut: 'I' },
  { id: 'separator1' },
  { id: 'zoomIn', icon: '🔍+', label: '放大', shortcut: '+' },
  { id: 'zoomOut', icon: '🔍-', label: '缩小', shortcut: '-' },
  { id: 'hand', icon: '✋', label: '手型', shortcut: 'H' },
]

const activeTool = ref<ToolType>('select')

defineProps<{
  modelValue?: ToolType
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', tool: ToolType): void
  (e: 'toolChange', tool: ToolType): void
}>()

const setTool = (tool: ToolType) => {
  activeTool.value = tool
  emit('update:modelValue', tool)
  emit('toolChange', tool)
}

const isSeparator = (tool: Tool | { id: string }): boolean => {
  return tool.id.startsWith('separator')
}
</script>

<template>
  <div class="toolbar">
    <div
      v-for="tool in tools"
      :key="tool.id"
      class="toolbar-item"
      :class="{ 
        separator: isSeparator(tool),
        active: !isSeparator(tool) && activeTool === tool.id,
        tool: !isSeparator(tool)
      }"
      @click="!isSeparator(tool) && setTool(tool.id as ToolType)"
      :title="!isSeparator(tool) ? `${(tool as Tool).label} (${(tool as Tool).shortcut})` : ''"
    >
      <span v-if="!isSeparator(tool)" class="tool-icon">{{ (tool as Tool).icon }}</span>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  height: 36px;
  background: linear-gradient(180deg, #fafafa 0%, #f0f0f0 100%);
  border-bottom: 1px solid #e0e0e0;
  padding: 0 4px;
  gap: 2px;
}

.toolbar-item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 30px;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.toolbar-item.tool {
  font-size: 18px;
}

.toolbar-item.tool:hover {
  background-color: #e8e8e8;
}

.toolbar-item.tool.active {
  background-color: #d0d7de;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);
}

.toolbar-item.separator {
  width: 1px;
  height: 20px;
  background-color: #d0d0d0;
  margin: 0 4px;
}

.tool-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>