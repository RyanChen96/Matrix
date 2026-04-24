import { ref, computed } from 'vue'
import { DocumentManager } from '@/core/document'

export function useCanvas() {
  const documentManager = new DocumentManager()
  const document = ref(documentManager.getDocument())
  const selectedIds = ref<string[]>([])

  const elementCount = computed(() => document.value.elements.length)

  const selectedElement = computed(() => {
    if (selectedIds.value.length === 0) return null
    return document.value.elements.find(el => el.id === selectedIds.value[0]) || null
  })

  const addElement = (element: any) => {
    documentManager.addElement(element)
    document.value = documentManager.getDocument()
  }

  const updateElement = (id: string, updates: any) => {
    documentManager.updateElement(id, updates)
    document.value = documentManager.getDocument()
  }

  const deleteElement = (id: string) => {
    documentManager.deleteElement(id)
    document.value = documentManager.getDocument()
  }

  const toggleVisibility = (id: string) => {
    const element = document.value.elements.find(el => el.id === id)
    if (element) {
      updateElement(id, { visible: !element.visible })
    }
  }

  const toggleLock = (id: string) => {
    const element = document.value.elements.find(el => el.id === id)
    if (element) {
      updateElement(id, { locked: !element.locked })
    }
  }

  const handleElementChange = (elementId: string, changes: any) => {
    updateElement(elementId, changes)
  }

  const handleSelectionChange = (ids: string[]) => {
    selectedIds.value = ids
  }

  const handleSelect = (id: string, multi?: boolean) => {
    if (multi) {
      const current = new Set(selectedIds.value)
      if (current.has(id)) {
        current.delete(id)
      } else {
        current.add(id)
      }
      selectedIds.value = Array.from(current)
    } else {
      selectedIds.value = [id]
    }
  }

  const moveToTop = (id: string) => {
    const maxZ = Math.max(...document.value.elements.map(el => el.zIndex), 0)
    updateElement(id, { zIndex: maxZ + 1 })
  }

  const moveToBottom = (id: string) => {
    const minZ = Math.min(...document.value.elements.map(el => el.zIndex), 0)
    updateElement(id, { zIndex: minZ - 1 })
  }

  const moveUp = (id: string) => {
    const element = document.value.elements.find(el => el.id === id)
    if (element) {
      updateElement(id, { zIndex: element.zIndex + 1 })
    }
  }

  const moveDown = (id: string) => {
    const element = document.value.elements.find(el => el.id === id)
    if (element) {
      updateElement(id, { zIndex: element.zIndex - 1 })
    }
  }

  return {
    document,
    selectedIds,
    selectedElement,
    elementCount,
    addElement,
    updateElement,
    deleteElement,
    toggleVisibility,
    toggleLock,
    handleElementChange,
    handleSelectionChange,
    handleSelect,
    moveToTop,
    moveToBottom,
    moveUp,
    moveDown,
  }
}