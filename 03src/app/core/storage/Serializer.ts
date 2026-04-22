import type { Document, Element, Guide, GridConfig, CanvasConfig } from '../document/types'
import type { 
  SerializedDocument, 
  SerializedElement, 
  SerializedGuide,
  SerializedRectangle,
  SerializedCircle,
  SerializedText,
  SerializedImage
} from './types'

export class Serializer {
  private static readonly VERSION = '1.0'

  static serialize(document: Document): SerializedDocument {
    return {
      version: Serializer.VERSION,
      name: document.name,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
      canvas: Serializer.serializeCanvas(document.canvas),
      elements: document.elements.map(Serializer.serializeElement),
      guides: document.guides.map(Serializer.serializeGuide),
      grid: Serializer.serializeGrid(document.grid),
    }
  }

  static deserialize(data: SerializedDocument): Document {
    const migrated = Serializer.migrate(data)
    
    return {
      version: migrated.version,
      name: migrated.name,
      createdAt: migrated.createdAt,
      updatedAt: migrated.updatedAt,
      canvas: Serializer.deserializeCanvas(migrated.canvas),
      elements: migrated.elements.map(Serializer.deserializeElement),
      guides: migrated.guides.map(Serializer.deserializeGuide),
      grid: Serializer.deserializeGrid(migrated.grid),
    }
  }

  static toJSON(document: Document): string {
    const serialized = Serializer.serialize(document)
    return JSON.stringify(serialized, null, 2)
  }

  static fromJSON(jsonString: string): Document {
    const data = JSON.parse(jsonString) as SerializedDocument
    return Serializer.deserialize(data)
  }

  static toBytes(document: Document): Uint8Array {
    const jsonString = Serializer.toJSON(document)
    const encoder = new TextEncoder()
    return encoder.encode(jsonString)
  }

  static fromBytes(bytes: Uint8Array): Document {
    const decoder = new TextDecoder()
    const jsonString = decoder.decode(bytes)
    return Serializer.fromJSON(jsonString)
  }

  private static serializeCanvas(canvas: CanvasConfig): SerializedDocument['canvas'] {
    return {
      width: canvas.width,
      height: canvas.height,
      background: canvas.background,
    }
  }

  private static deserializeCanvas(canvas: SerializedDocument['canvas']): CanvasConfig {
    return {
      width: canvas.width,
      height: canvas.height,
      background: canvas.background,
    }
  }

  private static serializeElement(element: Element): SerializedElement {
    switch (element.type) {
      case 'rectangle':
        return Serializer.serializeRectangle(element)
      case 'circle':
        return Serializer.serializeCircle(element)
      case 'text':
        return Serializer.serializeText(element)
      case 'image':
        return Serializer.serializeImage(element)
      default:
        throw new Error(`Unknown element type: ${(element as any).type}`)
    }
  }

  private static serializeRectangle(element: Element): SerializedRectangle {
    const rect = element as Element & { fill: string; stroke: string; strokeWidth: number; borderRadius: number }
    return {
      id: element.id,
      type: 'rectangle',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      fill: rect.fill,
      stroke: rect.stroke,
      strokeWidth: rect.strokeWidth,
      borderRadius: rect.borderRadius,
    }
  }

  private static serializeCircle(element: Element): SerializedCircle {
    const circle = element as Element & { fill: string; stroke: string; strokeWidth: number }
    return {
      id: element.id,
      type: 'circle',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      fill: circle.fill,
      stroke: circle.stroke,
      strokeWidth: circle.strokeWidth,
    }
  }

  private static serializeText(element: Element): SerializedText {
    const text = element as Element & { content: string; fontFamily: string; fontSize: number; fontWeight: 'normal' | 'bold'; fill: string; textAlign: 'left' | 'center' | 'right' }
    return {
      id: element.id,
      type: 'text',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      content: text.content,
      fontFamily: text.fontFamily,
      fontSize: text.fontSize,
      fontWeight: text.fontWeight,
      fill: text.fill,
      textAlign: text.textAlign,
    }
  }

  private static serializeImage(element: Element): SerializedImage {
    const image = element as Element & { data: Uint8Array; mimeType: string; crop?: { x: number; y: number; width: number; height: number } }
    return {
      id: element.id,
      type: 'image',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      data: Serializer.uint8ArrayToBase64(image.data),
      mimeType: image.mimeType,
      crop: image.crop,
    }
  }

  private static deserializeElement(element: SerializedElement): Element {
    switch (element.type) {
      case 'rectangle':
        return Serializer.deserializeRectangle(element)
      case 'circle':
        return Serializer.deserializeCircle(element)
      case 'text':
        return Serializer.deserializeText(element)
      case 'image':
        return Serializer.deserializeImage(element)
      default:
        throw new Error(`Unknown element type: ${(element as any).type}`)
    }
  }

  private static deserializeRectangle(element: SerializedRectangle): Element {
    return {
      id: element.id,
      type: 'rectangle',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      fill: element.fill,
      stroke: element.stroke,
      strokeWidth: element.strokeWidth,
      borderRadius: element.borderRadius,
    } as Element
  }

  private static deserializeCircle(element: SerializedCircle): Element {
    return {
      id: element.id,
      type: 'circle',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      fill: element.fill,
      stroke: element.stroke,
      strokeWidth: element.strokeWidth,
    } as Element
  }

  private static deserializeText(element: SerializedText): Element {
    return {
      id: element.id,
      type: 'text',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      content: element.content,
      fontFamily: element.fontFamily,
      fontSize: element.fontSize,
      fontWeight: element.fontWeight,
      fill: element.fill,
      textAlign: element.textAlign,
    } as Element
  }

  private static deserializeImage(element: SerializedImage): Element {
    return {
      id: element.id,
      type: 'image',
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation,
      visible: element.visible,
      locked: element.locked,
      name: element.name,
      zIndex: element.zIndex,
      data: Serializer.base64ToUint8Array(element.data),
      mimeType: element.mimeType,
      crop: element.crop,
    } as Element
  }

  private static serializeGuide(guide: Guide): SerializedGuide {
    return {
      id: guide.id,
      type: guide.type,
      position: guide.position,
    }
  }

  private static deserializeGuide(guide: SerializedGuide): Guide {
    return {
      id: guide.id,
      type: guide.type,
      position: guide.position,
    }
  }

  private static serializeGrid(grid: GridConfig): SerializedDocument['grid'] {
    return {
      enabled: grid.enabled,
      size: grid.size,
      color: grid.color,
    }
  }

  private static deserializeGrid(grid: SerializedDocument['grid']): GridConfig {
    return {
      enabled: grid.enabled,
      size: grid.size,
      color: grid.color,
    }
  }

  private static uint8ArrayToBase64(data: Uint8Array): string {
    return btoa(String.fromCharCode(...data))
  }

  private static base64ToUint8Array(base64: string): Uint8Array {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes
  }

  private static migrate(data: SerializedDocument): SerializedDocument {
    if (data.version === '1.0') {
      return data
    }
    
    if (!data.version) {
      return {
        ...data,
        version: '1.0',
        elements: data.elements.map((el) => ({
          ...el,
          zIndex: (el as any).zIndex ?? 0,
        })),
      }
    }

    return data
  }
}