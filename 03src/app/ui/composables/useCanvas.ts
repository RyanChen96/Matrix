import { ref, computed } from 'vue'
import { DocumentManager } from '@/core/document'

export function useCanvas() {
  const documentManager = new DocumentManager()
  const document = ref(documentManager.getDocument())
  const selectedIds = ref<string[]>([])

  const elementCount = computed(() => document.value.elements.length)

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

  const handleElementChange = (elementId: string, changes: any) => {
    updateElement(elementId, changes)
  }

  const handleSelectionChange = (ids: string[]) => {
    selectedIds.value = ids
  }

  return {
    document,
    selectedIds,
    elementCount,
    addElement,
    updateElement,
    deleteElement,
    handleElementChange,
    handleSelectionChange,
  }
}