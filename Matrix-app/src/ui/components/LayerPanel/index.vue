<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Element } from '../../../core/document/types'

const props = defineProps<{
  elements: Element[]
  selectedIds: string[]
}>()

const emit = defineEmits<{
  (e: 'select', id: string, multi?: boolean): void
  (e: 'toggleVisible', id: string): void
  (e: 'toggleLock', id: string): void
  (e: 'delete', id: string): void
  (e: 'moveUp', id: string): void
  (e: 'moveDown', id: string): void
  (e: 'moveToTop', id: string): void
  (e: 'moveToBottom', id: string): void
}>()

const draggedIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)

const sortedElements = computed(() => {
  return [...props.elements].sort((a, b) => a.zIndex - b.zIndex)
})

const handleSelect = (id: string, event: MouseEvent) => {
  const multi = event.ctrlKey || event.metaKey
  emit('select', id, multi)
}

const toggleVisibility = (id: string, event: MouseEvent) => {
  event.stopPropagation()
  emit('toggleVisible', id)
}

const toggleLock = (id: string, event: MouseEvent) => {
  event.stopPropagation()
  emit('toggleLock', id)
}

const handleDelete = (id: string, event: MouseEvent) => {
  event.stopPropagation()
  if (confirm('确定要删除这个元素吗？')) {
    emit('delete', id)
  }
}

const getElementIcon = (type: string): string => {
  const icons: Record<string, string> = {
    rectangle: '▢',
    circle: '◯',
    text: 'T',
    image: '🖼️',
  }
  return icons[type] || '▣'
}
</script>

<template>
  <div class="layer-panel">
    <div class="panel-header">
      <h3>图层</h3>
      <span class="element-count">{{ elements.length }} 个元素</span>
    </div>
    
    <div class="layer-list">
      <div
        v-for="(element, index) in sortedElements"
        :key="element.id"
        class="layer-item"
        :class="{ 
          selected: selectedIds.includes(element.id),
          dragged: draggedIndex === index,
          'drag-over': dragOverIndex === index
        }"
        @click="handleSelect(element.id, $event)"
        draggable="true"
        @dragstart="draggedIndex = index"
        @dragend="draggedIndex = null; dragOverIndex = null"
        @dragover.prevent="dragOverIndex = index"
        @dragleave="dragOverIndex = null"
        @drop="dragOverIndex = null"
      >
        <div class="layer-actions">
          <button 
            class="action-btn" 
            :class="{ disabled: element.locked }"
            @click="toggleVisibility(element.id, $event)"
            :title="element.visible ? '隐藏' : '显示'"
          >
            {{ element.visible ? '👁️' : '👁️‍🗨️' }}
          </button>
          <button 
            class="action-btn"
            @click="toggleLock(element.id, $event)"
            :title="element.locked ? '解锁' : '锁定'"
          >
            {{ element.locked ? '🔒' : '🔓' }}
          </button>
        </div>
        
        <div class="layer-icon">
          {{ getElementIcon(element.type) }}
        </div>
        
        <div class="layer-info">
          <span class="layer-name">{{ element.name || element.type }}</span>
          <span class="layer-type">{{ element.type }}</span>
        </div>
        
        <button 
          class="action-btn delete-btn"
          @click="handleDelete(element.id, $event)"
          title="删除"
        >
          🗑️
        </button>
      </div>
      
      <div v-if="elements.length === 0" class="empty-state">
        <p>暂无元素</p>
        <p class="hint">在画布上创建元素后会显示在这里</p>
      </div>
    </div>
    
    <div class="panel-footer">
      <div class="layer-controls">
        <button class="control-btn" title="置于顶层" @click="elements.length && emit('moveToTop', elements[0].id)">
          ⬆️
        </button>
        <button class="control-btn" title="上移一层" @click="elements.length && emit('moveUp', elements[0].id)">
          ↑
        </button>
        <button class="control-btn" title="下移一层" @click="elements.length && emit('moveDown', elements[0].id)">
          ↓
        </button>
        <button class="control-btn" title="置于底层" @click="elements.length && emit('moveToBottom', elements[0].id)">
          ⬇️
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layer-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
  border-left: 1px solid #e0e0e0;
  width: 220px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
}

.panel-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.element-count {
  font-size: 12px;
  color: #666;
}

.layer-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.layer-item {
  display: flex;
  align-items: center;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s ease;
  margin-bottom: 2px;
}

.layer-item:hover {
  background-color: #f5f5f5;
}

.layer-item.selected {
  background-color: #e8f0fe;
}

.layer-item.dragged {
  opacity: 0.5;
}

.layer-item.drag-over {
  border-top: 2px solid #3b82f6;
}

.layer-actions {
  display: flex;
  gap: 2px;
  margin-right: 6px;
}

.action-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.15s ease;
}

.action-btn:hover {
  background-color: #e0e0e0;
}

.action-btn.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.delete-btn:hover {
  background-color: #ffeaea;
}

.layer-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  margin-right: 8px;
}

.layer-info {
  flex: 1;
  min-width: 0;
}

.layer-name {
  display: block;
  font-size: 13px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.layer-type {
  display: block;
  font-size: 11px;
  color: #999;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #999;
}

.empty-state p {
  margin: 4px 0;
}

.empty-state .hint {
  font-size: 12px;
  color: #ccc;
}

.panel-footer {
  padding: 8px;
  border-top: 1px solid #e0e0e0;
  background: #fafafa;
}

.layer-controls {
  display: flex;
  justify-content: center;
  gap: 4px;
}

.control-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d0d0d0;
  background: white;
  border-radius: 3px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.15s ease;
}

.control-btn:hover {
  background-color: #f5f5f5;
  border-color: #b0b0b0;
}
</style>