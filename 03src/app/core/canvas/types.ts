import type { Document, Element } from '../document/types'
import type { Viewport } from './Viewport'

export interface CanvasEngine {
  render(viewport: Viewport): void
  resize(width: number, height: number): void
  getElementAtPoint(x: number, y: number, viewport: Viewport): Element | null
  getElementsInRect(rect: Rect, viewport: Viewport): Element[]
  loadDocument(doc: Document): void
  addElement(element: Element): void
  updateElement(element: Element): void
  deleteElement(id: string): void
  destroy(): void
}

export interface Renderer {
  renderElement(element: Element, ctx: CanvasRenderingContext2D): void
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Point {
  x: number
  y: number
}

export interface ViewportState {
  zoom: number
  offsetX: number
  offsetY: number
}

export interface GridConfig {
  enabled: boolean
  size: number
  color: string
}

export interface Guide {
  id: string
  type: 'horizontal' | 'vertical'
  position: number
}

export interface SnapConfig {
  enabled: boolean
  snapToGrid: boolean
  snapToGuides: boolean
  snapToElements: boolean
  snapThreshold: number
}