<script setup lang="ts">
import { ref } from 'vue'

interface MenuItem {
  label: string
  shortcut?: string
  action?: string
  children?: MenuItem[]
}

interface Menu {
  label: string
  items: MenuItem[]
}

const menus: Menu[] = [
  {
    label: '文件',
    items: [
      { label: '新建', shortcut: 'Ctrl+N', action: 'new' },
      { label: '打开', shortcut: 'Ctrl+O', action: 'open' },
      { label: '保存', shortcut: 'Ctrl+S', action: 'save' },
      { label: '另存为', shortcut: 'Ctrl+Shift+S', action: 'saveAs' },
      { label: '---' },
      { label: '导出', action: 'export', children: [
        { label: '导出为JSON', action: 'exportJson' },
        { label: '导出为PNG', action: 'exportPng' },
        { label: '导出为SVG', action: 'exportSvg' },
      ]},
      { label: '---' },
      { label: '退出', action: 'quit' },
    ],
  },
  {
    label: '编辑',
    items: [
      { label: '撤销', shortcut: 'Ctrl+Z', action: 'undo' },
      { label: '重做', shortcut: 'Ctrl+Shift+Z', action: 'redo' },
      { label: '---' },
      { label: '剪切', shortcut: 'Ctrl+X', action: 'cut' },
      { label: '复制', shortcut: 'Ctrl+C', action: 'copy' },
      { label: '粘贴', shortcut: 'Ctrl+V', action: 'paste' },
      { label: '---' },
      { label: '删除', shortcut: 'Delete', action: 'delete' },
      { label: '---' },
      { label: '全选', shortcut: 'Ctrl+A', action: 'selectAll' },
      { label: '反选', action: 'selectInverse' },
    ],
  },
  {
    label: '视图',
    items: [
      { label: '放大', shortcut: '+', action: 'zoomIn' },
      { label: '缩小', shortcut: '-', action: 'zoomOut' },
      { label: '重置视图', shortcut: 'Ctrl+0', action: 'resetView' },
      { label: '---' },
      { label: '显示网格', action: 'toggleGrid' },
      { label: '显示参考线', action: 'toggleGuides' },
      { label: '---' },
      { label: '全屏', shortcut: 'F11', action: 'fullscreen' },
    ],
  },
  {
    label: '元素',
    items: [
      { label: '置于顶层', action: 'bringToFront' },
      { label: '置于底层', action: 'sendToBack' },
      { label: '上移一层', action: 'bringForward' },
      { label: '下移一层', action: 'sendBackward' },
      { label: '---' },
      { label: '锁定', action: 'lock' },
      { label: '解锁', action: 'unlock' },
      { label: '---' },
      { label: '编组', shortcut: 'Ctrl+G', action: 'group' },
      { label: '取消编组', shortcut: 'Ctrl+Shift+G', action: 'ungroup' },
    ],
  },
  {
    label: '帮助',
    items: [
      { label: '快捷键', action: 'shortcuts' },
      { label: '关于', action: 'about' },
    ],
  },
]

const activeMenu = ref<string | null>(null)

const emit = defineEmits<{
  (e: 'menuAction', action: string): void
}>()

const openMenu = (label: string, event: MouseEvent) => {
  event.preventDefault()
  if (activeMenu.value === label) {
    activeMenu.value = null
  } else {
    activeMenu.value = label
  }
}

const closeMenu = () => {
  activeMenu.value = null
}

const handleAction = (action: string) => {
  emit('menuAction', action)
  closeMenu()
}

const isSeparator = (item: MenuItem): boolean => {
  return item.label === '---'
}
</script>

