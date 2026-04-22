import { SelectionManager } from '@/core/selection/SelectionManager'
import type { Rectangle, Circle } from '@/core/document/types'

describe('SelectionManager', () => {
  const rect1: Rectangle = {
    id: 'rect1',
    type: 'rectangle',
    x: 10,
    y: 10,
    width: 100,
    height: 50,
    rotation: 0,
    visible: true,
    locked: false,
    name: 'Rect 1',
    fill: '#ffffff',
    stroke: '#000000',
    strokeWidth: 1,
    borderRadius: 0,
    zIndex: 1,
  }

  const rect2: Rectangle = {
    id: 'rect2',
    type: 'rectangle',
    x: 120,
    y: 10,
    width: 100,
    height: 50,
    rotation: 0,
    visible: true,
    locked: false,
    name: 'Rect 2',
    fill: '#ffffff',
    stroke: '#000000',
    strokeWidth: 1,
    borderRadius: 0,
    zIndex: 2,
  }

  const circle: Circle = {
    id: 'circle1',
    type: 'circle',
    x: 250,
    y: 10,
    width: 50,
    height: 50,
    rotation: 0,
    visible: true,
    locked: false,
    name: 'Circle 1',
    fill: '#ff0000',
    stroke: '#000000',
    strokeWidth: 1,
    zIndex: 3,
  }

  let manager: SelectionManager

  beforeEach(() => {
    manager = new SelectionManager()
  })

  describe('initial state', () => {
    it('should have empty selection', () => {
      expect(manager.getSelectedIds()).toEqual([])
      expect(manager.getActiveId()).toBeNull()
      expect(manager.getSelectedCount()).toBe(0)
      expect(manager.hasSelection()).toBe(false)
    })
  })

  describe('select', () => {
    it('should select a single element', () => {
      manager.select(rect1)
      expect(manager.getSelectedIds()).toEqual(['rect1'])
      expect(manager.getActiveId()).toBe('rect1')
      expect(manager.isSelected('rect1')).toBe(true)
      expect(manager.hasSelection()).toBe(true)
    })

    it('should replace existing selection', () => {
      manager.select(rect1)
      manager.select(rect2)
      expect(manager.getSelectedIds()).toEqual(['rect2'])
      expect(manager.getActiveId()).toBe('rect2')
    })

    it('should accept element id as string', () => {
      manager.select('rect1')
      expect(manager.getSelectedIds()).toEqual(['rect1'])
      expect(manager.getActiveId()).toBe('rect1')
    })
  })

  describe('addToSelection', () => {
    it('should add element to existing selection', () => {
      manager.select(rect1)
      manager.addToSelection(rect2)
      expect(manager.getSelectedIds()).toContain('rect1')
      expect(manager.getSelectedIds()).toContain('rect2')
      expect(manager.getSelectedCount()).toBe(2)
    })

    it('should set activeId to last added element', () => {
      manager.select(rect1)
      manager.addToSelection(rect2)
      expect(manager.getActiveId()).toBe('rect2')
    })
  })

  describe('removeFromSelection', () => {
    it('should remove element from selection', () => {
      manager.select(rect1)
      manager.addToSelection(rect2)
      manager.removeFromSelection(rect1)
      expect(manager.getSelectedIds()).toEqual(['rect2'])
      expect(manager.getActiveId()).toBe('rect2')
    })

    it('should update activeId when removed element was active', () => {
      manager.select(rect1)
      manager.addToSelection(rect2)
      manager.removeFromSelection(rect2)
      expect(manager.getActiveId()).toBe('rect1')
    })

    it('should set activeId to null when last element is removed', () => {
      manager.select(rect1)
      manager.removeFromSelection(rect1)
      expect(manager.getActiveId()).toBeNull()
      expect(manager.hasSelection()).toBe(false)
    })
  })

  describe('toggleSelection', () => {
    it('should add element when not selected', () => {
      manager.toggleSelection(rect1)
      expect(manager.isSelected('rect1')).toBe(true)
    })

    it('should remove element when already selected', () => {
      manager.select(rect1)
      manager.toggleSelection(rect1)
      expect(manager.isSelected('rect1')).toBe(false)
    })
  })

  describe('clear', () => {
    it('should clear all selections', () => {
      manager.select(rect1)
      manager.addToSelection(rect2)
      manager.clear()
      expect(manager.getSelectedIds()).toEqual([])
      expect(manager.getActiveId()).toBeNull()
      expect(manager.hasSelection()).toBe(false)
    })
  })

  describe('selectAll', () => {
    it('should select all elements', () => {
      manager.selectAll([rect1, rect2, circle])
      expect(manager.getSelectedIds()).toContain('rect1')
      expect(manager.getSelectedIds()).toContain('rect2')
      expect(manager.getSelectedIds()).toContain('circle1')
      expect(manager.getSelectedCount()).toBe(3)
    })

    it('should set activeId to first element', () => {
      manager.selectAll([rect1, rect2, circle])
      expect(manager.getActiveId()).toBe('rect1')
    })
  })

  describe('invertSelection', () => {
    it('should invert selection', () => {
      manager.select(rect1)
      manager.invertSelection([rect1, rect2, circle])
      expect(manager.isSelected('rect1')).toBe(false)
      expect(manager.isSelected('rect2')).toBe(true)
      expect(manager.isSelected('circle1')).toBe(true)
    })
  })

  describe('selectByIds', () => {
    it('should select elements by ids', () => {
      manager.selectByIds(['rect1', 'rect2'])
      expect(manager.getSelectedIds()).toEqual(['rect1', 'rect2'])
      expect(manager.getActiveId()).toBe('rect1')
    })
  })

  describe('config', () => {
    it('should use default config', () => {
      const config = manager.getConfig()
      expect(config.enableMultiSelect).toBe(true)
      expect(config.multiSelectKey).toBe('ctrl')
      expect(config.enableBoxSelection).toBe(true)
    })

    it('should allow config override', () => {
      const customManager = new SelectionManager({
        enableMultiSelect: false,
        multiSelectKey: 'meta',
      })
      expect(customManager.getConfig().enableMultiSelect).toBe(false)
      expect(customManager.getConfig().multiSelectKey).toBe('meta')
    })

    it('should allow config update', () => {
      manager.setConfig({ enableMultiSelect: false })
      expect(manager.getConfig().enableMultiSelect).toBe(false)
    })
  })

  describe('onChange callback', () => {
    it('should call callback when selection changes', () => {
      const callback = vi.fn()
      manager.setOnChange(callback)
      manager.select(rect1)
      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback).toHaveBeenCalledWith({
        selectedIds: ['rect1'],
        activeId: 'rect1',
      })
    })
  })
})