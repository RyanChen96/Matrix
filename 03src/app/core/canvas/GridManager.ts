import * as fabric from 'fabric'
import type { GridConfig } from './types'

export class GridManager {
  private canvas: fabric.Canvas
  private config: GridConfig
  private gridGroup: fabric.Group | null = null

  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas
    this.config = {
      enabled: true,
      size: 8,
      color: '#e5e7eb',
    }
    this.renderGrid()
  }

  setConfig(config: Partial<GridConfig>): void {
    this.config = { ...this.config, ...config }
    this.renderGrid()
  }

  getConfig(): GridConfig {
    return { ...this.config }
  }

  renderGrid(): void {
    if (this.gridGroup) {
      this.canvas.remove(this.gridGroup)
      this.gridGroup = null
    }

    if (!this.config.enabled) {
      return
    }

    const width = this.canvas.getWidth()
    const height = this.canvas.getHeight()
    const size = this.config.size
    const color = this.config.color

    const lines: fabric.Line[] = []

    for (let x = 0; x <= width; x += size) {
      lines.push(
        new fabric.Line([x, 0, x, height], {
          stroke: color,
          strokeWidth: 1,
          selectable: false,
          evented: false,
        })
      )
    }

    for (let y = 0; y <= height; y += size) {
      lines.push(
        new fabric.Line([0, y, width, y], {
          stroke: color,
          strokeWidth: 1,
          selectable: false,
          evented: false,
        })
      )
    }

    this.gridGroup = new fabric.Group(lines, {
      selectable: false,
      evented: false,
    })

    this.canvas.add(this.gridGroup)
    this.canvas.sendObjectToBack(this.gridGroup)
  }

  toggle(): void {
    this.config.enabled = !this.config.enabled
    this.renderGrid()
  }

  resize(_width: number, _height: number): void {
    this.renderGrid()
  }
}