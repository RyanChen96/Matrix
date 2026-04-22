import { CanvasEngine } from '@/core/canvas/CanvasEngine'
import { SelectionManager } from '@/core/selection/SelectionManager'
import { HistoryManager } from '@/core/history/HistoryManager'
import type { Rectangle, Circle } from '@/core/document/types'

describe('CanvasEngine Integration', () => {
  let canvasEngine: CanvasEngine
  let selectionManager: SelectionManager
  let historyManager: HistoryManager

  beforeEach(() => {
    const container = document.createElement('div')
    container.style.width = '800px'
    container.style.height = '600px'
    document.body.appendChild(container)

    selectionManager = new SelectionManager()
    historyManager = new HistoryManager()

    canvasEngine = new CanvasEngine(container, {
      selectionManager,
      historyManager,
    })
  })

  afterEach(() => {
    canvasEngine.dispose()
    const container = document.querySelector('div')
    if (container) {
      document.body.removeChild(container)
    }
  })

  describe('element creation and selection', () => {
    it('should create and select rectangle', () => {
      const rect: Rectangle = {
        id: 'rect1',
        type: 'rectangle',
        x: 100,
        y: 100,
        width: 200,
        height: 100,
        rotation: 0,
        visible: true,
        locked: false,
        name: 'Test Rect',
        fill: '#ff0000',
        stroke: '#000000',
        strokeWidth: 2,
        borderRadius: 5,
        zIndex: 1,
      }

      canvasEngine.addElement(rect)

      const selected = canvasEngine.getSelectedElement()
      expect(selected?.id).toBe('rect1')
      expect(selectionManager.hasSelection()).toBe(true)
    })

    it('should create and select circle', () => {
      const circle: Circle = {
        id: 'circle1',
        type: 'circle',
        x: 400,
        y: 200,
        width: 100,
        height: 100,
        rotation: 0,
        visible: true,
        locked: false,
        name: 'Test Circle',
        fill: '#00ff00',
        stroke: '#000000',
        strokeWidth: 2,
        zIndex: 2,
      }

      canvasEngine.addElement(circle)

      const selected = canvasEngine.getSelectedElement()
      expect(selected?.id).toBe('circle1')
    })
  })

  describe('selection management', () => {
    it('should handle multiple selection', () => {
      const rect1: Rectangle = {
        id: 'rect1',
        type: 'rectangle',
        x: 50,
        y: 50,
        width: 100,
        height: 80,
        rotation: 0,
        visible: true,
        locked: false,
        name: 'Rect 1',
        fill: '#ff0000',
        stroke: '#000000',
        strokeWidth: 1,
        borderRadius: 0,
        zIndex: 1,
      }

      const rect2: Rectangle = {
        id: 'rect2',
        type: 'rectangle',
        x: 200,
        y: 50,
        width: 100,
        height: 80,
        rotation: 0,
        visible: true,
        locked: false,
        name: 'Rect 2',
        fill: '#00ff00',
        stroke: '#000000',
        strokeWidth: 1,
        borderRadius: 0,
        zIndex: 2,
      }

      canvasEngine.addElement(rect1)
      canvasEngine.addElement(rect2)

      selectionManager.addToSelection(rect1)
      selectionManager.addToSelection(rect2)

      expect(selectionManager.getSelectedCount()).toBe(2)
      expect(selectionManager.getSelectedIds()).toContain('rect1')
      expect(selectionManager.getSelectedIds()).toContain('rect2')
    })
  })

  describe('history management', () => {
    it('should record add action to history', () => {
      const rect: Rectangle = {
        id: 'rect1',
        type: 'rectangle',
        x: 100,
        y: 100,
        width: 200,
        height: 100,
        rotation: 0,
        visible: true,
        locked: false,
        name: 'Test Rect',
        fill: '#ff0000',
        stroke: '#000000',
        strokeWidth: 2,
        borderRadius: 5,
        zIndex: 1,
      }

      canvasEngine.addElement(rect)

      expect(historyManager.canUndo()).toBe(true)
      expect(historyManager.getHistorySize()).toBe(1)
    })

    it('should undo add action', () => {
      const rect: Rectangle = {
        id: 'rect1',
        type: 'rectangle',
        x: 100,
        y: 100,
        width: 200,
        height: 100,
        rotation: 0,
        visible: true,
        locked: false,
        name: 'Test Rect',
        fill: '#ff0000',
        stroke: '#000000',
        strokeWidth: 2,
        borderRadius: 5,
        zIndex: 1,
      }

      canvasEngine.addElement(rect)
      historyManager.undo()

      expect(historyManager.canUndo()).toBe(false)
      expect(historyManager.canRedo()).toBe(true)
    })
  })

  describe('viewport operations', () => {
    it('should zoom in', () => {
      const initialZoom = canvasEngine.getZoom()
      canvasEngine.zoomIn()
      const newZoom = canvasEngine.getZoom()

      expect(newZoom).toBeGreaterThan(initialZoom)
    })

    it('should zoom out', () => {
      canvasEngine.zoomIn()
      const initialZoom = canvasEngine.getZoom()
      canvasEngine.zoomOut()
      const newZoom = canvasEngine.getZoom()

      expect(newZoom).toBeLessThan(initialZoom)
    })

    it('should reset zoom', () => {
      canvasEngine.zoomIn()
      canvasEngine.zoomIn()
      canvasEngine.resetZoom()

      expect(canvasEngine.getZoom()).toBe(1)
    })

    it('should pan viewport', () => {
      const initialPan = canvasEngine.getPan()
      canvasEngine.pan(50, 30)
      const newPan = canvasEngine.getPan()

      expect(newPan.x).toBe(initialPan.x + 50)
      expect(newPan.y).toBe(initialPan.y + 30)
    })
  })

  describe('grid operations', () => {
    it('should toggle grid visibility', () => {
      canvasEngine.setGridVisible(true)
      expect(canvasEngine.isGridVisible()).toBe(true)

      canvasEngine.setGridVisible(false)
      expect(canvasEngine.isGridVisible()).toBe(false)
    })

    it('should update grid size', () => {
      canvasEngine.setGridSize(20)
      expect(canvasEngine.getGridSize()).toBe(20)
    })
  })
})