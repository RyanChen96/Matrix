import * as fabric from 'fabric'
import type { Viewport } from './Viewport'

export class VisualRenderer {
  private canvas: fabric.Canvas
  private rulersVisible = true
  private guides: { x: number; y: number; id: string }[] = []

  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas
  }

  render(viewport: Viewport): void {
    this.canvas.setZoom(viewport.zoom)
    this.canvas.absolutePan(new fabric.Point(viewport.offsetX, viewport.offsetY))
    this.canvas.requestRenderAll()
  }

  resize(width: number, height: number): void {
    this.canvas.setWidth(width)
    this.canvas.setHeight(height)
  }

  showRulers(): void {
    this.rulersVisible = true
    this.renderRulers()
  }

  hideRulers(): void {
    this.rulersVisible = false
    this.clearRulers()
  }

  toggleRulers(): void {
    if (this.rulersVisible) {
      this.hideRulers()
    } else {
      this.showRulers()
    }
  }

  addGuide(x: number, y: number): string {
    const id = `guide-${Date.now()}`
    this.guides.push({ x, y, id })
    this.renderGuides()
    return id
  }

  removeGuide(id: string): void {
    this.guides = this.guides.filter(g => g.id !== id)
    this.renderGuides()
  }

  clearGuides(): void {
    this.guides = []
    this.renderGuides()
  }

  private renderRulers(): void {
    if (!this.rulersVisible) return
    
    const ctx = this.canvas.contextTop
    const zoom = this.canvas.getZoom()
    const viewportTransform = this.canvas.viewportTransform || [1, 0, 0, 1, 0, 0]
    const pan = { x: viewportTransform[4], y: viewportTransform[5] }
    
    const rulerWidth = 20
    const rulerHeight = 20
    
    ctx.fillStyle = '#f1f5f9'
    ctx.fillRect(0, 0, this.canvas.width, rulerHeight)
    ctx.fillRect(0, 0, rulerWidth, this.canvas.height)
    
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 1
    
    ctx.beginPath()
    ctx.moveTo(0, rulerHeight)
    ctx.lineTo(this.canvas.width, rulerHeight)
    ctx.stroke()
    
    ctx.beginPath()
    ctx.moveTo(rulerWidth, 0)
    ctx.lineTo(rulerWidth, this.canvas.height)
    ctx.stroke()
    
    ctx.fillStyle = '#94a3b8'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    
    const unit = this.getUnit(zoom)
    const step = this.getStep(zoom)
    
    for (let x = -pan.x % step; x < this.canvas.width; x += step) {
      const worldX = (x + pan.x) / zoom
      const label = Math.round(worldX / unit) * unit
      
      ctx.beginPath()
      ctx.moveTo(x + rulerWidth, rulerHeight - 4)
      ctx.lineTo(x + rulerWidth, rulerHeight)
      ctx.stroke()
      
      ctx.fillText(label.toString(), x + rulerWidth + 2, 2)
    }
    
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    
    for (let y = -pan.y % step; y < this.canvas.height; y += step) {
      const worldY = (y + pan.y) / zoom
      const label = Math.round(worldY / unit) * unit
      
      ctx.beginPath()
      ctx.moveTo(rulerWidth - 4, y + rulerHeight)
      ctx.lineTo(rulerWidth, y + rulerHeight)
      ctx.stroke()
      
      ctx.fillText(label.toString(), rulerWidth - 2, y + rulerHeight + 2)
    }
  }

  private clearRulers(): void {
    const ctx = this.canvas.contextTop
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private renderGuides(): void {
    this.clearGuidesFromCanvas()
    
    const ctx = this.canvas.contextTop
    const zoom = this.canvas.getZoom()
    const viewportTransform = this.canvas.viewportTransform || [1, 0, 0, 1, 0, 0]
    const pan = { x: viewportTransform[4], y: viewportTransform[5] }
    
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 1
    
    for (const guide of this.guides) {
      const screenX = guide.x * zoom + pan.x
      const screenY = guide.y * zoom + pan.y
      
      if (guide.x !== undefined) {
        ctx.beginPath()
        ctx.moveTo(screenX, 0)
        ctx.lineTo(screenX, this.canvas.height)
        ctx.stroke()
      }
      
      if (guide.y !== undefined) {
        ctx.beginPath()
        ctx.moveTo(0, screenY)
        ctx.lineTo(this.canvas.width, screenY)
        ctx.stroke()
      }
    }
    
    ctx.setLineDash([])
  }

  private clearGuidesFromCanvas(): void {
    const ctx = this.canvas.contextTop
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
  }

  private getUnit(zoom: number): number {
    if (zoom >= 4) return 1
    if (zoom >= 2) return 5
    if (zoom >= 1) return 10
    if (zoom >= 0.5) return 25
    if (zoom >= 0.25) return 50
    return 100
  }

  private getStep(zoom: number): number {
    return this.getUnit(zoom) * zoom
  }

  getRulersVisible(): boolean {
    return this.rulersVisible
  }

  getGuides(): { x: number; y: number; id: string }[] {
    return [...this.guides]
  }
}