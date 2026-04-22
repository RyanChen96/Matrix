import type { Document, Element } from './types'
import { EventBus } from '../event'

export class DocumentManager {
  private document: Document
  private eventBus: EventBus

  constructor(initialDocument?: Document) {
    this.document = initialDocument ?? this.createEmptyDocument()
    this.eventBus = EventBus.getInstance()
  }

  getDocument(): Document {
    return { ...this.document, elements: [...this.document.elements] }
  }

  setDocument(doc: Document): void {
    this.document = { ...doc, updatedAt: Date.now() }
    this.eventBus.emit('document:changed', this.document)
  }

  addElement(element: Element): void {
    this.document.elements.push(element)
    this.document.updatedAt = Date.now()
    this.eventBus.emit('elements:added', [element])
    this.eventBus.emit('document:changed', this.document)
  }

  updateElement<T extends Element>(id: string, updates: Partial<T>): void {
    const index = this.document.elements.findIndex((el) => el.id === id)
    if (index !== -1) {
      this.document.elements[index] = {
        ...this.document.elements[index],
        ...updates,
      } as Element
      this.document.updatedAt = Date.now()
      this.eventBus.emit('elements:updated', [this.document.elements[index]])
      this.eventBus.emit('document:changed', this.document)
    }
  }

  deleteElement(id: string): void {
    const index = this.document.elements.findIndex((el) => el.id === id)
    if (index !== -1) {
      const deleted = this.document.elements.splice(index, 1)[0]
      this.document.updatedAt = Date.now()
      this.eventBus.emit('elements:deleted', [deleted])
      this.eventBus.emit('document:changed', this.document)
    }
  }

  private createEmptyDocument(): Document {
    return {
      version: '1.0',
      name: '未命名设计',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      canvas: {
        width: 1920,
        height: 1080,
        background: '#ffffff',
      },
      elements: [],
      guides: [],
      grid: {
        enabled: true,
        size: 8,
        color: '#e5e7eb',
      },
    }
  }
}