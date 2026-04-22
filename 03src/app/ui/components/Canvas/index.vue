<template>
  <div ref="containerRef" class="canvas-container">
    <canvas ref="canvasRef" class="canvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import type { Document } from '@/core/document'
import { FabricCanvasEngine, Viewport, GridManager, GuideManager } from '@/core/canvas'
import type { GridConfig } from '@/core/canvas'
import { ElementRegistry } from '@/core/elements'
import type { Element, ElementType } from '@/core/document/types'

const props = defineProps<{
  document: Document
}>()

const emit = defineEmits<{
  (e: 'elementChange', elementId: string, changes: any): void
  (e: 'selectionChange', selectedIds: string[]): void
  (e: 'viewportChange', zoom: number): void
  (e: 'elementAdd', element: Element): void
  (e: 'undo'): void
  (e: 'redo'): void
}>()

const containerRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let engine: FabricCanvasEngine | null = null
let viewport: Viewport | null = null
let gridManager: GridManager | null = null
let guideManager: GuideManager | null = null
let resizeObserver: ResizeObserver | null = null

let isPanning = false
let lastMouseX = 0
let lastMouseY = 0
let isSpacePressed = false

let isDrawing = false
let drawStartX = 0
let drawStartY = 0
let currentTool: 'select' | ElementType = 'select'

const gridEnabled = ref(true)
const gridSize = ref(8)
const gridColor = ref('#e5e7eb')

const initCanvas = () => {
  if (!canvasRef.value || !containerRef.value) return

  const rect = containerRef.value.getBoundingClientRect()
  canvasRef.value.width = rect.width
  canvasRef.value.height = rect.height

  engine = new FabricCanvasEngine(canvasRef.value, props.document)
  viewport = new Viewport()
  gridManager = new GridManager(engine.getCanvas())
  guideManager = new GuideManager(engine.getCanvas())

  gridManager.setConfig({
    enabled: gridEnabled.value,
    size: gridSize.value,
    color: gridColor.value,
  })

  engine.setOnElementChange((elementId, changes) => {
    emit('elementChange', elementId, changes)
  })

  engine.setOnSelectionChange((selectedIds) => {
    emit('selectionChange', selectedIds)
  })

  engine.render(viewport)
  emit('viewportChange', viewport.zoom)
}

const toggleGrid = (enabled?: boolean) => {
  if (!gridManager) return
  const newState = enabled !== undefined ? enabled : !gridEnabled.value
  gridEnabled.value = newState
  gridManager.setConfig({ enabled: newState })
}

const updateGridConfig = (config: Partial<GridConfig>) => {
  if (!gridManager) return
  if (config.enabled !== undefined) gridEnabled.value = config.enabled
  if (config.size !== undefined) gridSize.value = config.size
  if (config.color !== undefined) gridColor.value = config.color
  gridManager.setConfig(config)
}

const addGuide = (type: 'horizontal' | 'vertical', position: number) => {
  if (!guideManager) return
  return guideManager.addGuide(type, position)
}

const removeGuide = (id: string) => {
  if (!guideManager) return
  guideManager.removeGuide(id)
}

const clearGuides = () => {
  if (!guideManager) return
  guideManager.clearGuides()
}

const createElement = (type: ElementType): Element => {
  const element = ElementRegistry.create(type)
  emit('elementAdd', element)
  return element
}

const setTool = (tool: 'select' | ElementType) => {
  currentTool = tool
  updateCursor()
}

const updateCursor = () => {
  if (!containerRef.value) return
  switch (currentTool) {
    case 'rectangle':
    case 'circle':
      containerRef.value.style.setProperty('cursor', 'crosshair')
      break
    case 'text':
      containerRef.value.style.setProperty('cursor', 'text')
      break
    default:
      containerRef.value.style.setProperty('cursor', isSpacePressed ? 'grab' : 'default')
  }
}

const handleResize = () => {
  if (!canvasRef.value || !containerRef.value || !engine) return

  const rect = containerRef.value.getBoundingClientRect()
  canvasRef.value.width = rect.width
  canvasRef.value.height = rect.height
  engine.resize(rect.width, rect.height)
  
  gridManager?.resize(rect.width, rect.height)
  guideManager?.resize(rect.width, rect.height)
}

const handleWheel = (e: WheelEvent) => {
  if (!viewport || !engine || !containerRef.value) return

  e.preventDefault()

  const rect = containerRef.value.getBoundingClientRect()
  const centerX = e.clientX - rect.left
  const centerY = e.clientY - rect.top

  const delta = e.deltaY > 0 ? -0.1 : 0.1
  const newZoom = viewport.zoom + delta

  viewport.setZoom(newZoom, centerX, centerY)
  engine.render(viewport)
  emit('viewportChange', viewport.zoom)
}

const handleMouseDown = (e: MouseEvent) => {
  if (!viewport || !engine) return

  if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
    e.preventDefault()
    isPanning = true
    lastMouseX = e.clientX
    lastMouseY = e.clientY
    containerRef.value?.style.setProperty('cursor', 'grabbing')
    return
  }

  if (e.button === 0 && currentTool !== 'select') {
    e.preventDefault()
    isDrawing = true
    const rect = containerRef.value?.getBoundingClientRect()
    if (rect) {
      const canvasPoint = viewport.screenToCanvas(e.clientX - rect.left, e.clientY - rect.top)
      drawStartX = canvasPoint.x
      drawStartY = canvasPoint.y
    }
  }
}

