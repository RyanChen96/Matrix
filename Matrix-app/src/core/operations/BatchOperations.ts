import type { BaseElement } from '../document/types'

export interface BatchOperationResult<T = any> {
  success: boolean
  affectedCount: number
  data?: T
  error?: string
}

export interface BatchMoveOptions {
  offsetX: number
  offsetY: number
  snapToGrid?: boolean
  gridSize?: number
}

export interface BatchTransformOptions {
  scaleX?: number
  scaleY?: number
  rotation?: number
  originX?: 'left' | 'center' | 'right'
  originY?: 'top' | 'center' | 'bottom'
}

export class BatchOperations {
  static moveElements(
    elements: BaseElement[],
    options: BatchMoveOptions
  ): BatchOperationResult<BaseElement[]> {
    try {
      const { offsetX, offsetY, snapToGrid, gridSize } = options
      const result = elements.map((element) => {
        let newX = element.x + offsetX
        let newY = element.y + offsetY

        if (snapToGrid && gridSize) {
          newX = Math.round(newX / gridSize) * gridSize
          newY = Math.round(newY / gridSize) * gridSize
        }

        return {
          ...element,
          x: newX,
          y: newY,
        }
      })

      return {
        success: true,
        affectedCount: result.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static transformElements(
    elements: BaseElement[],
    options: BatchTransformOptions
  ): BatchOperationResult<BaseElement[]> {
    try {
      const { scaleX, scaleY, rotation, originX = 'center', originY = 'center' } = options
      const result = elements.map((element) => {
        let newWidth = element.width
        let newHeight = element.height
        let newRotation = element.rotation
        let newX = element.x
        let newY = element.y

        if (scaleX !== undefined && scaleX !== 1) {
          const widthDelta = element.width * (scaleX - 1)
          newWidth = element.width * scaleX

          if (originX === 'center') {
            newX = element.x - widthDelta / 2
          } else if (originX === 'right') {
            newX = element.x - widthDelta
          }
        }

        if (scaleY !== undefined && scaleY !== 1) {
          const heightDelta = element.height * (scaleY - 1)
          newHeight = element.height * scaleY

          if (originY === 'center') {
            newY = element.y - heightDelta / 2
          } else if (originY === 'bottom') {
            newY = element.y - heightDelta
          }
        }

        if (rotation !== undefined && rotation !== 0) {
          newRotation = element.rotation + rotation
        }

        return {
          ...element,
          x: newX,
          y: newY,
          width: newWidth,
          height: newHeight,
          rotation: newRotation,
        }
      })

      return {
        success: true,
        affectedCount: result.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static updateProperties(
    elements: BaseElement[],
    properties: Partial<Element>
  ): BatchOperationResult<BaseElement[]> {
    try {
      const result = elements.map((element) => ({
        ...element,
        ...properties,
      }))

      return {
        success: true,
        affectedCount: result.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static duplicateElements(
    elements: BaseElement[],
    offsetX = 20,
    offsetY = 20
  ): BatchOperationResult<BaseElement[]> {
    try {
      const result = elements.map((element, index) => ({
        ...element,
        id: `${element.id}_dup_${index}_${Date.now()}`,
        x: element.x + offsetX * (index + 1),
        y: element.y + offsetY * (index + 1),
      }))

      return {
        success: true,
        affectedCount: result.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static deleteElements(
    elements: BaseElement[],
    allElements: BaseElement[]
  ): BatchOperationResult<BaseElement[]> {
    try {
      const idsToDelete = new Set(elements.map((el) => el.id))
      const result = allElements.filter((el) => !idsToDelete.has(el.id))

      return {
        success: true,
        affectedCount: elements.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static alignElements(
    elements: BaseElement[],
    alignment: 'left' | 'right' | 'top' | 'bottom' | 'center' | 'middle'
  ): BatchOperationResult<BaseElement[]> {
    try {
      if (elements.length < 2) {
        return {
          success: true,
          affectedCount: elements.length,
          data: elements,
        }
      }

      const bounds = this.getBoundingBox(elements)
      const result = elements.map((element) => {
        let newX = element.x
        let newY = element.y

        switch (alignment) {
          case 'left':
            newX = bounds.x
            break
          case 'right':
            newX = bounds.x + bounds.width - element.width
            break
          case 'top':
            newY = bounds.y
            break
          case 'bottom':
            newY = bounds.y + bounds.height - element.height
            break
          case 'center':
            newX = bounds.x + bounds.width / 2 - element.width / 2
            break
          case 'middle':
            newY = bounds.y + bounds.height / 2 - element.height / 2
            break
        }

        return {
          ...element,
          x: newX,
          y: newY,
        }
      })

      return {
        success: true,
        affectedCount: result.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static distributeElements(
    elements: BaseElement[],
    direction: 'horizontal' | 'vertical'
  ): BatchOperationResult<BaseElement[]> {
    try {
      if (elements.length < 3) {
        return {
          success: true,
          affectedCount: elements.length,
          data: elements,
        }
      }

      const sorted = [...elements].sort((a, b) =>
        direction === 'horizontal' ? a.x - b.x : a.y - b.y
      )

      const bounds = this.getBoundingBox(sorted)
      const totalSpace = direction === 'horizontal' ? bounds.width : bounds.height
      const totalElementSize = sorted.reduce(
        (sum, el) => sum + (direction === 'horizontal' ? el.width : el.height),
        0
      )
      const gap = (totalSpace - totalElementSize) / (sorted.length - 1)

      const result = sorted.map((element, index) => {
        if (index === 0 || index === sorted.length - 1) {
          return element
        }

        const prevElement = sorted[index - 1]
        const prevEnd =
          direction === 'horizontal'
            ? prevElement.x + prevElement.width
            : prevElement.y + prevElement.height

        const newPos = direction === 'horizontal' ? prevEnd + gap : prevEnd + gap

        return {
          ...element,
          x: direction === 'horizontal' ? newPos : element.x,
          y: direction === 'vertical' ? newPos : element.y,
        }
      })

      return {
        success: true,
        affectedCount: result.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static bringToFront(
    elements: BaseElement[],
    allElements: BaseElement[]
  ): BatchOperationResult<BaseElement[]> {
    try {
      const maxZIndex = Math.max(...allElements.map((el) => el.zIndex), 0)
      const elementIds = new Set(elements.map((el) => el.id))

      let currentZ = maxZIndex + 1
      const result = allElements.map((element) => {
        if (elementIds.has(element.id)) {
          return { ...element, zIndex: currentZ++ }
        }
        return element
      })

      return {
        success: true,
        affectedCount: elements.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  static sendToBack(
    elements: BaseElement[],
    allElements: BaseElement[]
  ): BatchOperationResult<BaseElement[]> {
    try {
      const minZIndex = Math.min(...allElements.map((el) => el.zIndex), 0)
      const elementIds = new Set(elements.map((el) => el.id))

      let currentZ = minZIndex - elements.length
      const result = allElements.map((element) => {
        if (elementIds.has(element.id)) {
          return { ...element, zIndex: currentZ++ }
        }
        return element
      })

      return {
        success: true,
        affectedCount: elements.length,
        data: result,
      }
    } catch (error) {
      return {
        success: false,
        affectedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  private static getBoundingBox(elements: BaseElement[]) {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    elements.forEach((el) => {
      minX = Math.min(minX, el.x)
      minY = Math.min(minY, el.y)
      maxX = Math.max(maxX, el.x + el.width)
      maxY = Math.max(maxY, el.y + el.height)
    })

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    }
  }
}
