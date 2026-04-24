<template>
  <div class="ruler-container">
    <div class="horizontal-ruler" ref="horizontalRef">
      <svg :width="width" :height="rulerSize">
        <line x1="0" y1="20" :x2="width" y2="20" stroke="#e5e7eb" stroke-width="1" />
        <line x1="0" y1="19" :x2="width" y2="19" stroke="#d1d5db" stroke-width="1" />
        <g v-for="tick in horizontalTicks" :key="tick.position">
          <line 
            :x1="tick.position" 
            :y1="20" 
            :x2="tick.position" 
            :y2="20 - tick.length" 
            :stroke="tick.major ? '#9ca3af' : '#e5e7eb'" 
            stroke-width="1" 
          />
          <text 
            v-if="tick.major"
            :x="tick.position" 
            :y="12" 
            fill="#6b7280" 
            font-size="11" 
            font-family="system-ui, sans-serif"
            text-anchor="middle"
          >{{ tick.label }}</text>
        </g>
      </svg>
    </div>
    <div class="vertical-ruler" ref="verticalRef">
      <svg :width="rulerSize" :height="height">
        <line x1="20" y1="0" x2="20" :y2="height" stroke="#e5e7eb" stroke-width="1" />
        <line x1="19" y1="0" x2="19" :y2="height" stroke="#d1d5db" stroke-width="1" />
        <g v-for="tick in verticalTicks" :key="tick.position">
          <line 
            :x1="20" 
            :y1="tick.position" 
            :x2="20 - tick.length" 
            :y2="tick.position" 
            :stroke="tick.major ? '#9ca3af' : '#e5e7eb'" 
            stroke-width="1" 
          />
          <text 
            v-if="tick.major"
            :x="4" 
            :y="tick.position+4" 
            fill="#6b7280" 
            font-size="11" 
            font-family="system-ui, sans-serif"
            text-anchor="middle"
            dominant-baseline="middle"
            :transform="`rotate(-90, 4, ${tick.position})`"
          >{{ tick.label }}</text>
        </g>
      </svg>
    </div>
    <div class="corner-square"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  width: number
  height: number
  zoom: number
  offsetX: number
  offsetY: number
}>()

const rulerSize = 24

const horizontalRef = ref<HTMLDivElement | null>(null)
const verticalRef = ref<HTMLDivElement | null>(null)

const getNiceNumber = (value: number): number => {
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)))
  const normalized = value / magnitude
  
  if (normalized < 2) {
    return magnitude
  } else if (normalized < 5) {
    return 2 * magnitude
  } else {
    return 5 * magnitude
  }
}

const horizontalTicks = computed(() => {
  const ticks: Array<{ position: number; label: number; length: number; major: boolean }> = []
  
  const targetCount = 10
  const worldWidth = props.width / props.zoom
  const rawSpacing = worldWidth / targetCount
  const tickSpacing = getNiceNumber(rawSpacing)
  
  const worldOriginX = props.offsetX / props.zoom
  
  const startWorldX = Math.floor(worldOriginX / tickSpacing) * tickSpacing
  const endWorldX = Math.ceil((worldOriginX + worldWidth) / tickSpacing) * tickSpacing
  
  for (let worldX = startWorldX; worldX <= endWorldX; worldX += tickSpacing) {
    const pixelX = (worldX - worldOriginX) * props.zoom
    
    ticks.push({
      position: pixelX,
      label: Math.round(worldX),
      length: 6,
      major: true,
    })
  }
  
  return ticks
})

const verticalTicks = computed(() => {
  const ticks: Array<{ position: number; label: number; length: number; major: boolean }> = []
  
  const targetCount = 6
  const worldHeight = props.height / props.zoom
  const rawSpacing = worldHeight / targetCount
  const tickSpacing = getNiceNumber(rawSpacing)
  
  const worldOriginY = props.offsetY / props.zoom
  
  const startWorldY = Math.floor(worldOriginY / tickSpacing) * tickSpacing
  const endWorldY = Math.ceil((worldOriginY + worldHeight) / tickSpacing) * tickSpacing
  
  for (let worldY = startWorldY; worldY <= endWorldY; worldY += tickSpacing) {
    const pixelY = (worldY - worldOriginY) * props.zoom
    
    ticks.push({
      position: pixelY,
      label: Math.round(worldY),
      length: 6,
      major: true,
    })
  }
  
  return ticks
})
</script>

<style scoped>
.ruler-container {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.horizontal-ruler {
  position: absolute;
  top: 0;
  left: 24px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.vertical-ruler {
  position: absolute;
  top: 24px;
  left: 0;
  background: #f9fafb;
  border-right: 1px solid #e5e7eb;
}

.corner-square {
  position: absolute;
  top: 0;
  left: 0;
  width: 24px;
  height: 24px;
  background: #f3f4f6;
  border-right: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
}
</style>
