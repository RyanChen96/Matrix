import type { Document } from '../document/types'
import { Serializer } from './Serializer'
import type { SaveOptions, LoadOptions } from './types'

declare global {
  interface Window {
    __TAURI__?: {
      fs: {
        writeFile: (options: { path: string; contents: number[] }) => Promise<void>
        readFile: (options: { path: string }) => Promise<number[]>
      }
    }
  }
}

export class FileIO {
  private static readonly FILE_EXTENSION = '.mtrx'
  private static readonly MIME_TYPE = 'application/json'

  static async save(document: Document, options: SaveOptions = {}): Promise<string> {
    const path = options.path || FileIO.getDefaultSavePath(document.name)
    const format = options.format || 'json'

    let data: Uint8Array

    if (format === 'binary') {
      data = Serializer.toBytes(document)
    } else {
      const jsonString = Serializer.toJSON(document)
      const encoder = new TextEncoder()
      data = encoder.encode(jsonString)
    }

    if (window.__TAURI__) {
      await window.__TAURI__.fs.writeFile({
        path,
        contents: Array.from(data),
      })
    } else {
      await FileIO.downloadFile(path, data)
    }

    return path
  }

  static async load(path: string, options: LoadOptions = {}): Promise<Document> {
    let data: Uint8Array

    if (window.__TAURI__) {
      const contents = await window.__TAURI__.fs.readFile({ path })
      data = new Uint8Array(contents)
    } else {
      const response = await fetch(path)
      const arrayBuffer = await response.arrayBuffer()
      data = new Uint8Array(arrayBuffer as ArrayBuffer)
    }

    const document = Serializer.fromBytes(data)

    if (options.validate !== false) {
      FileIO.validate(document)
    }

    return document
  }

  static async loadFromFileInput(file: File): Promise<Document> {
    const arrayBuffer = await file.arrayBuffer()
    const data = new Uint8Array(arrayBuffer)
    return Serializer.fromBytes(data)
  }

  static async exportAsJSON(document: Document): Promise<void> {
    const jsonString = Serializer.toJSON(document)
    const blob = new Blob([jsonString], { type: 'application/json' })
    await FileIO.downloadBlob(blob, `${document.name}.json`)
  }

  static async importFromJSON(file: File): Promise<Document> {
    const text = await file.text()
    return Serializer.fromJSON(text)
  }

  static getFileExtension(): string {
    return FileIO.FILE_EXTENSION
  }

  static getDefaultSavePath(documentName: string): string {
    const sanitizedName = documentName.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_')
    return `/${sanitizedName}${FileIO.FILE_EXTENSION}`
  }

  static validate(document: Document): void {
    if (!document.version) {
      throw new Error('Document version missing')
    }
    if (!document.elements) {
      throw new Error('Document elements missing')
    }
  }

  private static async downloadFile(path: string, data: Uint8Array): Promise<void> {
    const blob = new Blob([data.buffer as ArrayBuffer], { type: FileIO.MIME_TYPE })
    const fileName = path.split('/').pop() || 'document.mtrx'
    await FileIO.downloadBlob(blob, fileName)
  }

  private static async downloadBlob(blob: Blob, fileName: string): Promise<void> {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
}