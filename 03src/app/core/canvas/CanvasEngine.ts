import * as fabric from 'fabric'
import type { Document, Element } from '../document/types'
import type { Viewport } from './Viewport'
import type { Rect } from './types'
import { ElementConverter } from './ElementConverter'

export class FabricCanvasEngine {
  private canvas: fabric.Canvas
  private document: Document
  private elementConverter: ElementConverter
  private onElementChange?: (elementId: string, changes: Partial<Element>) => void
  private onSelectionChange?: (selectedIds: string[]) => void

  constructor(canvasEl: HTMLCanvasElement, document: Document) {
    this.canvas = new fabric.Canvas(canvasEl, {
      width: canvasEl.width,
      height: canvasEl.height,
      selection: true,
      preserveObjectStacking: true,
      objectCaching: true,
      enableRetinaScaling: true,
    })
    this.document = document
    this.elementConverter = new ElementConverter()
    this.initEventListeners()
    this.loadDocument(document)
  }

  private initEventListeners(): void {
    this.canvas.on('object:modified', (options) => {
      const target = options.target as fabric.Object | undefined
      if (!target) return
      const elementId = (target as any).matrixElementId as string | undefined
      if (elementId && this.onElementChange) {
        const changes = this.elementConverter.fromFabricObject(target)
        this.onElementChange(elementId, changes)
      }
    })

    this.canvas.on('text:editing:exited', (options) => {
      const target = options.target as fabric.Object | undefined
      if (!target) return
      const elementId = (target as any).matrixElementId as string | undefined
      if (elementId && this.onElementChange) {
        const changes = this.elementConverter.fromFabricObject(target)
        this.onElementChange(elementId, changes)
      }
    })

    this.canvas.on('selection:updated', () => {
      this.notifySelectionChange()
    })

    this.canvas.on('selection:created', () => {
      this.notifySelectionChange()
    })

    this.canvas.on('selection:cleared', () => {
      this.notifySelectionChange()
    })
  }

  private notifySelectionChange(): void {
    if (this.onSelectionChange) {
      const selectedObjects = this.canvas.getActiveObjects()
      const selectedIds = selectedObjects
        .map((_obj: fabric.Object) => (_obj as any).matrixElementId as string | undefined)
        .filter((id): id is string => id !== undefined)
      this.onSelectionChange(selectedIds)
    }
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

  getElementAtPoint(x: number, y: number, viewport: Viewport): Element | null {
    const canvasPoint = viewport.screenToCanvas(x, y)
    const target = this.canvas.findTarget({ x: canvasPoint.x, y: canvasPoint.y } as any)
    if (target) {
      const elementId = (target as any).matrixElementId as string
      return this.document.elements.find((el) => el.id === elementId) ?? null
    }
    return null
  }

  getElementsInRect(_rect: Rect, _viewport: Viewport): Element[] {
    const objects = this.canvas.getObjects()
    const result: Element[] = []

    objects.forEach((_obj: fabric.Object) => {
      const elementId = (_obj as any).matrixElementId as string | undefined
      if (elementId) {
        const element = this.document.elements.find((el) => el.id === elementId)
        if (element) {
          result.push(element)
        }
      }
    })

    return result
  }

  loadDocument(doc: Document): void {
    this.document = doc
    this.canvas.clear()

    doc.elements.forEach((element) => {
      const fabricObj = this.elementConverter.toFabricObject(element)
      ;(fabricObj as any).matrixElementId = element.id
      this.canvas.add(fabricObj)
    })

    this.canvas.requestRenderAll()
  }

  addElement(element: Element): void {
    const fabricObj = this.elementConverter.toFabricObject(element)
    ;(fabricObj as any).matrixElementId = element.id
    this.canvas.add(fabricObj)
    this.canvas.setActiveObject(fabricObj)
    this.canvas.requestRenderAll()
  }

  updateElement(element: Element): void {
    const objects = this.canvas.getObjects()
    const obj = objects.find((o: fabric.Object) => (o as any).matrixElementId === element.id)
    if (obj) {
      const newObj = this.elementConverter.toFabricObject(element)
      obj.set(newObj.toObject())
      this.canvas.requestRenderAll()
    }
  }

  deleteElement(id: string): void {
    const objects = this.canvas.getObjects()
    const obj = objects.find((o: fabric.Object) => (o as any).matrixElementId === id)
    if (obj) {
      this.canvas.remove(obj)
      this.canvas.requestRenderAll()
    }
  }

  setOnElementChange(callback: (elementId: string, changes: Partial<Element>) => void): void {
    this.onElementChange = callback
  }

  setOnSelectionChange(callback: (selectedIds: string[]) => void): void {
    this.onSelectionChange = callback
  }

  selectElement(id: string): void {
    const objects = this.canvas.getObjects()
    const obj = objects.find((o: fabric.Object) => (o as any).matrixElementId === id)
    if (obj) {
      this.canvas.setActiveObject(obj)
    }
  }

  selectAll(): void {
    const objects = this.canvas.getObjects()
    if (objects.length > 0) {
      this.canvas.setActiveObject(new fabric.ActiveSelection(objects, { canvas: this.canvas }))
    }
  }

  clearSelection(): void {
    this.canvas.discardActiveObject()
    this.canvas.requestRenderAll()
  }

  deleteSelection(): void {
    const activeSelection = this.canvas.getActiveObject() as fabric.ActiveSelection | undefined
    if (activeSelection && activeSelection.type === 'activeSelection') {
      activeSelection.forEachObject((obj: fabric.Object) => {
        this.canvas.remove(obj)
      })
      this.canvas.discardActiveObject()
      this.canvas.requestRenderAll()
    }
  }

  destroy(): void {
    this.canvas.dispose()
  }

  getCanvas(): fabric.Canvas {
    return this.canvas
  }
}