import * as fabric from 'fabric'
import type { SnapConfig, Guide, GridConfig } from './types'

export class SnapManager {
  private canvas: fabric.Canvas
  private config: SnapConfig
  private guides: Guide[] = []
  private gridConfig: GridConfig = {
    enabled: true,
    size: 8,
    color: '#e5e7eb',
  }

  constructor(canvas: fabric.Canvas) {
    this.canvas = canvas
    this.config = {
      enabled: true,
      snapToGrid: true,
      snapToGuides: true,
      snapToElements: true,
      snapThreshold: 5,
    }
    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    this.canvas.on('object:moving', (options) => {
      if (!this.config.enabled) return
      const target = options.target as fabric.Object | undefined
      if (!target) return
      this.snapObject(target)
    })

    this.canvas.on('object:scaling', (options) => {
      if (!this.config.enabled) return
      const target = options.target as fabric.Object | undefined
      if (!target) return
      this.snapObject(target)
    })

    this.canvas.on('object:rotating', (options) => {
      if (!this.config.enabled) return
      const target = options.target as fabric.Object | undefined
      if (!target) return
      this.snapObject(target)
    })
  }

  setConfig(config: Partial<SnapConfig>): void {
    this.config = { ...this.config, ...config }
  }

  getConfig(): SnapConfig {
    return { ...this.config }
  }

  setGuides(guides: Guide[]): void {
    this.guides = guides
  }

  setGridConfig(config: GridConfig): void {
    this.gridConfig = config
  }

  private snapObject(obj: fabric.Object): void {
    let newLeft = obj.left ?? 0
    let newTop = obj.top ?? 0
    let newWidth = obj.width ?? 0
    let newHeight = obj.height ?? 0
    let newAngle = obj.angle ?? 0

    if (this.config.snapToGrid && this.gridConfig.enabled) {
      const gridSize = this.gridConfig.size
      newLeft = Math.round(newLeft / gridSize) * gridSize
      newTop = Math.round(newTop / gridSize) * gridSize
      newWidth = Math.round(newWidth / gridSize) * gridSize
      newHeight = Math.round(newHeight / gridSize) * gridSize
    }

    if (this.config.snapToGuides) {
      const threshold = this.config.snapThreshold

      this.guides.forEach((guide) => {
        if (guide.type === 'vertical') {
          if (Math.abs(newLeft - guide.position) < threshold) {
            newLeft = guide.position
          }
          if (Math.abs(newLeft + newWidth - guide.position) < threshold) {
            newLeft = guide.position - newWidth
          }
          if (Math.abs(newLeft + newWidth / 2 - guide.position) < threshold) {
            newLeft = guide.position - newWidth / 2
          }
        } else {
          if (Math.abs(newTop - guide.position) < threshold) {
            newTop = guide.position
          }
          if (Math.abs(newTop + newHeight - guide.position) < threshold) {
            newTop = guide.position - newHeight
          }
          if (Math.abs(newTop + newHeight / 2 - guide.position) < threshold) {
            newTop = guide.position - newHeight / 2
          }
        }
      })
    }

    if (this.config.snapToElements) {
      const threshold = this.config.snapThreshold
      const objects = this.canvas.getObjects()

      objects.forEach((other: fabric.Object) => {
        if (other === obj || !other.visible) return

        const otherLeft = other.left ?? 0
        const otherTop = other.top ?? 0
        const otherWidth = other.width ?? 0
        const otherHeight = other.height ?? 0

        if (Math.abs(newLeft - otherLeft) < threshold) {
          newLeft = otherLeft
        }
        if (Math.abs(newLeft + newWidth - otherLeft) < threshold) {
          newLeft = otherLeft - newWidth
        }
        if (Math.abs(newLeft - (otherLeft + otherWidth)) < threshold) {
          newLeft = otherLeft + otherWidth
        }
        if (Math.abs(newLeft + newWidth - (otherLeft + otherWidth)) < threshold) {
          newLeft = otherLeft + otherWidth - newWidth
        }

        if (Math.abs(newTop - otherTop) < threshold) {
          newTop = otherTop
        }
        if (Math.abs(newTop + newHeight - otherTop) < threshold) {
          newTop = otherTop - newHeight
        }
        if (Math.abs(newTop - (otherTop + otherHeight)) < threshold) {
          newTop = otherTop + otherHeight
        }
        if (Math.abs(newTop + newHeight - (otherTop + otherHeight)) < threshold) {
          newTop = otherTop + otherHeight - newHeight
        }

        if (Math.abs(newLeft + newWidth / 2 - (otherLeft + otherWidth / 2)) < threshold) {
          newLeft = otherLeft + otherWidth / 2 - newWidth / 2
        }
        if (Math.abs(newTop + newHeight / 2 - (otherTop + otherHeight / 2)) < threshold) {
          newTop = otherTop + otherHeight / 2 - newHeight / 2
        }
      })
    }

    if (this.config.enabled) {
      obj.set({
        left: newLeft,
        top: newTop,
        width: newWidth,
        height: newHeight,
        angle: Math.round(newAngle / 15) * 15,
      })
    }
  }

  toggle(): void {
    this.config.enabled = !this.config.enabled
  }
}