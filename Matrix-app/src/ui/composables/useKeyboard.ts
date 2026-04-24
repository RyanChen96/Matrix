import { onMounted, onUnmounted, ref } from 'vue'

export interface KeyBinding {
  key: string
  ctrl?: boolean
  shift?: boolean
  meta?: boolean
  action: string
  description: string
  category: string
}

export interface KeyboardShortcut {
  action: string
  handler: () => void
}

const defaultBindings: KeyBinding[] = [
  { key: 'N', ctrl: true, action: 'new', description: '新建文档', category: '文件' },
  { key: 'O', ctrl: true, action: 'open', description: '打开文档', category: '文件' },
  { key: 'S', ctrl: true, action: 'save', description: '保存文档', category: '文件' },
  { key: 'S', ctrl: true, shift: true, action: 'saveAs', description: '另存为', category: '文件' },
  { key: 'Z', ctrl: true, action: 'undo', description: '撤销', category: '编辑' },
  { key: 'Z', ctrl: true, shift: true, action: 'redo', description: '重做', category: '编辑' },
  { key: 'X', ctrl: true, action: 'cut', description: '剪切', category: '编辑' },
  { key: 'C', ctrl: true, action: 'copy', description: '复制', category: '编辑' },
  { key: 'V', ctrl: true, action: 'paste', description: '粘贴', category: '编辑' },
  { key: 'A', ctrl: true, action: 'selectAll', description: '全选', category: '编辑' },
  { key: 'Delete', action: 'delete', description: '删除选中', category: '编辑' },
  { key: 'Backspace', action: 'delete', description: '删除选中', category: '编辑' },
  { key: 'G', ctrl: true, action: 'group', description: '编组', category: '元素' },
  { key: 'G', ctrl: true, shift: true, action: 'ungroup', description: '取消编组', category: '元素' },
  { key: ']', action: 'bringForward', description: '上移一层', category: '元素' },
  { key: '[', action: 'sendBackward', description: '下移一层', category: '元素' },
  { key: ']', ctrl: true, action: 'bringToFront', description: '置于顶层', category: '元素' },
  { key: '[', ctrl: true, action: 'sendToBack', description: '置于底层', category: '元素' },
  { key: 'L', ctrl: true, action: 'lock', description: '锁定', category: '元素' },
  { key: 'L', ctrl: true, shift: true, action: 'unlock', description: '解锁', category: '元素' },
  { key: 'V', action: 'toolSelect', description: '选择工具', category: '工具' },
  { key: 'R', action: 'toolRectangle', description: '矩形工具', category: '工具' },
  { key: 'C', action: 'toolCircle', description: '圆形工具', category: '工具' },
  { key: 'T', action: 'toolText', description: '文本工具', category: '工具' },
  { key: 'I', action: 'toolImage', description: '图片工具', category: '工具' },
  { key: 'H', action: 'toolHand', description: '手型工具', category: '工具' },
  { key: '=', action: 'zoomIn', description: '放大', category: '视图' },
  { key: '-', action: 'zoomOut', description: '缩小', category: '视图' },
  { key: '0', ctrl: true, action: 'resetView', description: '重置视图', category: '视图' },
  { key: 'F11', action: 'fullscreen', description: '全屏', category: '视图' },
]

export function useKeyboard() {
  const shortcuts = ref<Map<string, () => void>>(new Map())
  const isEnabled = ref(true)

  const registerShortcut = (action: string, handler: () => void): void => {
    shortcuts.value.set(action, handler)
  }

  const unregisterShortcut = (action: string): void => {
    shortcuts.value.delete(action)
  }

  

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!isEnabled.value) return

    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return
    }

    for (const binding of defaultBindings) {
      const matchesCtrl = binding.ctrl ? (event.ctrlKey || event.metaKey) : !event.ctrlKey && !event.metaKey
      const matchesShift = binding.shift ? event.shiftKey : !event.shiftKey
      const matchesMeta = binding.meta ? event.metaKey : true
      const matchesKey = event.key.toLowerCase() === binding.key.toLowerCase() || 
                        event.code === binding.key

      if (matchesCtrl && matchesShift && matchesMeta && matchesKey) {
        const handler = shortcuts.value.get(binding.action)
        if (handler) {
          event.preventDefault()
          handler()
          return
        }
      }
    }
  }

  const enable = (): void => {
    isEnabled.value = true
  }

  const disable = (): void => {
    isEnabled.value = false
  }

  const getShortcutHelp = (): KeyBinding[] => {
    return defaultBindings
  }

  const getShortcutHelpByCategory = (): Record<string, KeyBinding[]> => {
    const grouped: Record<string, KeyBinding[]> = {}
    for (const binding of defaultBindings) {
      if (!grouped[binding.category]) {
        grouped[binding.category] = []
      }
      grouped[binding.category].push(binding)
    }
    return grouped
  }

  const formatShortcut = (binding: KeyBinding): string => {
    const parts: string[] = []
    if (binding.ctrl) parts.push('Ctrl')
    if (binding.shift) parts.push('Shift')
    if (binding.meta) parts.push('Cmd')
    parts.push(binding.key)
    return parts.join(' + ')
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })

  return {
    registerShortcut,
    unregisterShortcut,
    enable,
    disable,
    getShortcutHelp,
    getShortcutHelpByCategory,
    formatShortcut,
  }
}

export { defaultBindings }