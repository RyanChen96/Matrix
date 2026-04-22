import { HistoryManager } from '@/core/history/HistoryManager'
import type { HistoryAction, HistoryState } from '@/core/history/types'
import type { Rectangle } from '@/core/document/types'

describe('HistoryManager', () => {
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
    y: 20,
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

  const createAction = (type: string, data: any): HistoryAction => ({
    id: `action-${Date.now()}`,
    type,
    timestamp: Date.now(),
    data,
  })

  let manager: HistoryManager

  beforeEach(() => {
    manager = new HistoryManager()
  })

  describe('initial state', () => {
    it('should have empty history', () => {
      expect(manager.canUndo()).toBe(false)
      expect(manager.canRedo()).toBe(false)
      expect(manager.getHistorySize()).toBe(0)
      expect(manager.getHistory()).toEqual([])
    })
  })

  describe('push', () => {
    it('should add action to history', () => {
      const action = createAction('add', rect1)
      manager.push(action)

      expect(manager.getHistorySize()).toBe(1)
      expect(manager.canUndo()).toBe(true)
      expect(manager.canRedo()).toBe(false)
    })

    it('should clear redo stack when pushing new action', () => {
      const action1 = createAction('add', rect1)
      const action2 = createAction('update', rect2)

      manager.push(action1)
      manager.push(action2)
      manager.undo()

      expect(manager.canRedo()).toBe(true)

      const action3 = createAction('delete', { id: 'rect1' })
      manager.push(action3)

      expect(manager.canRedo()).toBe(false)
    })

    it('should limit history to maxItems', () => {
      const limitedManager = new HistoryManager(3)

      for (let i = 0; i < 5; i++) {
        limitedManager.push(createAction('add', { id: `rect${i}` }))
      }

      expect(limitedManager.getHistorySize()).toBe(3)
    })
  })

  describe('undo', () => {
    it('should return previous action', () => {
      const action1 = createAction('add', rect1)
      const action2 = createAction('update', rect2)

      manager.push(action1)
      manager.push(action2)

      const undone = manager.undo()

      expect(undone).toEqual(action2)
      expect(manager.canUndo()).toBe(true)
      expect(manager.canRedo()).toBe(true)
    })

    it('should return null when nothing to undo', () => {
      const result = manager.undo()

      expect(result).toBeNull()
    })
  })

  describe('redo', () => {
    it('should reapply undone action', () => {
      const action1 = createAction('add', rect1)
      const action2 = createAction('update', rect2)

      manager.push(action1)
      manager.push(action2)
      manager.undo()

      const redone = manager.redo()

      expect(redone).toEqual(action2)
      expect(manager.canUndo()).toBe(true)
      expect(manager.canRedo()).toBe(false)
    })

    it('should return null when nothing to redo', () => {
      const result = manager.redo()

      expect(result).toBeNull()
    })
  })

  describe('clear', () => {
    it('should clear all history', () => {
      manager.push(createAction('add', rect1))
      manager.push(createAction('update', rect2))

      manager.clear()

      expect(manager.getHistorySize()).toBe(0)
      expect(manager.canUndo()).toBe(false)
      expect(manager.canRedo()).toBe(false)
    })
  })

  describe('getState', () => {
    it('should return current state', () => {
      const action1 = createAction('add', rect1)
      const action2 = createAction('update', rect2)

      manager.push(action1)
      manager.push(action2)
      manager.undo()

      const state: HistoryState = manager.getState()

      expect(state.canUndo).toBe(true)
      expect(state.canRedo).toBe(true)
      expect(state.historySize).toBe(2)
      expect(state.currentIndex).toBe(0)
    })
  })

  describe('onChange callback', () => {
    it('should call callback when history changes', () => {
      const callback = vi.fn()
      manager.setOnChange(callback)

      manager.push(createAction('add', rect1))

      expect(callback).toHaveBeenCalledTimes(1)
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          canUndo: true,
          canRedo: false,
          historySize: 1,
        })
      )
    })

    it('should call callback on undo', () => {
      const callback = vi.fn()
      manager.setOnChange(callback)

      manager.push(createAction('add', rect1))
      manager.undo()

      expect(callback).toHaveBeenCalledTimes(2)
      expect(callback).toHaveBeenLastCalledWith(
        expect.objectContaining({
          canUndo: false,
          canRedo: true,
        })
      )
    })
  })
})