<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Element, Rectangle, Text, Image } from '../../../core/document/types'

const props = defineProps<{
  selectedElement: Element | null
}>()

const emit = defineEmits<{
  (e: 'update', elementId: string, updates: Partial<Element>): void
}>()

const localProps = ref<Partial<Element>>({})

watch(() => props.selectedElement, (element) => {
  if (element) {
    localProps.value = { ...element }
  } else {
    localProps.value = {}
  }
}, { immediate: true, deep: true })

const handleChange = (key: string, value: any) => {
  if (!props.selectedElement) return
  
  (localProps.value as Record<string, any>)[key] = value
  emit('update', props.selectedElement.id, { [key]: value })
}

const isRectangle = computed(() => props.selectedElement?.type === 'rectangle')
const isCircle = computed(() => props.selectedElement?.type === 'circle')
const isText = computed(() => props.selectedElement?.type === 'text')
const isImage = computed(() => props.selectedElement?.type === 'image')
</script>

<template>
  <div class="property-panel">
    <div class="panel-header">
      <h3>属性</h3>
    </div>
    
    <div v-if="selectedElement" class="property-content">
      <div class="section">
        <h4>基本属性</h4>
        
        <div class="property-row">
          <label>名称</label>
          <input 
            type="text" 
            :value="(localProps as any).name"
            @input="handleChange('name', ($event.target as HTMLInputElement).value)"
            class="text-input"
          />
        </div>
        
        <div class="property-row">
          <label>位置 X</label>
          <input 
            type="number" 
            :value="(localProps as any).x"
            @input="handleChange('x', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
        
        <div class="property-row">
          <label>位置 Y</label>
          <input 
            type="number" 
            :value="(localProps as any).y"
            @input="handleChange('y', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
        
        <div class="property-row">
          <label>宽度</label>
          <input 
            type="number" 
            :value="(localProps as any).width"
            @input="handleChange('width', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
        
        <div class="property-row">
          <label>高度</label>
          <input 
            type="number" 
            :value="(localProps as any).height"
            @input="handleChange('height', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
        
        <div class="property-row">
          <label>旋转</label>
          <input 
            type="number" 
            :value="(localProps as any).rotation"
            @input="handleChange('rotation', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
        
        <div class="property-row checkbox-row">
          <label>可见</label>
          <input 
            type="checkbox" 
            :checked="(localProps as any).visible"
            @change="handleChange('visible', ($event.target as HTMLInputElement).checked)"
            class="checkbox"
          />
        </div>
        
        <div class="property-row checkbox-row">
          <label>锁定</label>
          <input 
            type="checkbox" 
            :checked="(localProps as any).locked"
            @change="handleChange('locked', ($event.target as HTMLInputElement).checked)"
            class="checkbox"
          />
        </div>
      </div>
      
      <div v-if="isRectangle || isCircle" class="section">
        <h4>样式</h4>
        
        <div class="property-row">
          <label>填充颜色</label>
          <input 
            type="color" 
            :value="(localProps as any).fill"
            @input="handleChange('fill', ($event.target as HTMLInputElement).value)"
            class="color-input"
          />
        </div>
        
        <div class="property-row">
          <label>描边颜色</label>
          <input 
            type="color" 
            :value="(localProps as any).stroke"
            @input="handleChange('stroke', ($event.target as HTMLInputElement).value)"
            class="color-input"
          />
        </div>
        
        <div class="property-row">
          <label>描边宽度</label>
          <input 
            type="number" 
            :value="(localProps as any).strokeWidth"
            @input="handleChange('strokeWidth', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
        
        <div v-if="isRectangle" class="property-row">
          <label>圆角半径</label>
          <input 
            type="number" 
            :value="(localProps as Rectangle).borderRadius"
            @input="handleChange('borderRadius', parseFloat(($event.target as HTMLInputElement).value) || 0)"
            class="number-input"
          />
        </div>
      </div>
      
      <div v-if="isText" class="section">
        <h4>文本属性</h4>
        
        <div class="property-row">
          <label>内容</label>
          <textarea 
            :value="(localProps as Text).content"
            @input="handleChange('content', ($event.target as HTMLTextAreaElement).value)"
            class="textarea-input"
            rows="3"
          />
        </div>
        
        <div class="property-row">
          <label>字体</label>
          <select 
            :value="(localProps as Text).fontFamily"
            @change="handleChange('fontFamily', ($event.target as HTMLSelectElement).value)"
            class="select-input"
          >
            <option value="Inter, sans-serif">Inter</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="Times New Roman, serif">Times New Roman</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="Courier New, monospace">Courier New</option>
          </select>
        </div>
        
        <div class="property-row">
          <label>字号</label>
          <input 
            type="number" 
            :value="(localProps as Text).fontSize"
            @input="handleChange('fontSize', parseFloat(($event.target as HTMLInputElement).value) || 16)"
            class="number-input"
          />
        </div>
        
        <div class="property-row">
          <label>字重</label>
          <select 
            :value="(localProps as Text).fontWeight"
            @change="handleChange('fontWeight', ($event.target as HTMLSelectElement).value)"
            class="select-input"
          >
            <option value="normal">正常</option>
            <option value="bold">粗体</option>
          </select>
        </div>
        
        <div class="property-row">
          <label>文字颜色</label>
          <input 
            type="color" 
            :value="(localProps as Text).fill"
            @input="handleChange('fill', ($event.target as HTMLInputElement).value)"
            class="color-input"
          />
        </div>
        
        <div class="property-row">
          <label>对齐</label>
          <select 
            :value="(localProps as Text).textAlign"
            @change="handleChange('textAlign', ($event.target as HTMLSelectElement).value)"
            class="select-input"
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>
      
      <div v-if="isImage" class="section">
        <h4>图片属性</h4>
        
        <div class="property-row">
          <label>类型</label>
          <span class="info-text">{{ (localProps as Image).mimeType }}</span>
        </div>
        
        <div class="property-row">
          <label>尺寸</label>
          <span class="info-text">{{ Math.round((localProps as Image).data?.length / 1024) }} KB</span>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <p>选择元素以编辑属性</p>
    </div>
  </div>
</template>

<style scoped>
.property-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
  border-left: 1px solid #e0e0e0;
  width: 240px;
}

.panel-header {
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

.property-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.section {
  margin-bottom: 20px;
}

.section h4 {
  margin: 0 0 12px 0;
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.property-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
}

.property-row label {
  font-size: 12px;
  color: #333;
  min-width: 60px;
}

.text-input,
.number-input,
.select-input,
.textarea-input {
  flex: 1;
  max-width: 140px;
  padding: 4px 8px;
  border: 1px solid #d0d0d0;
  border-radius: 3px;
  font-size: 12px;
  background: white;
}

.text-input:focus,
.number-input:focus,
.select-input:focus,
.textarea-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
}

.textarea-input {
  resize: vertical;
  min-height: 60px;
}

.color-input {
  width: 36px;
  height: 24px;
  border: 1px solid #d0d0d0;
  border-radius: 3px;
  cursor: pointer;
}

.checkbox-row {
  justify-content: flex-start;
  gap: 8px;
}

.checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.info-text {
  font-size: 12px;
  color: #666;
  font-style: italic;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}

.empty-state p {
  margin: 0;
  font-size: 13px;
}
</style>