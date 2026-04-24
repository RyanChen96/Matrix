export interface Document {
  version: string
  name: string
  createdAt: number
  updatedAt: number
  canvas: CanvasConfig
  elements: Element[]
  guides: Guide[]
  grid: GridConfig
}

export interface CanvasConfig {
  width: number
  height: number
  background: string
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

export type ElementType = 'rectangle' | 'circle' | 'text' | 'image'

export interface BaseElement {
  id: string
  type: ElementType
  x: number
  y: number
  width: number
  height: number
  rotation: number
  visible: boolean
  locked: boolean
  name: string
  zIndex: number
}

export interface Rectangle extends BaseElement {
  type: 'rectangle'
  fill: string
  stroke: string
  strokeWidth: number
  borderRadius: number
}

export interface Circle extends BaseElement {
  type: 'circle'
  fill: string
  stroke: string
  strokeWidth: number
}

export interface Text extends BaseElement {
  type: 'text'
  content: string
  fontFamily: string
  fontSize: number
  fontWeight: 'normal' | 'bold'
  fill: string
  textAlign: 'left' | 'center' | 'right'
}

export interface Image extends BaseElement {
  type: 'image'
  data: Uint8Array
  mimeType: string
  crop?: { x: number; y: number; width: number; height: number }
}

export type Element = Rectangle | Circle | Text | Image