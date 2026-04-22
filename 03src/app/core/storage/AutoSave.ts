import type { Document } from '../document/types'
import { FileIO } from './FileIO'

export class AutoSave {
  private intervalId: number | null = null
  private saveInterval: number
  private document: Document | null = null
  private savePath: string | null = null
  private lastSaveTime: number = 0
  private isSaving: boolean = false
  private pendingSave: boolean = false

  constructor(interval: number = 300000) {
    this.saveInterval = interval
  }

  start(document: Document, path?: string): void {
    this.document = document
    this.savePath = path || null
    this.lastSaveTime = Date.now()

    if (this.intervalId) {
      clearInterval(this.intervalId)
    }

    this.intervalId = window.setInterval(() => {
      this.trySave()
    }, this.saveInterval)
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.document = null
    this.savePath = null
  }

  setInterval(interval: number): void {
    this.saveInterval = interval
    if (this.intervalId) {
      this.restart()
    }
  }

  getInterval(): number {
    return this.saveInterval
  }

  async forceSave(): Promise<string | null> {
    if (!this.document) return null
    return this.performSave()
  }

  setDocument(document: Document): void {
    this.document = document
  }

  setSavePath(path: string): void {
    this.savePath = path
  }

  getLastSaveTime(): number {
    return this.lastSaveTime
  }

  isRunning(): boolean {
    return this.intervalId !== null
  }

  private restart(): void {
    const wasRunning = this.isRunning()
    const currentDoc = this.document
    const currentPath = this.savePath

    this.stop()

    if (wasRunning && currentDoc) {
      this.start(currentDoc, currentPath || undefined)
    }
  }

  private async trySave(): Promise<void> {
    if (!this.document || this.isSaving) {
      this.pendingSave = true
      return
    }

    await this.performSave()

    if (this.pendingSave) {
      this.pendingSave = false
      await this.performSave()
    }
  }

  private async performSave(): Promise<string | null> {
    if (!this.document) return null

    this.isSaving = true

    try {
      const path = await FileIO.save(this.document, {
        path: this.savePath || undefined,
      })
      this.lastSaveTime = Date.now()
      this.savePath = path
      return path
    } catch (error) {
      console.error('Auto-save failed:', error)
      return null
    } finally {
      this.isSaving = false
    }
  }
}