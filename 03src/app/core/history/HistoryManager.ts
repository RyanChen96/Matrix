import type { HistoryCommand, HistoryState, HistoryConfig } from './types'

export class HistoryManager {
  private history: HistoryCommand[] = []
  private historyIndex: number = -1
  private config: HistoryConfig
  private onHistoryChange?: (state: HistoryState) => void
  private lastCommandTime: number = 0
  private pendingMergeCommand: HistoryCommand | null = null

  constructor(config?: Partial<HistoryConfig>) {
    this.config = {
      maxHistory: 100,
      enableMerge: true,
      mergeDelay: 500,
      ...config,
    }
  }

  execute(command: HistoryCommand): void {
    command.execute()
    
    const now = Date.now()
    const canMerge = this.config.enableMerge && 
                     this.pendingMergeCommand && 
                     now - this.lastCommandTime < this.config.mergeDelay &&
                     this.pendingMergeCommand.merge?.(command)
    
    if (canMerge && this.pendingMergeCommand) {
      this.history[this.historyIndex] = command
    } else {
      this.historyIndex++
      if (this.historyIndex < this.history.length) {
        this.history.length = this.historyIndex
      }
      this.history.push(command)
      this.pendingMergeCommand = command
    }
    
    this.lastCommandTime = now
    
    if (this.history.length > this.config.maxHistory) {
      this.history.shift()
      this.historyIndex--
    }
    
    this.notifyChange()
  }

  undo(): void {
    if (!this.canUndo()) return
    
    const command = this.history[this.historyIndex]
    command.undo()
    this.historyIndex--
    this.pendingMergeCommand = null
    this.notifyChange()
  }

  redo(): void {
    if (!this.canRedo()) return
    
    this.historyIndex++
    const command = this.history[this.historyIndex]
    command.redo()
    this.pendingMergeCommand = null
    this.notifyChange()
  }

  canUndo(): boolean {
    return this.historyIndex >= 0
  }

  canRedo(): boolean {
    return this.historyIndex < this.history.length - 1
  }

  clear(): void {
    this.history = []
    this.historyIndex = -1
    this.pendingMergeCommand = null
    this.notifyChange()
  }

  getState(): HistoryState {
    return {
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
      historyIndex: this.historyIndex,
      commandNames: this.history.map((c) => c.name),
    }
  }

  getHistoryLength(): number {
    return this.history.length
  }

  getHistoryIndex(): number {
    return this.historyIndex
  }

  setConfig(config: Partial<HistoryConfig>): void {
    this.config = { ...this.config, ...config }
  }

  getConfig(): HistoryConfig {
    return { ...this.config }
  }

  setOnChange(callback: (state: HistoryState) => void): void {
    this.onHistoryChange = callback
  }

  private notifyChange(): void {
    if (this.onHistoryChange) {
      this.onHistoryChange(this.getState())
    }
  }
}