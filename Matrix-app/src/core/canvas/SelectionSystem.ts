import * as fabric from 'fabric'

type SelectionMode = 'none' | 'single' | 'multi' | 'append' | 'remove' | 'rect'

interface IRect {
  left: number
  top: number
  width: number
  height: number
  rx?: number
  ry?: number
}

interface SelectionState {
  selectedIds: Set<string>
  lastSelectedId: string | undefined
  selrect: { x1: number; y1: number; x2: number; y2: number } | null
  selectionMode: SelectionMode
  isSelecting: boolean
  shouldStartSelection: boolean
  hoverId: string | undefined
  selectionStartX: number
  selectionStartY: number
}

class SelectionUtils {
  static getDistance(point1: { x: number; y: number }, point2: { x: number; y: number }): number {
    return Math.sqrt(
      Math.pow(point1.x - point2.x, 2) +
      Math.pow(point1.y - point2.y, 2)
    )
  }

  static rectIntersects(rect1: IRect, rect2: IRect): boolean {
    return !(
      rect1.left + rect1.width < rect2.left ||
      rect1.left > rect2.left + rect2.width ||
      rect1.top + rect1.height < rect2.top ||
      rect1.top > rect2.top + rect2.height
    )
  }

  static getBoundingRect(objects: fabric.Object[]): IRect {
    if (objects.length === 0) {
      return { left: 0, top: 0, width: 0, height: 0, rx: 0, ry: 0 }
    }

    let minX = Infinity, minY = Infinity
    let maxX = -Infinity, maxY = -Infinity

    for (const obj of objects) {
      const bounds = obj.getBoundingRect()
      minX = Math.min(minX, bounds.left)
      minY = Math.min(minY, bounds.top)
      maxX = Math.max(maxX, bounds.left + bounds.width)
      maxY = Math.max(maxY, bounds.top + bounds.height)
    }

    return {
      left: minX,
      top: minY,
      width: maxX - minX,
      height: maxY - minY,
      rx: 0,
      ry: 0
    }
  }
}