const handleMouseMove = (e: MouseEvent) => {
  if (!viewport || !engine) return

  if (isPanning) {
    const dx = e.clientX - lastMouseX
    const dy = e.clientY - lastMouseY

    viewport.pan(dx, dy)
    engine.render(viewport)

    lastMouseX = e.clientX
    lastMouseY = e.clientY
  }
}

const handleMouseUp = (e: MouseEvent) => {
  if (isPanning) {
    isPanning = false
    updateCursor()
    return
  }

  if (isDrawing && currentTool !== 'select') {
    isDrawing = false
    const rect = containerRef.value?.getBoundingClientRect()
    if (rect) {
      const canvasPoint = viewport?.screenToCanvas(e.clientX - rect.left, e.clientY - rect.top)
      if (canvasPoint) {
        const width = Math.abs(canvasPoint.x - drawStartX)
        const height = Math.abs(canvasPoint.y - drawStartY)
        
        if (width > 5 && height > 5) {
          let element: Element
          
          switch (currentTool) {
            case 'rectangle':
              element = ElementRegistry.createRectangle({
                x: Math.min(drawStartX, canvasPoint.x),
                y: Math.min(drawStartY, canvasPoint.y),
                width,
                height,
              })
              break
            case 'circle':
              const radius = Math.max(width, height) / 2
              element = ElementRegistry.createCircle({
                x: drawStartX,
                y: drawStartY,
                width: radius * 2,
                height: radius * 2,
              })
              break
            case 'text':
              element = ElementRegistry.createText({
                x: Math.min(drawStartX, canvasPoint.x),
                y: Math.min(drawStartY, canvasPoint.y),
                width,
                height: Math.max(height, 40),
              })
              break
            default:
              return
          }
          
          engine?.addElement(element)
          emit('elementAdd', element)
        }
      }
    }
    setTool('select')
  }
}

const handleMouseLeave = () => {
  if (isPanning) {
    isPanning = false
    containerRef.value?.style.setProperty('cursor', 'crosshair')
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (!viewport || !engine) return

  if (e.code === 'Space') {
    isSpacePressed = true
    if (!isPanning) {
      containerRef.value?.style.setProperty('cursor', 'grab')
    }
  }

  if (e.code === 'Equal' || e.code === 'NumpadAdd') {
    e.preventDefault()
    const newZoom = viewport.zoom + 0.2
    viewport.setZoom(newZoom)
    engine.render(viewport)
    emit('viewportChange', viewport.zoom)
  }

  if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
    e.preventDefault()
    const newZoom = viewport.zoom - 0.2
    viewport.setZoom(newZoom)
    engine.render(viewport)
    emit('viewportChange', viewport.zoom)
  }

  if (e.code === 'Digit0' && e.ctrlKey) {
    e.preventDefault()
    viewport.reset()
    engine.render(viewport)
    emit('viewportChange', viewport.zoom)
  }

  if (e.code === 'Delete' || e.code === 'Backspace') {
    e.preventDefault()
    engine.deleteSelection()
  }

  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
    e.preventDefault()
    if (e.shiftKey) {
      emit('redo')
    } else {
      emit('undo')
    }
  }
}

const uploadImage = async (file: File): Promise<void> => {
  if (!engine || !viewport) return

  try {
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    
    const img = document.createElement('img')
    img.src = URL.createObjectURL(file)
    
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
    })

    const element = ElementRegistry.createImage({
      x: 100,
      y: 100,
      width: img.width,
      height: img.height,
      data: uint8Array,
      mimeType: file.type,
    })

    engine.addElement(element)
    emit('elementAdd', element)
    
    URL.revokeObjectURL(img.src)
  } catch (error) {
    console.error('Failed to upload image:', error)
  }
}

defineExpose({
  toggleGrid,
  updateGridConfig,
  addGuide,
  removeGuide,
  clearGuides,
  createElement,
  setTool,
  uploadImage,
})

const handleKeyUp = (e: KeyboardEvent) => {
  if (e.code === 'Space') {
    isSpacePressed = false
    if (!isPanning) {
      updateCursor()
    }
  }
}

onMounted(() => {
  initCanvas()

  resizeObserver = new ResizeObserver(handleResize)
  containerRef.value && resizeObserver.observe(containerRef.value)

  containerRef.value?.addEventListener('wheel', handleWheel, { passive: false })
  containerRef.value?.addEventListener('mousedown', handleMouseDown)
  containerRef.value?.addEventListener('mousemove', handleMouseMove)
  containerRef.value?.addEventListener('mouseup', handleMouseUp)
  containerRef.value?.addEventListener('mouseleave', handleMouseLeave)

  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  containerRef.value?.removeEventListener('wheel', handleWheel)
  containerRef.value?.removeEventListener('mousedown', handleMouseDown)
  containerRef.value?.removeEventListener('mousemove', handleMouseMove)
  containerRef.value?.removeEventListener('mouseup', handleMouseUp)
  containerRef.value?.removeEventListener('mouseleave', handleMouseLeave)

  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)

  engine?.destroy()
})

watch(
  () => props.document,
  (newDoc) => {
    engine?.loadDocument(newDoc)
  },
  { deep: true }
)
</script>

<style scoped>
.canvas-container {
  flex: 1;
  overflow: hidden;
  background: #f8fafc;
  position: relative;
}

.canvas {
  display: block;
  background: #ffffff;
  cursor: crosshair;
}
</style>