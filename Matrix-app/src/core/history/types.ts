export interface HistoryCommand {
  id: string
  name: string
  execute(): void
  undo(): void
  redo(): void
  merge?(command: HistoryCommand): boolean
}

export interface HistoryState {
  canUndo: boolean
  canRedo: boolean
  historyIndex: number
  commandNames: string[]
}

export interface HistoryConfig {
  maxHistory: number
  enableMerge: boolean
  mergeDelay: number
}