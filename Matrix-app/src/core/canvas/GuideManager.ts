import * as fabric from 'fabric'
import type { Guide } from './types'

export class GuideManager {
  private canvas: fabric.Canvas
  private guides: Guide[] = []
  private guideLines: Map<string, fabric.Line> = new Map()
  private isDragging: string | null = null

  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas
    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.canvas.on('mouse:down', (options) => {
      if (!this.isDragging) return
      const target = options.target as fabric.Object | undefined
      if (target && (target as any).isGuide) {
        this.isDragging = (target as any).guideId
      }
    })

    this.canvas.on('mouse:move', (options) => {
      if (!this.isDragging) return
      const guide = this.guides.find((g) => g.id === this.isDragging)
      if (!guide) return

      const pointer = this.canvas.getPointer(options.e)
      if (guide.type === 'vertical') {
        this.updateGuidePosition(this.isDragging, pointer.x)
      } else {
        this.updateGuidePosition(this.isDragging, pointer.y)
      }
    })

    this.canvas.on('mouse:up', () => {
      this.isDragging = null
    })
  }

  addGuide(type: 'horizontal' | 'vertical', position: number): Guide {
    const guide: Guide = {
      id: crypto.randomUUID(),
      type,
      position,
    }
    this.guides.push(guide)
    this.renderGuide(guide)
    return guide
  }

  removeGuide(id: string): void {
    const index = this.guides.findIndex((g) => g.id === id)
    if (index !== -1) {
      this.guides.splice(index, 1)
      const line = this.guideLines.get(id)
      if (line) {
        this.canvas.remove(line)
        this.guideLines.delete(id)
      }
    }
  }

  updateGuidePosition(id: string, position: number): void {
    const guide = this.guides.find((g) => g.id === id)
    if (!guide) return

    guide.position = position
    const line = this.guideLines.get(id)
    if (line) {
      this.canvas.remove(line)
      this.guideLines.delete(id)
    }
    this.renderGuide(guide)
  }

  private renderGuide(guide: Guide): void {
    const width = this.canvas.getWidth()
    const height = this.canvas.getHeight()
    let line: fabric.Line

    if (guide.type === 'vertical') {
      line = new fabric.Line([guide.position, 0, guide.position, height], {
        stroke: '#3b82f6',
        strokeWidth: 1,
        strokeDashArray: [6, 4],
        selectable: true,
        hasControls: false,
        hasBorders: false,
        hoverCursor: 'col-resize',
      })
    } else {
      line = new fabric.Line([0, guide.position, width, guide.position], {
        stroke: '#3b82f6',
        strokeWidth: 1,
        strokeDashArray: [6, 4],
        selectable: true,
        hasControls: false,
        hasBorders: false,
        hoverCursor: 'row-resize',
      })
    }

    ;(line as any).isGuide = true
    ;(line as any).guideId = guide.id

    this.canvas.add(line)
    this.guideLines.set(guide.id, line)
    this.canvas.sendObjectToBack(line)
  }

  getGuides(): Guide[] {
    return [...this.guides]
  }

  clearGuides(): void {
    this.guideLines.forEach((line) => {
      this.canvas.remove(line)
    })
    this.guideLines.clear()
    this.guides = []
  }

  resize(_width: number, _height: number): void {
    this.guides.forEach((guide) => {
      const line = this.guideLines.get(guide.id)
      if (line) {
        this.canvas.remove(line)
        this.guideLines.delete(guide.id)
      }
      this.renderGuide(guide)
    })
  }
}