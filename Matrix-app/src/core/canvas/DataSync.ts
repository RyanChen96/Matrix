import * as fabric from 'fabric'
import type { Document, Element } from '../document/types'
import { ElementConverter } from './ElementConverter'

export class DataSync {
  private canvas: fabric.Canvas
  private document: Document
  private elementConverter: ElementConverter

  constructor(canvas: fabric.Canvas, document: Document) {
    this.canvas = canvas
    this.document = document
    this.elementConverter = new ElementConverter()
  }

  async loadDocument(doc: Document): Promise<void> {
    this.document = doc
    this.canvas.clear()

    for (const element of doc.elements) {
      if (element.type === 'image') {
        await this.addImageElement(element)
      } else {
        this.addFabricElement(element)
      }
    }

    this.canvas.requestRenderAll()
  }

  async addElement(element: Element): Promise<void> {
    if (element.type === 'image') {
      await this.addImageElement(element)
    } else {
      this.addFabricElement(element)
    }
    this.canvas.requestRenderAll()
  }

  updateElement(element: Element): void {
    const obj = this.canvas.getObjects().find((o: fabric.Object) => 
      (o as any).matrixElementId === element.id
    )
    if (obj) {
      const newObj = this.elementConverter.toFabricObject(element)
      obj.set(newObj.toObject())
      this.canvas.requestRenderAll()
    }
  }

  deleteElement(id: string): void {
    const obj = this.canvas.getObjects().find((o: fabric.Object) => 
      (o as any).matrixElementId === id
    )
    if (obj) {
      this.canvas.remove(obj)
      this.canvas.requestRenderAll()
    }
  }

  getElementAtPoint(x: number, y: number): Element | null {
    const target = this.canvas.findTarget({ x, y } as any)
    if (target) {
      const elementId = (target as any).matrixElementId as string
      return this.document.elements.find((el) => el.id === elementId) ?? null
    }
    return null
  }

  private async addImageElement(element: Element): Promise<void> {
    const imageElement = element as unknown as { 
      id: string; x: number; y: number; width: number; height: number; 
      data: Uint8Array; mimeType: string 
    }
    const dataUrl = `data:${imageElement.mimeType};base64,${btoa(String.fromCharCode(...imageElement.data))}`
    
    const img = await fabric.Image.fromURL(dataUrl)
    img.set({
      left: imageElement.x,
      top: imageElement.y,
      width: imageElement.width,
      height: imageElement.height,
    })
    ;(img as any).matrixElementId = imageElement.id
    this.canvas.add(img)
  }

  private addFabricElement(element: Element): void {
    const fabricObj = this.elementConverter.toFabricObject(element)
    ;(fabricObj as any).matrixElementId = element.id
    this.canvas.add(fabricObj)
  }

  getDocument(): Document {
    return this.document
  }

  getCanvas(): fabric.Canvas {
    return this.canvas
  }
}