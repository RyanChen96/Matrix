import { BatchOperations } from '@/core/operations/BatchOperations'
import type { Rectangle } from '@/core/document/types'

describe('BatchOperations', () => {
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

  const rect3: Rectangle = {
    id: 'rect3',
    type: 'rectangle',
    x: 240,
    y: 30,
    width: 100,
    height: 50,
    rotation: 0,
    visible: true,
    locked: false,
    name: 'Rect 3',
    fill: '#ffffff',
    stroke: '#000000',
    strokeWidth: 1,
    borderRadius: 0,
    zIndex: 3,
  }

  describe('moveElements', () => {
    it('should move elements by offset', () => {
      const result = BatchOperations.moveElements([rect1, rect2], {
        offsetX: 50,
        offsetY: 30,
      })

      expect(result.success).toBe(true)
      expect(result.affectedCount).toBe(2)
      expect(result.data![0].x).toBe(60)
      expect(result.data![0].y).toBe(40)
      expect(result.data![1].x).toBe(170)
      expect(result.data![1].y).toBe(50)
    })

    it('should snap to grid when enabled', () => {
      const result = BatchOperations.moveElements([rect1], {
        offsetX: 15,
        offsetY: 15,
        snapToGrid: true,
        gridSize: 10,
      })

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(20)
      expect(result.data![0].y).toBe(20)
    })
  })

  describe('transformElements', () => {
    it('should scale elements', () => {
      const result = BatchOperations.transformElements([rect1], {
        scaleX: 2,
        scaleY: 2,
      })

      expect(result.success).toBe(true)
      expect(result.data![0].width).toBe(200)
      expect(result.data![0].height).toBe(100)
    })

    it('should rotate elements', () => {
      const result = BatchOperations.transformElements([rect1], {
        rotation: 45,
      })

      expect(result.success).toBe(true)
      expect(result.data![0].rotation).toBe(45)
    })

    it('should scale from center origin', () => {
      const result = BatchOperations.transformElements([rect1], {
        scaleX: 2,
        originX: 'center',
      })

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(-40)
      expect(result.data![0].width).toBe(200)
    })

    it('should scale from right origin', () => {
      const result = BatchOperations.transformElements([rect1], {
        scaleX: 2,
        originX: 'right',
      })

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(-90)
      expect(result.data![0].width).toBe(200)
    })
  })

  describe('updateProperties', () => {
    it('should update common properties', () => {
      const result = BatchOperations.updateProperties([rect1, rect2], {
        visible: false,
        locked: true,
      })

      expect(result.success).toBe(true)
      expect(result.data![0].visible).toBe(false)
      expect(result.data![0].locked).toBe(true)
      expect(result.data![1].visible).toBe(false)
      expect(result.data![1].locked).toBe(true)
    })

    it('should update element-specific properties', () => {
      const result = BatchOperations.updateProperties([rect1], {
        fill: '#ff0000',
        borderRadius: 10,
      })

      expect(result.success).toBe(true)
      expect(result.data![0].fill).toBe('#ff0000')
      expect(result.data![0].borderRadius).toBe(10)
    })
  })

  describe('duplicateElements', () => {
    it('should create duplicates with unique ids', () => {
      const result = BatchOperations.duplicateElements([rect1, rect2])

      expect(result.success).toBe(true)
      expect(result.affectedCount).toBe(2)
      expect(result.data![0].id).not.toBe(rect1.id)
      expect(result.data![1].id).not.toBe(rect2.id)
      expect(result.data![0].id).not.toBe(result.data![1].id)
    })

    it('should offset duplicates', () => {
      const result = BatchOperations.duplicateElements([rect1], 50, 50)

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(60)
      expect(result.data![0].y).toBe(60)
    })
  })

  describe('deleteElements', () => {
    it('should remove specified elements', () => {
      const result = BatchOperations.deleteElements([rect1], [rect1, rect2, rect3])

      expect(result.success).toBe(true)
      expect(result.affectedCount).toBe(1)
      expect(result.data!.length).toBe(2)
      expect(result.data!.map((el) => el.id)).toEqual(['rect2', 'rect3'])
    })
  })

  describe('alignElements', () => {
    it('should align to left', () => {
      const result = BatchOperations.alignElements([rect1, rect2, rect3], 'left')

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(10)
      expect(result.data![1].x).toBe(10)
      expect(result.data![2].x).toBe(10)
    })

    it('should align to right', () => {
      const result = BatchOperations.alignElements([rect1, rect2, rect3], 'right')

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(140)
      expect(result.data![1].x).toBe(140)
      expect(result.data![2].x).toBe(140)
    })

    it('should align to center', () => {
      const result = BatchOperations.alignElements([rect1, rect2, rect3], 'center')

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(75)
      expect(result.data![1].x).toBe(75)
      expect(result.data![2].x).toBe(75)
    })

    it('should align to top', () => {
      const result = BatchOperations.alignElements([rect1, rect2, rect3], 'top')

      expect(result.success).toBe(true)
      expect(result.data![0].y).toBe(10)
      expect(result.data![1].y).toBe(10)
      expect(result.data![2].y).toBe(10)
    })

    it('should align to bottom', () => {
      const result = BatchOperations.alignElements([rect1, rect2, rect3], 'bottom')

      expect(result.success).toBe(true)
      expect(result.data![0].y).toBe(30)
      expect(result.data![1].y).toBe(30)
      expect(result.data![2].y).toBe(30)
    })

    it('should align to middle', () => {
      const result = BatchOperations.alignElements([rect1, rect2, rect3], 'middle')

      expect(result.success).toBe(true)
      expect(result.data![0].y).toBe(20)
      expect(result.data![1].y).toBe(20)
      expect(result.data![2].y).toBe(20)
    })

    it('should return original elements when less than 2 elements', () => {
      const result = BatchOperations.alignElements([rect1], 'left')

      expect(result.success).toBe(true)
      expect(result.data).toEqual([rect1])
    })
  })

  describe('distributeElements', () => {
    it('should distribute horizontally', () => {
      const elements = [
        { ...rect1, x: 10, width: 50 },
        { ...rect2, x: 150, width: 50 },
        { ...rect3, x: 290, width: 50 },
      ]
      const result = BatchOperations.distributeElements(elements, 'horizontal')

      expect(result.success).toBe(true)
      expect(result.data![0].x).toBe(10)
      expect(result.data![1].x).toBe(130)
      expect(result.data![2].x).toBe(250)
    })

    it('should distribute vertically', () => {
      const elements = [
        { ...rect1, y: 10, height: 30 },
        { ...rect2, y: 100, height: 30 },
        { ...rect3, y: 190, height: 30 },
      ]
      const result = BatchOperations.distributeElements(elements, 'vertical')

      expect(result.success).toBe(true)
      expect(result.data![0].y).toBe(10)
      expect(result.data![1].y).toBe(100)
      expect(result.data![2].y).toBe(190)
    })

    it('should return original elements when less than 3 elements', () => {
      const result = BatchOperations.distributeElements([rect1, rect2], 'horizontal')

      expect(result.success).toBe(true)
      expect(result.data).toEqual([rect1, rect2])
    })
  })

  describe('bringToFront', () => {
    it('should bring elements to front', () => {
      const result = BatchOperations.bringToFront([rect1], [rect1, rect2, rect3])

      expect(result.success).toBe(true)
      expect(result.data![0].zIndex).toBe(4)
      expect(result.data![1].zIndex).toBe(2)
      expect(result.data![2].zIndex).toBe(3)
    })

    it('should handle multiple elements', () => {
      const result = BatchOperations.bringToFront([rect1, rect2], [rect1, rect2, rect3])

      expect(result.success).toBe(true)
      expect(result.data![0].zIndex).toBe(4)
      expect(result.data![1].zIndex).toBe(5)
      expect(result.data![2].zIndex).toBe(3)
    })
  })

  describe('sendToBack', () => {
    it('should send elements to back', () => {
      const result = BatchOperations.sendToBack([rect3], [rect1, rect2, rect3])

      expect(result.success).toBe(true)
      expect(result.data![0].zIndex).toBe(1)
      expect(result.data![1].zIndex).toBe(2)
      expect(result.data![2].zIndex).toBe(-1)
    })
  })
})