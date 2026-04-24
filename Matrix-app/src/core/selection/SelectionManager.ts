import type { Element } from '../document/types'
import type { SelectionState, SelectionConfig } from './types'

export class SelectionManager {
  private selectedIds: Set<string> = new Set()
  private activeId: string | null = null
  private config: SelectionConfig
  private onSelectionChange?: (state: SelectionState) => void

  constructor(config?: Partial<SelectionConfig>) {
    this.config = {
      enableMultiSelect: true,
      multiSelectKey: 'ctrl',
      enableBoxSelection: true,
      ...config,
    }
  }

  getState(): SelectionState {
    return {
      selectedIds: Array.from(this.selectedIds),
      activeId: this.activeId,
    }
  }

  select(element: Element | string): void {
    const id = typeof element === 'string' ? element : element.id
    this.selectedIds.clear()
    this.selectedIds.add(id)
    this.activeId = id
    this.notifyChange()
  }

  addToSelection(element: Element | string): void {
    const id = typeof element === 'string' ? element : element.id
    this.selectedIds.add(id)
    this.activeId = id
    this.notifyChange()
  }

  removeFromSelection(element: Element | string): void {
    const id = typeof element === 'string' ? element : element.id
    this.selectedIds.delete(id)
    if (this.activeId === id) {
      this.activeId = this.selectedIds.size > 0 ? Array.from(this.selectedIds)[0] : null
    }
    this.notifyChange()
  }

  toggleSelection(element: Element | string): void {
    const id = typeof element === 'string' ? element : element.id
    if (this.selectedIds.has(id)) {
      this.removeFromSelection(id)
    } else {
      this.addToSelection(id)
    }
  }

  clear(): void {
    this.selectedIds.clear()
    this.activeId = null
    this.notifyChange()
  }

  selectAll(elements: Element[]): void {
    this.selectedIds.clear()
    elements.forEach((el) => this.selectedIds.add(el.id))
    this.activeId = elements.length > 0 ? elements[0].id : null
    this.notifyChange()
  }

  invertSelection(elements: Element[]): void {
    elements.forEach((el) => {
      this.toggleSelection(el)
    })
    this.notifyChange()
  }

  selectByIds(ids: string[]): void {
    this.selectedIds.clear()
    ids.forEach((id) => this.selectedIds.add(id))
    this.activeId = ids.length > 0 ? ids[0] : null
    this.notifyChange()
  }

  isSelected(id: string): boolean {
    return this.selectedIds.has(id)
  }

  getSelectedIds(): string[] {
    return Array.from(this.selectedIds)
  }

  getActiveId(): string | null {
    return this.activeId
  }

  setActiveId(id: string | null): void {
    if (id === null || this.selectedIds.has(id)) {
      this.activeId = id
      this.notifyChange()
    }
  }

  getSelectedCount(): number {
    return this.selectedIds.size
  }

  hasSelection(): boolean {
    return this.selectedIds.size > 0
  }

  setConfig(config: Partial<SelectionConfig>): void {
    this.config = { ...this.config, ...config }
  }

  getConfig(): SelectionConfig {
    return { ...this.config }
  }

  setOnChange(callback: (state: SelectionState) => void): void {
    this.onSelectionChange = callback
  }

  private notifyChange(): void {
    if (this.onSelectionChange) {
      this.onSelectionChange(this.getState())
    }
  }
}