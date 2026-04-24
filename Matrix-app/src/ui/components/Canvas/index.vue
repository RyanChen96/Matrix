<template>
  <div ref="containerRef" class="canvas-container">
    <Ruler 
      :width="canvasWidth" 
      :height="canvasHeight" 
      :zoom="rulerZoom" 
      :offsetX="rulerOffsetX" 
      :offsetY="rulerOffsetY" 
    />
    <div class="canvas-content">
      <canvas ref="canvasRef" class="canvas"></canvas>
    </div>
    <input 
      ref="fileInputRef"
      type="file" 
      accept="image/*" 
      class="file-input"
      @change="handleFileChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import type { Document } from '@/core/document'
import { FabricCanvasEngine, Viewport, GridManager, GuideManager } from '@/core/canvas'
import type { GridConfig } from '@/core/canvas'
import { ElementRegistry } from '@/core/elements'
import * as fabric from 'fabric'
import type { Element, ElementType } from '@/core/document/types'
import Ruler from '../Ruler/index.vue'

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
const fileInputRef = ref<HTMLInputElement | null>(null)

let engine: FabricCanvasEngine | null = null
let viewport: Viewport | null = null
let gridManager: GridManager | null = null
let guideManager: GuideManager | null = null

const rulerZoom = ref(1)
const rulerOffsetX = ref(0)
const rulerOffsetY = ref(0)
let resizeObserver: ResizeObserver | null = null

let isPanning = false
let lastMouseX = 0
let lastMouseY = 0
let isSpacePressed = false

let isDrawing = false
let drawStartX = 0
let drawStartY = 0
let drawStartTime = 0
let currentTool: 'select' | ElementType = 'select'

const gridEnabled = ref(true)
const gridSize = ref(8)
const gridColor = ref('#e5e7eb')

const canvasWidth = ref(800)
const canvasHeight = ref(600)

const SCALE_PER_PIXEL = -0.0057

const scrollState = {
  dx: 0,
  dy: 0,
  rafId: 0,
  scale: 1,
  zoomPtX: 0,
  zoomPtY: 0,
  zoomRafId: 0,
}

