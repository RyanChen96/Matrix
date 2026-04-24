interface Window {
  tauriAPI: {
    saveFile: (filePath: string, data: Uint8Array) => Promise<void>
    loadFile: (filePath: string) => Promise<Uint8Array>
    saveTextFile: (filePath: string, data: string) => Promise<void>
    loadTextFile: (filePath: string) => Promise<string>
    showOpenDialog: () => Promise<string | null>
    showSaveDialog: () => Promise<string | null>
    getDocument: () => Promise<Document>
    setDocument: (doc: Document) => Promise<void>
  }
}

interface Document {
  version: string
  name: string
  created_at: number
  updated_at: number
}