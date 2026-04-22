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

  setZoom(zoom: number, centerX: number = 0, centerY: number = 0): void {
    const clampedZoom = Math.max(this.minZoom, Math.min(this.maxZoom, zoom))
    const oldZoom = this._zoom

    if (oldZoom === clampedZoom) return

    const deltaZoom = clampedZoom / oldZoom
    this._offsetX = centerX - (centerX - this._offsetX) * deltaZoom
    this._offsetY = centerY - (centerY - this._offsetY) * deltaZoom
    this._zoom = clampedZoom
  }

  pan(dx: number, dy: number): void {
    this._offsetX += dx
    this._offsetY += dy
  }

  setOffset(offsetX: number, offsetY: number): void {
    this._offsetX = offsetX
    this._offsetY = offsetY
  }

  screenToCanvas(x: number, y: number): { x: number; y: number } {
    return {
      x: (x - this._offsetX) / this._zoom,
      y: (y - this._offsetY) / this._zoom,
    }
  }

  canvasToScreen(x: number, y: number): { x: number; y: number } {
    return {
      x: x * this._zoom + this._offsetX,
      y: y * this._zoom + this._offsetY,
    }
  }

  fitToContent(
    contentWidth: number,
    contentHeight: number,
    canvasWidth: number,
    canvasHeight: number,
    padding: number = 50
  ): void {
    const scaleX = (canvasWidth - padding * 2) / contentWidth
    const scaleY = (canvasHeight - padding * 2) / contentHeight
    const zoom = Math.min(scaleX, scaleY, 1)

    this._zoom = zoom
    this._offsetX = (canvasWidth - contentWidth * zoom) / 2
    this._offsetY = (canvasHeight - contentHeight * zoom) / 2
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