const initCanvas = () => {
  if (!canvasRef.value || !containerRef.value) return

  const rect = containerRef.value.getBoundingClientRect()
  canvasWidth.value = rect.width - 24
  canvasHeight.value = rect.height - 24
  
  canvasRef.value.width = canvasWidth.value
  canvasRef.value.height = canvasHeight.value

  engine = new FabricCanvasEngine(canvasRef.value, props.document)
  viewport = new Viewport()
  gridManager = new GridManager(engine.getCanvas())
  guideManager = new GuideManager(engine.getCanvas())

  viewport.setViewportSize(canvasWidth.value, canvasHeight.value)

  rulerZoom.value = viewport.zoom
  rulerOffsetX.value = viewport.offsetX
  rulerOffsetY.value = viewport.offsetY

  gridManager.setConfig({
    enabled: false,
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
  if (tool === 'image') {
    fileInputRef.value?.click()
  } else {
    updateCursor()
  }
}

const updateCursor = () => {
  if (!containerRef.value || !canvasRef.value || !engine) return
  let cursor: string
  switch (currentTool) {
    case 'rectangle':
    case 'circle':
      cursor = 'crosshair'
      break
    case 'text':
      cursor = 'text'
      break
    default:
      cursor = isSpacePressed ? 'grab' : 'default'
  }
  containerRef.value.style.setProperty('cursor', cursor)
  canvasRef.value.style.setProperty('cursor', cursor)
  const fabricCanvas = (engine as any).canvas
  if (fabricCanvas) {
    fabricCanvas.defaultCursor = cursor
    fabricCanvas.setCursor(cursor)
  }
}

const handleResize = () => {
  if (!canvasRef.value || !containerRef.value || !engine || !viewport) return

  const rect = containerRef.value.getBoundingClientRect()
  canvasWidth.value = rect.width - 24
  canvasHeight.value = rect.height - 24
  
  canvasRef.value.width = canvasWidth.value
  canvasRef.value.height = canvasHeight.value
  engine.resize(canvasWidth.value, canvasHeight.value)
  viewport.setViewportSize(canvasWidth.value, canvasHeight.value)
  
  gridManager?.resize(canvasWidth.value, canvasHeight.value)
  guideManager?.resize(canvasWidth.value, canvasHeight.value)
}

const scheduleZoom = (scale: number, ptX: number, ptY: number) => {
  const pending = scrollState.zoomRafId !== 0
  scrollState.scale *= scale
  scrollState.zoomPtX = ptX
  scrollState.zoomPtY = ptY
  
  if (!pending) {
    scrollState.zoomRafId = requestAnimationFrame(() => {
      const s = scrollState.scale
      const zpX = scrollState.zoomPtX
      const zpY = scrollState.zoomPtY
      
      scrollState.scale = 1
      scrollState.zoomPtX = 0
      scrollState.zoomPtY = 0
      scrollState.zoomRafId = 0
      
      if (viewport && engine) {
        console.log(`[DEBUG] scheduleZoom - screenX: ${zpX}, screenY: ${zpY}, scale: ${s}, current zoom: ${viewport.zoom}`)
        
        const canvas = (engine as any).canvas
        if (canvas && typeof canvas.zoomToPoint === 'function') {
          const newZoom = Math.max(0.01, Math.min(64, viewport.zoom * s))
          canvas.zoomToPoint(new fabric.Point(zpX, zpY), newZoom)
          
          const zoom = canvas.getZoom()
          const vpt = canvas.viewportTransform || [1, 0, 0, 1, 0, 0]
          viewport.loadState({
            zoom: zoom,
            offsetX: vpt[4],
            offsetY: vpt[5]
          })
          
          console.log(`[DEBUG] after zoom - zoom: ${viewport.zoom}, offsetX: ${viewport.offsetX}, offsetY: ${viewport.offsetY}`)
          emit('viewportChange', viewport.zoom)
          rulerZoom.value = viewport.zoom
          rulerOffsetX.value = -viewport.offsetX
          rulerOffsetY.value = -viewport.offsetY
        } else {
          viewport.zoomBy(s, zpX, zpY)
          console.log(`[DEBUG] after zoom - zoom: ${viewport.zoom}, offsetX: ${viewport.offsetX}, offsetY: ${viewport.offsetY}`)
          engine.render(viewport)
          emit('viewportChange', viewport.zoom)
          rulerZoom.value = viewport.zoom
          rulerOffsetX.value = -viewport.offsetX
          rulerOffsetY.value = -viewport.offsetY
        }
      }
    })
  }
}

const scheduleScroll = (zoom: number, deltaX: number, deltaY: number) => {
  const pending = scrollState.rafId !== 0
  
  scrollState.dx += -deltaX
  scrollState.dy += -deltaY
  
  if (!pending) {
    scrollState.rafId = requestAnimationFrame(() => {
      const dx = scrollState.dx
      const dy = scrollState.dy
      
      scrollState.dx = 0
      scrollState.dy = 0
      scrollState.rafId = 0
      
      if (viewport && engine) {
        const canvas = (engine as any).canvas
        if (canvas && typeof canvas.relativePan === 'function') {
          canvas.relativePan(new fabric.Point(dx, dy))
          
          const vpt = canvas.viewportTransform || [1, 0, 0, 1, 0, 0]
          viewport.loadState({
            zoom: canvas.getZoom(),
            offsetX: vpt[4],
            offsetY: vpt[5]
          })
          
          rulerOffsetX.value = -viewport.offsetX
          rulerOffsetY.value = -viewport.offsetY
        } else {
          viewport.pan(dx / zoom, dy / zoom)
          engine.render(viewport)
          rulerOffsetX.value = -viewport.offsetX
          rulerOffsetY.value = -viewport.offsetY
        }
      }
    })
  }
}

const handleWheel = (e: WheelEvent) => {
  if (!viewport || !engine || !containerRef.value) return

  e.preventDefault()

  const rect = containerRef.value.getBoundingClientRect()
  const mouseX = e.clientX - rect.left - 24
  const mouseY = e.clientY - rect.top - 24

  if (e.ctrlKey || e.metaKey) {
    const deltaZoom = e.deltaY + (e.deltaX || 0)
    const scale = 1 + Math.abs(SCALE_PER_PIXEL * deltaZoom)
    const finalScale = deltaZoom > 0 ? 1 / scale : scale
    
    console.log(`[DEBUG] Zoom - mouseX: ${mouseX}, mouseY: ${mouseY}, scale: ${finalScale}`)
    scheduleZoom(finalScale, mouseX, mouseY)
  } else {
    const deltaX = e.shiftKey ? (e.deltaX || e.deltaY) : (e.deltaX || 0)
    const deltaY = e.shiftKey ? 0 : e.deltaY
    
    scheduleScroll(viewport.zoom, deltaX, deltaY)
  }
}

const handleMouseDown = (e: MouseEvent) => {
  if (!viewport || !engine) return

  if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
    e.preventDefault()
    isPanning = true
    lastMouseX = e.clientX
    lastMouseY = e.clientY
    containerRef.value?.style.setProperty('cursor', 'grabbing')
    canvasRef.value?.style.setProperty('cursor', 'grabbing')
    const fabricCanvas = (engine as any).canvas
    if (fabricCanvas) {
      fabricCanvas.defaultCursor = 'grabbing'
      fabricCanvas.setCursor('grabbing')
    }
    return
  }

  if (e.button === 0 && currentTool !== 'select') {
    e.preventDefault()
    isDrawing = true
    drawStartTime = Date.now()
    const rect = containerRef.value?.getBoundingClientRect()
    if (rect) {
      const canvasPoint = viewport.screenToCanvas(e.clientX - rect.left - 24, e.clientY - rect.top - 24)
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

    const canvas = (engine as any).canvas
    if (canvas && typeof canvas.relativePan === 'function') {
      canvas.relativePan(new fabric.Point(dx, dy))
      
      const vpt = canvas.viewportTransform || [1, 0, 0, 1, 0, 0]
      viewport.loadState({
        zoom: canvas.getZoom(),
        offsetX: vpt[4],
        offsetY: vpt[5]
      })
      
      rulerOffsetX.value = -viewport.offsetX
      rulerOffsetY.value = -viewport.offsetY
    } else {
      viewport.pan(dx, dy)
      engine.render(viewport)

      rulerOffsetX.value = -viewport.offsetX
      rulerOffsetY.value = -viewport.offsetY
    }

    lastMouseX = e.clientX
    lastMouseY = e.clientY
  }

  if (isDrawing && currentTool !== 'select') {
    const rect = containerRef.value?.getBoundingClientRect()
    if (rect) {
      const canvasPoint = viewport.screenToCanvas(e.clientX - rect.left - 24, e.clientY - rect.top - 24)
      if (canvasPoint) {
        const width = Math.abs(canvasPoint.x - drawStartX)
        const height = Math.abs(canvasPoint.y - drawStartY)
        
        const canvas = (engine as any).canvas
        if (canvas) {
          canvas.forEachObject((obj: fabric.Object) => {
            if ((obj as any).isPreview) {
              canvas.remove(obj)
            }
          })
          
          if (width > 5 && height > 5) {
            let previewObj: fabric.Object
            switch (currentTool) {
              case 'rectangle':
                previewObj = new fabric.Rect({
                  left: Math.min(drawStartX, canvasPoint.x),
                  top: Math.min(drawStartY, canvasPoint.y),
                  width,
                  height,
                  fill: 'rgba(59, 130, 246, 0.3)',
                  stroke: '#3b82f6',
                  strokeWidth: 1,
                  opacity: 0.6,
                  selectable: false,
                })
                break
              case 'circle':
                previewObj = new fabric.Ellipse({
                  left: Math.min(drawStartX, canvasPoint.x),
                  top: Math.min(drawStartY, canvasPoint.y),
                  rx: width / 2,
                  ry: height / 2,
                  fill: 'rgba(59, 130, 246, 0.3)',
                  stroke: '#3b82f6',
                  strokeWidth: 1,
                  opacity: 0.6,
                  selectable: false,
                })
                break
              case 'text':
                previewObj = new fabric.Rect({
                  left: Math.min(drawStartX, canvasPoint.x),
                  top: Math.min(drawStartY, canvasPoint.y),
                  width,
                  height: Math.max(height, 40),
                  fill: 'rgba(59, 130, 246, 0.3)',
                  stroke: '#3b82f6',
                  strokeWidth: 1,
                  opacity: 0.6,
                  selectable: false,
                })
                break
              default:
                return
            }
            ;(previewObj as any).isPreview = true
            canvas.add(previewObj)
            canvas.renderAll()
          }
        }
      }
    }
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
      const canvasPoint = viewport?.screenToCanvas(e.clientX - rect.left - 24, e.clientY - rect.top - 24)
      if (canvasPoint) {
        const width = Math.abs(canvasPoint.x - drawStartX)
        const height = Math.abs(canvasPoint.y - drawStartY)
        const drawDuration = Date.now() - drawStartTime
        
        let element: Element | null = null
        
        switch (currentTool) {
          case 'rectangle':
            if (width > 5 && height > 5) {
              element = ElementRegistry.createRectangle({
                x: Math.min(drawStartX, canvasPoint.x),
                y: Math.min(drawStartY, canvasPoint.y),
                width,
                height,
              })
            }
            break
          case 'circle':
            if (width > 5 && height > 5) {
              element = ElementRegistry.createCircle({
                x: Math.min(drawStartX, canvasPoint.x),
                y: Math.min(drawStartY, canvasPoint.y),
                width,
                height,
              })
            }
            break
          case 'text':
            if (width > 5 && height > 5) {
              element = ElementRegistry.createText({
                x: Math.min(drawStartX, canvasPoint.x),
                y: Math.min(drawStartY, canvasPoint.y),
                width,
                height: Math.max(height, 40),
              })
            } else if (drawDuration < 200) {
              element = ElementRegistry.createText({
                x: drawStartX,
                y: drawStartY,
                width: 200,
                height: 40,
              })
            }
            break
          default:
            return
        }
        
        if (element) {
          engine?.addElement(element)
          emit('elementAdd', element)
        }
      }
    }
    
    const canvas = (engine as any).canvas
    if (canvas) {
      canvas.forEachObject((obj: fabric.Object) => {
        if ((obj as any).isPreview) {
          canvas.remove(obj)
        }
      })
      canvas.renderAll()
    }
    
    setTool('select')
  }
}

const handleMouseLeave = () => {
  if (isPanning) {
    isPanning = false
  }
  
  if (isDrawing && engine) {
    isDrawing = false
    const canvas = (engine as any).canvas
    if (canvas) {
      canvas.forEachObject((obj: fabric.Object) => {
        if ((obj as any).isPreview) {
          canvas.remove(obj)
        }
      })
      canvas.renderAll()
    }
  }
  
  updateCursor()
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (!viewport || !engine) return

  if (e.code === 'Space') {
    isSpacePressed = true
    if (!isPanning) {
      containerRef.value?.style.setProperty('cursor', 'grab')
      canvasRef.value?.style.setProperty('cursor', 'grab')
      const fabricCanvas = (engine as any).canvas
      if (fabricCanvas) {
        fabricCanvas.defaultCursor = 'grab'
        fabricCanvas.setCursor('grab')
      }
    }
  }

  if (e.code === 'Equal' || e.code === 'NumpadAdd') {
    e.preventDefault()
    viewport.zoomBy(1.2)
    engine.render(viewport)
    emit('viewportChange', viewport.zoom)
  }

  if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
    e.preventDefault()
    viewport.zoomBy(1 / 1.2)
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

  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyA') {
    e.preventDefault()
    const canvas = (engine as any).canvas
    if (canvas) {
      const objects = canvas.getObjects().filter((obj: fabric.Object) => obj.type !== 'line')
      if (objects.length > 0) {
        const selection = new fabric.ActiveSelection(objects, { canvas: canvas })
        canvas.setActiveObject(selection)
        canvas.renderAll()
      }
    }
  }

  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyI') {
    e.preventDefault()
    const canvas = (engine as any).canvas
    if (canvas) {
      const activeObject = canvas.getActiveObject()
      const allObjects = canvas.getObjects().filter((obj: fabric.Object) => obj.type !== 'line')
      
      if (activeObject && activeObject.type === 'activeSelection') {
        const selectedIds = new Set((activeObject as fabric.ActiveSelection).getObjects().map((obj: fabric.Object) => (obj as any).matrixElementId))
        const unselectedObjects = allObjects.filter((obj: fabric.Object) => {
          const id = (obj as any).matrixElementId
          return !selectedIds.has(id)
        })
        if (unselectedObjects.length > 0) {
          canvas.setActiveObject(new fabric.ActiveSelection(unselectedObjects, { canvas: canvas }))
          canvas.renderAll()
        }
      }
    }
  }

  if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    switch (e.code) {
      case 'KeyR':
        e.preventDefault()
        setTool('rectangle')
        break
      case 'KeyC':
        e.preventDefault()
        setTool('circle')
        break
      case 'KeyT':
        e.preventDefault()
        setTool('text')
        break
      case 'KeyI':
        e.preventDefault()
        setTool('image')
        break
      case 'KeyV':
        e.preventDefault()
        setTool('select')
        break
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

    await engine.addElement(element)
    emit('elementAdd', element)
    
    URL.revokeObjectURL(img.src)
  } catch (error) {
    console.error('Failed to upload image:', error)
  }
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    uploadImage(file)
    target.value = ''
  }
  setTool('select')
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

  if (scrollState.rafId !== 0) {
    cancelAnimationFrame(scrollState.rafId)
  }
  if (scrollState.zoomRafId !== 0) {
    cancelAnimationFrame(scrollState.zoomRafId)
  }

  engine?.destroy()
})

watch(
  () => props.document,
  async (newDoc) => {
    await engine?.loadDocument(newDoc)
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

.canvas-content {
  position: absolute;
  top: 24px;
  left: 24px;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.canvas {
  display: block;
  background: #e8e9ea;
  cursor: crosshair;
}

.file-input {
  display: none;
}
</style>
