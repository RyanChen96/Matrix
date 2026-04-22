export interface SelectionState {
  selectedIds: string[]
  activeId: string | null
}

export interface SelectionConfig {
  enableMultiSelect: boolean
  multiSelectKey: 'shift' | 'ctrl' | 'meta'
  enableBoxSelection: boolean
}