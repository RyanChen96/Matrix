import * as fabric from 'fabric'
import type { SelectionSystem } from './SelectionSystem'

export class EventHandlers {
  private canvas: fabric.Canvas
  private selectionSystem: SelectionSystem
  private isPanning = false
  private onElementChange?: (elementId: string, changes: Partial<{ x: number; y: number; width: number; height: number; rotation: number; text?: string }>) => void

  constructor(canvas: fabric.Canvas, selectionSystem: SelectionSystem) {
    this.canvas = canvas
    this.selectionSystem = selectionSystem
  }

  init(): void {
    this.canvas.on('object:modified', (options) => this.handleObjectModified(options))
    this.canvas.on('text:editing:exited', (options) => this.handleObjectModified(options))
    this.canvas.on('mouse:down', (options) => this.handleMouseDown(options as any))
    this.canvas.on('mouse:move', (options) => this.handleMouseMove(options as any))
    this.canvas.on('mouse:up', () => this.handleMouseUp())
    window.addEventListener('keydown', (e) => this.handleKeyDown(e))
  }

  setOnElementChange(callback: (elementId: string, changes: Partial<{ x: number; y: number; width: number; height: number; rotation: number; text?: string }>) => void): void {
    this.onElementChange = callback
  }

  private handleObjectModified(options: { target: fabric.Object | undefined }): void {
    const target = options.target
    if (!target) return
    const elementId = (target as any).matrixElementId as string | undefined
    if (elementId && this.onElementChange) {
      const changes = this.getObjectChanges(target)
      this.onElementChange(elementId, changes)
    }
  }

  private getObjectChanges(obj: fabric.Object): Partial<{ x: number; y: number; width: number; height: number; rotation: number; text?: string }> {
    const changes: Partial<{ x: number; y: number; width: number; height: number; rotation: number; text?: string }> = {
      x: obj.left ?? 0,
      y: obj.top ?? 0,
      width: obj.width ?? 0,
      height: obj.height ?? 0,
      rotation: obj.angle ?? 0
    }
    
    if (obj.type === 'textbox') {
      changes.text = (obj as fabric.Textbox).text ?? ''
    }
    
    return changes
  }

  private handleMouseDown(options: { e: MouseEvent; target?: fabric.Object }): void {
    const e = options.e
    const target = options.target
    const rect = this.canvas.upperCanvasEl.getBoundingClientRect()
    
    this.selectionSystem.setSelectionStart(
      e.clientX - rect.left,
      e.clientY - rect.top
    )

    if (target) {
      this.selectionSystem.setShouldStartSelection(false)
      const elementId = (target as any).matrixElementId as string | undefined
      if (elementId) {
        if (e.shiftKey) {
          this.selectionSystem.shiftSelectShape(elementId)
        } else if (e.ctrlKey || e.metaKey) {
          this.selectionSystem.toggleSelection(elementId)
        } else {
          this.selectionSystem.selectShape(elementId)
        }
      }
    } else {
      this.selectionSystem.setShouldStartSelection(true)
      this.selectionSystem.clearSelection()
    }
  }

  private handleMouseMove(options: { e: MouseEvent; target?: fabric.Object }): void {
    const e = options.e
    const target = options.target
    
    if (target) {
      const elementId = (target as any).matrixElementId as string | undefined
      if (elementId) {
        const selectedIds = this.selectionSystem.getSelectedIds()
        this.canvas.setCursor(selectedIds.includes(elementId) ? 'move' : 'pointer')
      }
    } else {
      this.canvas.setCursor('default')
    }

    const rect = this.canvas.upperCanvasEl.getBoundingClientRect()
    const currentX = e.clientX - rect.left
    const currentY = e.clientY - rect.top
    
    const distance = Math.sqrt(
      Math.pow(currentX - this.selectionSystem.getSelectionStartX(), 2) + 
      Math.pow(currentY - this.selectionSystem.getSelectionStartY(), 2)
    )

    if (this.selectionSystem.getShouldStartSelection() && 
        !this.selectionSystem.getIsSelecting() && 
        !this.isPanning && 
        distance > 5) {
      const targetAtStart = this.canvas.findTarget({ 
        x: this.selectionSystem.getSelectionStartX(), 
        y: this.selectionSystem.getSelectionStartY() 
      } as any)
      if (!targetAtStart) {
        this.selectionSystem.startAreaSelection(
          this.selectionSystem.getSelectionStartX(),
          this.selectionSystem.getSelectionStartY()
        )
      }
    }

    if (this.selectionSystem.getIsSelecting()) {
      this.selectionSystem.updateAreaSelection(currentX, currentY)
    }
  }

  private handleMouseUp(): void {
    this.selectionSystem.endAreaSelection()
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const selectedIds = this.selectionSystem.getSelectedIds()
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault()
      this.selectionSystem.selectAll()
    }
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
      e.preventDefault()
      this.selectionSystem.invertSelection()
    }
    
    if (e.key === 'Escape') {
      this.selectionSystem.clearSelection()
    }
    
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
      e.preventDefault()
      this.deleteSelection()
    }
  }

  private deleteSelection(): void {
    const selectedIds = this.selectionSystem.getSelectedIds()
    for (const id of selectedIds) {
      const obj = this.canvas.getObjects().find(o => (o as any).matrixElementId === id)
      if (obj) {
        this.canvas.remove(obj)
      }
    }
    this.selectionSystem.clearSelection()
  }

  destroy(): void {
    window.removeEventListener('keydown', (e) => this.handleKeyDown(e))
  }
}