export class SelectionSystem {
  private canvas: fabric.Canvas
  private state: SelectionState
  private selectionChangeListeners: ((selectedIds: string[]) => void)[] = []
  private hoverStateListeners: ((hoverId: string | undefined) => void)[] = []
  private selectionBuffer: Set<string> = new Set()
  private lastSelectionTime = 0
  private SELECTION_BUFFER_TIME = 100
  private DRAG_THRESHOLD = 5

  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas
    this.state = {
      selectedIds: new Set(),
      lastSelectedId: undefined,
      selrect: null,
      selectionMode: 'none',
      isSelecting: false,
      shouldStartSelection: true,
      hoverId: undefined,
      selectionStartX: 0,
      selectionStartY: 0
    }
  }

  selectShape(id: string, mode: 'toggle' | 'single' = 'single'): void {
    this.clearSelectionVisual()
    
    if (mode === 'toggle' && this.state.selectedIds.has(id)) {
      this.state.selectedIds.delete(id)
    } else {
      this.state.selectedIds.clear()
      this.state.selectedIds.add(id)
      this.state.lastSelectedId = id
    }
    
    this.updateSelectionVisual()
    this.notifySelectionChange()
  }

  selectShapes(ids: string[], mode: SelectionMode = 'rect'): void {
    this.clearSelectionVisual()
    
    switch (mode) {
      case 'rect':
        this.state.selectedIds = new Set(ids)
        break
      case 'append':
        ids.forEach(id => this.state.selectedIds.add(id))
        break
      case 'remove':
        ids.forEach(id => this.state.selectedIds.delete(id))
        break
      case 'multi':
        const newSet = new Set(this.state.selectedIds)
        ids.forEach(id => newSet.add(id))
        this.state.selectedIds = newSet
        break
    }
    
    if (ids.length > 0) {
      this.state.lastSelectedId = ids[ids.length - 1]
    }
    
    this.updateSelectionVisual()
    this.notifySelectionChange()
  }

  selectAll(): void {
    const objects = this.getSelectableObjects()
    const ids = objects.map(obj => (obj as any).matrixElementId).filter((id): id is string => !!id)
    this.selectShapes(ids, 'rect')
  }

  invertSelection(): void {
    const objects = this.getSelectableObjects()
    const allIds = objects.map(obj => (obj as any).matrixElementId).filter((id): id is string => !!id)
    const currentIds = Array.from(this.state.selectedIds)
    
    const invertedIds = allIds.filter(id => !currentIds.includes(id))
    this.selectShapes(invertedIds, 'rect')
  }

  clearSelection(): void {
    this.clearCanvasSelectionRect()
    this.state.isSelecting = false
    this.clearSelectionVisual()
    this.state.selectedIds.clear()
    this.state.lastSelectedId = undefined
    this.state.selectionMode = 'none'
    this.canvas.requestRenderAll()
    this.notifySelectionChange()
  }

  toggleSelection(id: string): void {
    this.clearSelectionVisual()
    
    if (this.state.selectedIds.has(id)) {
      this.state.selectedIds.delete(id)
    } else {
      this.state.selectedIds.add(id)
      this.state.lastSelectedId = id
    }
    
    this.updateSelectionVisual()
    this.notifySelectionChange()
  }

  private getSelectableObjects(): fabric.Object[] {
    return this.canvas.getObjects()
      .filter(obj => obj.type !== 'line')
      .filter(obj => !this.isObjectBlockedOrHidden(obj))
  }

  private isObjectBlockedOrHidden(obj: fabric.Object): boolean {
    const elementId = (obj as any).matrixElementId as string | undefined
    if (!elementId) return false
    
    const isBlocked = (obj as any).blocked || false
    
    let parent = obj.parent as fabric.Object | null | undefined
    while (parent) {
      if ((parent as any).hidden) {
        return true
      }
      parent = parent.parent
    }
    
    return isBlocked
  }

  shiftSelectShape(id: string): void {
    if (this.state.selectedIds.size === 0 || !this.state.lastSelectedId) {
      this.selectShape(id)
      return
    }

    const objects = this.getSelectableObjects()
    const allIds = objects.map(obj => (obj as any).matrixElementId).filter((id): id is string => !!id)
    
    const startIndex = allIds.indexOf(this.state.lastSelectedId)
    const endIndex = allIds.indexOf(id)
    
    if (startIndex === -1 || endIndex === -1) return
    
    const rangeIds = startIndex < endIndex
      ? allIds.slice(startIndex, endIndex + 1)
      : allIds.slice(endIndex, startIndex + 1)
    
    this.selectShapes(rangeIds, 'multi')
  }

  startAreaSelection(x: number, y: number, mode: SelectionMode = 'rect'): void {
    this.state.selectionMode = mode
    this.state.isSelecting = true
    
    if (mode === 'rect') {
      this.clearSelection()
    }
    
    this.state.selrect = {
      x1: x,
      y1: y,
      x2: x,
      y2: y
    }
  }

  updateAreaSelection(currentX: number, currentY: number): void {
    if (!this.state.selrect) return
    
    const distance = SelectionUtils.getDistance(
      { x: this.state.selrect.x1, y: this.state.selrect.y1 },
      { x: currentX, y: currentY }
    )
    
    const zoom = this.canvas.getZoom() || 1
    const threshold = this.DRAG_THRESHOLD / zoom
    
    if (distance < threshold) {
      return
    }
    
    this.state.selrect.x2 = currentX
    this.state.selrect.y2 = currentY
    
    const now = Date.now()
    if (now - this.lastSelectionTime > this.SELECTION_BUFFER_TIME) {
      this.updateSelectionFromRect()
      this.lastSelectionTime = now
    }
    
    this.renderSelectionRect()
  }

  private updateSelectionFromRect(): void {
    if (!this.state.selrect || !this.state.isSelecting) return
    
    const { x1, y1, x2, y2 } = this.state.selrect
    const selRect: IRect = {
      left: Math.min(x1, x2),
      top: Math.min(y1, y2),
      width: Math.abs(x2 - x1),
      height: Math.abs(y2 - y1),
      rx: 0,
      ry: 0
    }
    
    const objects = this.getSelectableObjects()
    const ids: string[] = []
    
    for (const obj of objects) {
      const bounds = obj.getBoundingRect()
      const objRect: IRect = {
        left: bounds.left,
        top: bounds.top,
        width: bounds.width,
        height: bounds.height
      }
      if (SelectionUtils.rectIntersects(objRect, selRect)) {
        const id = (obj as any).matrixElementId
        if (id) {
          ids.push(id)
        }
      }
    }
    
    switch (this.state.selectionMode) {
      case 'rect':
        this.selectionBuffer = new Set(ids)
        break
      case 'append':
        const unionSet = new Set([...this.state.selectedIds, ...ids])
        this.selectionBuffer = unionSet
        break
      case 'remove':
        const diffSet = new Set(this.state.selectedIds)
        ids.forEach(id => diffSet.delete(id))
        this.selectionBuffer = diffSet
        break
    }
  }

  endAreaSelection(): void {
    if (this.state.isSelecting && this.state.selrect) {
      this.updateSelectionFromRect()
      
      this.state.selectedIds = new Set(this.selectionBuffer)
      if (this.selectionBuffer.size > 0) {
        this.state.lastSelectedId = Array.from(this.selectionBuffer)[this.selectionBuffer.size - 1]
      }
      
      this.updateSelectionVisual()
      this.notifySelectionChange()
    }
    
    this.clearCanvasSelectionRect()
    this.state.selrect = null
    this.state.isSelecting = false
    this.canvas.renderAll()
  }

  private renderSelectionRect(): void {
    const ctx = this.canvas.contextTop
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    
    if (!this.state.selrect) return
    
    const { x1, y1, x2, y2 } = this.state.selrect
    const x = Math.min(x1, x2)
    const y = Math.min(y1, y2)
    const width = Math.abs(x2 - x1)
    const height = Math.abs(y2 - y1)
    
    ctx.setLineDash([5, 5])
    ctx.strokeStyle = '#3b82f6'
    ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'
    ctx.fillRect(x, y, width, height)
    ctx.strokeRect(x, y, width, height)
  }

  private clearCanvasSelectionRect(): void {
    if (this.canvas.contextTop) {
      this.canvas.contextTop.clearRect(0, 0, this.canvas.width, this.canvas.height)
    }
  }

  updateHoverState(target: fabric.Object | undefined): void {
    const prevHoverId = this.state.hoverId
    const newHoverId = target ? (target as any).matrixElementId as string | undefined : undefined
    
    if (prevHoverId !== newHoverId) {
      this.state.hoverId = newHoverId
      this.notifyHoverChange(newHoverId)
      this.updateCursor()
    }
  }

  private updateCursor(): void {
    const { hoverId, selectedIds } = this.state
    
    if (hoverId && selectedIds.has(hoverId)) {
      this.canvas.setCursor('move')
    } else if (hoverId) {
      this.canvas.setCursor('pointer')
    } else {
      this.canvas.setCursor('default')
    }
  }

  private updateSelectionVisual(): void {
    const objects = this.canvas.getObjects()
    
    for (const obj of objects) {
      const elementId = (obj as any).matrixElementId as string | undefined
      if (!elementId) continue
      
      const isSelected = this.state.selectedIds.has(elementId)
      
      obj.set({
        hasControls: isSelected,
        hasBorders: isSelected,
        borderColor: isSelected ? '#3b82f6' : 'rgba(255,255,255,0.5)',
        cornerColor: '#3b82f6',
        cornerStrokeColor: '#fff',
        transparentCorners: false
      })
    }
  }

  private clearSelectionVisual(): void {
    const objects = this.canvas.getObjects()
    
    for (const obj of objects) {
      obj.set({
        hasControls: false,
        hasBorders: false,
        borderColor: 'rgba(255,255,255,0.5)',
        cornerColor: '#3b82f6',
        cornerStrokeColor: '#fff',
        transparentCorners: false
      })
    }
  }

  private notifySelectionChange(): void {
    const selectedIds = Array.from(this.state.selectedIds)
    for (const listener of this.selectionChangeListeners) {
      listener(selectedIds)
    }
  }

  private notifyHoverChange(hoverId: string | undefined): void {
    for (const listener of this.hoverStateListeners) {
      listener(hoverId)
    }
  }

  onSelectionChange(callback: (selectedIds: string[]) => void): void {
    this.selectionChangeListeners.push(callback)
  }

  setOnSelectionChange(callback: (selectedIds: string[]) => void): void {
    this.selectionChangeListeners.push(callback)
  }

  onHoverStateChange(callback: (hoverId: string | undefined) => void): void {
    this.hoverStateListeners.push(callback)
  }

  getSelectedIds(): string[] {
    return Array.from(this.state.selectedIds)
  }

  getSelectedCount(): number {
    return this.state.selectedIds.size
  }

  getLastSelectedId(): string | undefined {
    return this.state.lastSelectedId
  }

  getSelectionMode(): SelectionMode {
    return this.state.selectionMode
  }

  setIsSelecting(value: boolean): void {
    this.state.isSelecting = value
  }

  getIsSelecting(): boolean {
    return this.state.isSelecting
  }

  setShouldStartSelection(value: boolean): void {
    this.state.shouldStartSelection = value
  }

  getShouldStartSelection(): boolean {
    return this.state.shouldStartSelection
  }

  setSelectionStart(x: number, y: number): void {
    this.state.selectionStartX = x
    this.state.selectionStartY = y
  }

  getSelectionStartX(): number {
    return this.state.selectionStartX
  }

  getSelectionStartY(): number {
    return this.state.selectionStartY
  }

  toggleFocusMode(): void {
    if (this.state.selectedIds.size === 0) return
    
    const objects = this.getSelectableObjects()
    const selectedObjects = objects.filter(obj => {
      const id = (obj as any).matrixElementId
      return id && this.state.selectedIds.has(id)
    })
    
    if (selectedObjects.length === 0) return
    
    const bounds = SelectionUtils.getBoundingRect(selectedObjects)
    const padding = 50
    
    const canvasWidth = this.canvas.width
    const canvasHeight = this.canvas.height
    
    const scaleX = canvasWidth / (bounds.width + padding * 2)
    const scaleY = canvasHeight / (bounds.height + padding * 2)
    const zoom = Math.min(scaleX, scaleY, 2.0)
    
    this.canvas.setZoom(zoom)
    
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    
    const viewportCenterX = canvasWidth / 2
    const viewportCenterY = canvasHeight / 2
    
    const panX = viewportCenterX - centerX * zoom
    const panY = viewportCenterY - centerY * zoom
    
    this.canvas.setViewportTransform([zoom, 0, 0, zoom, panX, panY])
    this.canvas.requestRenderAll()
  }

  static create(canvas: fabric.Canvas): SelectionSystem {
    return new SelectionSystem(canvas)
  }
}