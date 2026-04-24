import * as fabric from 'fabric'
import type { Document, Element } from '../document/types'
import type { Viewport } from './Viewport'
import type { Rect } from './types'
import { SelectionSystem } from './SelectionSystem'
import { EventHandlers } from './EventHandlers'
import { VisualRenderer } from './VisualRenderer'
import { DataSync } from './DataSync'

export class FabricCanvasEngine {
  private canvas: fabric.Canvas
  private selectionSystem: SelectionSystem
  private eventHandlers: EventHandlers
  private visualRenderer: VisualRenderer
  private dataSync: DataSync

  constructor(canvasEl: HTMLCanvasElement, document: Document) {
    this.canvas = new fabric.Canvas(canvasEl, {
      width: canvasEl.width,
      height: canvasEl.height,
      selection: false,
      preserveObjectStacking: true,
      objectCaching: true,
      enableRetinaScaling: true,
      defaultCursor: 'default',
      perPixelTargetFind: true,
    })

    this.selectionSystem = new SelectionSystem(this.canvas)
    this.eventHandlers = new EventHandlers(this.canvas, this.selectionSystem)
    this.visualRenderer = new VisualRenderer(this.canvas)
    this.dataSync = new DataSync(this.canvas, document)

    this.init()
  }

  private init(): void {
    this.eventHandlers.init()
    this.dataSync.loadDocument(this.dataSync.getDocument())
  }

  render(viewport: Viewport): void {
    this.visualRenderer.render(viewport)
  }

  resize(width: number, height: number): void {
    this.visualRenderer.resize(width, height)
  }

  async loadDocument(doc: Document): Promise<void> {
    await this.dataSync.loadDocument(doc)
  }

  async addElement(element: Element): Promise<void> {
    await this.dataSync.addElement(element)
    this.selectionSystem.selectShape(element.id)
  }

  updateElement(element: Element): void {
    this.dataSync.updateElement(element)
  }

  deleteElement(id: string): void {
    this.dataSync.deleteElement(id)
  }

  deleteSelection(): void {
    const selectedIds = this.selectionSystem.getSelectedIds()
    for (const id of selectedIds) {
      this.dataSync.deleteElement(id)
    }
    this.selectionSystem.clearSelection()
  }

  selectElement(id: string): void {
    this.selectionSystem.selectShape(id)
  }

  selectAll(): void {
    this.selectionSystem.selectAll()
  }

  clearSelection(): void {
    this.selectionSystem.clearSelection()
  }

  getSelectedIds(): string[] {
    return this.selectionSystem.getSelectedIds()
  }

  getElementAtPoint(x: number, y: number, viewport: Viewport): Element | null {
    const canvasPoint = viewport.screenToCanvas(x, y)
    return this.dataSync.getElementAtPoint(canvasPoint.x, canvasPoint.y)
  }

  getElementsInRect(_rect: Rect, _viewport: Viewport): Element[] {
    const objects = this.canvas.getObjects()
    const result: Element[] = []
    const document = this.dataSync.getDocument()

    objects.forEach((_obj: fabric.Object) => {
      const elementId = (_obj as any).matrixElementId as string | undefined
      if (elementId) {
        const element = document.elements.find((el) => el.id === elementId)
        if (element) {
          result.push(element)
        }
      }
    })

    return result
  }

  setOnElementChange(callback: (elementId: string, changes: Partial<Element>) => void): void {
    this.eventHandlers.setOnElementChange(callback)
  }

  setOnSelectionChange(callback: (selectedIds: string[]) => void): void {
    this.selectionSystem.setOnSelectionChange(callback)
  }

  showRulers(): void {
    this.visualRenderer.showRulers()
  }

  hideRulers(): void {
    this.visualRenderer.hideRulers()
  }

  toggleRulers(): void {
    this.visualRenderer.toggleRulers()
  }

  addGuide(x: number, y: number): string {
    return this.visualRenderer.addGuide(x, y)
  }

  removeGuide(id: string): void {
    this.visualRenderer.removeGuide(id)
  }

  clearGuides(): void {
    this.visualRenderer.clearGuides()
  }

  getCanvas(): fabric.Canvas {
    return this.canvas
  }

  destroy(): void {
    this.eventHandlers.destroy()
    this.canvas.dispose()
  }
}