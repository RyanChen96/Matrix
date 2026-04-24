export interface StorageConfig {
  autoSaveEnabled: boolean
  autoSaveInterval: number
  maxHistory: number
  fileExtension: string
}

export interface SerializedDocument {
  version: string
  name: string
  createdAt: number
  updatedAt: number
  canvas: {
    width: number
    height: number
    background: string
  }
  elements: SerializedElement[]
  guides: SerializedGuide[]
  grid: {
    enabled: boolean
    size: number
    color: string
  }
}

export type SerializedElementType = 'rectangle' | 'circle' | 'text' | 'image'

export interface SerializedBaseElement {
  id: string
  type: SerializedElementType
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

export interface SerializedRectangle extends SerializedBaseElement {
  type: 'rectangle'
  fill: string
  stroke: string
  strokeWidth: number
  borderRadius: number
}

export interface SerializedCircle extends SerializedBaseElement {
  type: 'circle'
  fill: string
  stroke: string
  strokeWidth: number
}

export interface SerializedText extends SerializedBaseElement {
  type: 'text'
  content: string
  fontFamily: string
  fontSize: number
  fontWeight: 'normal' | 'bold'
  fill: string
  textAlign: 'left' | 'center' | 'right'
}

export interface SerializedImage extends SerializedBaseElement {
  type: 'image'
  data: string
  mimeType: string
  crop?: { x: number; y: number; width: number; height: number }
}

export type SerializedElement = 
  | SerializedRectangle 
  | SerializedCircle 
  | SerializedText 
  | SerializedImage

export interface SerializedGuide {
  id: string
  type: 'horizontal' | 'vertical'
  position: number
}

export interface SaveOptions {
  path?: string
  format?: 'json' | 'binary'
}

export interface LoadOptions {
  validate?: boolean
  migrate?: boolean
}