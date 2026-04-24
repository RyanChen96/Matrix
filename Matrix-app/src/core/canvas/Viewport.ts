import type { ViewportState } from './types'

export class Viewport {
  private _zoom: number = 1
  private _offsetX: number = 0
  private _offsetY: number = 0

  private readonly minZoom: number = 0.1
  private readonly maxZoom: number = 64

  get zoom(): number {
    return this._zoom
  }

  get offsetX(): number {
    return this._offsetX
  }

  get offsetY(): number {
    return this._offsetY
  }

  setViewportSize(_width: number, _height: number): void {
  }

  setZoom(newZoom: number, centerX: number = 0, centerY: number = 0): void {
    const clampedZoom = Math.max(this.minZoom, Math.min(this.maxZoom, newZoom))

    if (Math.abs(this._zoom - clampedZoom) < 0.0001) return

    const worldX = (centerX - this._offsetX) / this._zoom
    const worldY = (centerY - this._offsetY) / this._zoom

    this._zoom = clampedZoom

    this._offsetX = centerX - worldX * clampedZoom
    this._offsetY = centerY - worldY * clampedZoom
  }

  zoomBy(factor: number, centerX: number = 0, centerY: number = 0): void {
    const newZoom = this._zoom * factor
    this.setZoom(newZoom, centerX, centerY)
  }

  pan(dx: number, dy: number): void {
    this._offsetX += dx
    this._offsetY += dy
  }

  screenToCanvas(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: (screenX - this._offsetX) / this._zoom,
      y: (screenY - this._offsetY) / this._zoom,
    }
  }

  canvasToScreen(canvasX: number, canvasY: number): { x: number; y: number } {
    return {
      x: canvasX * this._zoom + this._offsetX,
      y: canvasY * this._zoom + this._offsetY,
    }
  }

  fitToContent(
    contentWidth: number,
    contentHeight: number,
    padding: number = 50
  ): void {
    const vportWidth = 800
    const vportHeight = 600

    const scaleX = (vportWidth - padding * 2) / contentWidth
    const scaleY = (vportHeight - padding * 2) / contentHeight
    const zoom = Math.min(scaleX, scaleY, 1)

    this._zoom = zoom
    this._offsetX = padding
    this._offsetY = padding
  }

  reset(): void {
    this._zoom = 1
    this._offsetX = 0
    this._offsetY = 0
  }

  getState(): ViewportState {
    return {
      zoom: this._zoom,
      offsetX: this._offsetX,
      offsetY: this._offsetY,
    }
  }

  loadState(state: ViewportState): void {
    this._zoom = state.zoom
    this._offsetX = state.offsetX
    this._offsetY = state.offsetY
  }
}