<template>
  <header class="menu-bar">
    <nav class="menu-bar-nav">
      <div
        v-for="menu in menus"
        :key="menu.label"
        class="menu-item"
        :class="{ active: activeMenu === menu.label }"
        @click="openMenu(menu.label, $event)"
        @mouseenter="activeMenu = menu.label"
      >
        <span class="menu-label">{{ menu.label }}</span>
        
        <div
          v-if="activeMenu === menu.label"
          class="menu-dropdown"
          @mouseleave="closeMenu"
        >
          <ul class="menu-list">
            <template v-for="(item, index) in menu.items" :key="index">
              <li
                v-if="isSeparator(item)"
                class="menu-separator"
              />
              <li
                v-else-if="item.children"
                class="menu-submenu"
              >
                <div class="submenu-trigger">
                  <span>{{ item.label }}</span>
                  <span class="submenu-arrow">▶</span>
                </div>
                <ul class="submenu-list">
                  <li
                    v-for="(child, childIndex) in item.children"
                    :key="childIndex"
                    class="submenu-item"
                    :class="{ disabled: !child.action }"
                    @click.stop="child.action && handleAction(child.action)"
                  >
                    <span>{{ child.label }}</span>
                    <span v-if="child.shortcut" class="shortcut">{{ child.shortcut }}</span>
                  </li>
                </ul>
              </li>
              <li
                v-else
                class="menu-action"
                :class="{ disabled: !item.action }"
                @click.stop="item.action && handleAction(item.action)"
              >
                <span>{{ item.label }}</span>
                <span v-if="item.shortcut" class="shortcut">{{ item.shortcut }}</span>
              </li>
            </template>
          </ul>
        </div>
      </div>
    </nav>
    
    <div class="menu-bar-right">
      <span class="document-title">未命名设计</span>
    </div>
  </header>
</template>

<style scoped>
.menu-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 28px;
  background: linear-gradient(180deg, #f5f5f5 0%, #e8e8e8 100%);
  border-bottom: 1px solid #d0d0d0;
  padding: 0 4px;
  user-select: none;
  -webkit-app-region: drag;
}

.menu-bar-nav {
  display: flex;
  gap: 2px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 0 8px;
  height: 28px;
  cursor: pointer;
  border-radius: 3px;
  font-size: 13px;
  color: #333;
  transition: background-color 0.15s ease;
  -webkit-app-region: no-drag;
}

.menu-item:hover,
.menu-item.active {
  background-color: #e0e0e0;
}

.menu-label {
  line-height: 28px;
}

.menu-dropdown {
  position: absolute;
  top: 28px;
  left: 0;
  background: white;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  min-width: 160px;
}

.menu-list {
  list-style: none;
  margin: 0;
  padding: 4px 0;
}

.menu-separator {
  height: 1px;
  background: #e0e0e0;
  margin: 4px 0;
}

.menu-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 24px 4px 20px;
  cursor: pointer;
  font-size: 13px;
  color: #333;
}

.menu-action:hover:not(.disabled) {
  background-color: #e8f0fe;
}

.menu-action.disabled {
  color: #999;
  cursor: not-allowed;
}

.shortcut {
  font-size: 11px;
  color: #666;
  font-family: monospace;
  margin-left: 16px;
}

.menu-submenu {
  position: relative;
}

.submenu-trigger {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 24px 4px 20px;
  cursor: pointer;
  font-size: 13px;
  color: #333;
}

.submenu-trigger:hover {
  background-color: #e8f0fe;
}

.submenu-arrow {
  font-size: 10px;
  color: #999;
  margin-left: 16px;
}

.submenu-list {
  position: absolute;
  top: 0;
  left: 100%;
  background: white;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.2);
  min-width: 160px;
  list-style: none;
  margin: 0;
  padding: 4px 0;
  display: none;
}

.menu-submenu:hover .submenu-list {
  display: block;
}

.submenu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 24px 4px 20px;
  cursor: pointer;
  font-size: 13px;
  color: #333;
}

.submenu-item:hover:not(.disabled) {
  background-color: #e8f0fe;
}

.submenu-item.disabled {
  color: #999;
  cursor: not-allowed;
}

.menu-bar-right {
  display: flex;
  align-items: center;
  padding-right: 12px;
}

.document-title {
  font-size: 12px;
  color: #666;
  font-style: italic;
}
</style>