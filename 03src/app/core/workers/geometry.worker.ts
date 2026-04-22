interface Point {
  x: number
  y: number
}

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

interface Element {
  id: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  zIndex: number
}

interface WorkerMessage {
  type: string
  id: string
  data: any
}

interface WorkerResponse {
  type: string
  id: string
  result: any
  error?: string
}

function pointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  )
}

function rectIntersects(rect1: Rect, rect2: Rect): boolean {
  return !(
    rect1.x + rect1.width < rect2.x ||
    rect2.x + rect2.width < rect1.x ||
    rect1.y + rect1.height < rect2.y ||
    rect2.y + rect2.height < rect1.y
  )
}

function getBoundingBox(elements: Element[]): Rect {
  if (elements.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const element of elements) {
    minX = Math.min(minX, element.x)
    minY = Math.min(minY, element.y)
    maxX = Math.max(maxX, element.x + element.width)
    maxY = Math.max(maxY, element.y + element.height)
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

function distance(point1: Point, point2: Point): number {
  const dx = point2.x - point1.x
  const dy = point2.y - point1.y
  return Math.sqrt(dx * dx + dy * dy)
}

function snapToGrid(point: Point, gridSize: number): Point {
  return {
    x: Math.round(point.x / gridSize) * gridSize,
    y: Math.round(point.y / gridSize) * gridSize,
  }
}

function findNearestElement(point: Point, elements: Element[]): string | null {
  if (elements.length === 0) return null

  let nearestId = null
  let minDist = Infinity

  for (const element of elements) {
    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2
    const dist = distance(point, { x: centerX, y: centerY })

    if (dist < minDist) {
      minDist = dist
      nearestId = element.id
    }
  }

  return nearestId
}

function checkCollision(point: Point, elements: Element[]): string | null {
  for (const element of elements) {
    const rect = {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
    }
    if (pointInRect(point, rect)) {
      return element.id
    }
  }
  return null
}

function findElementsInRect(searchRect: Rect, elements: Element[]): string[] {
  const result = []
  for (const element of elements) {
    const elementRect = {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
    }
    if (rectIntersects(searchRect, elementRect)) {
      result.push(element.id)
    }
  }
  return result
}

function sortElementsByZIndex(elements: Element[]): Element[] {
  return [...elements].sort((a, b) => a.zIndex - b.zIndex)
}

function batchUpdatePositions(elements, offsetX, offsetY): Element[] {
  return elements.map((element) => ({
    ...element,
    x: element.x + offsetX,
    y: element.y + offsetY,
  }))
}

function processGeometryMessage(message) {
  try {
    switch (message.type) {
      case "CHECK_COLLISION": {
        const { point, elements } = message.data
        const result = checkCollision(point, elements)
        return { type: message.type, id: message.id, result }
      }

      case "FIND_ELEMENTS_IN_RECT": {
        const { rect, elements } = message.data
        const result = findElementsInRect(rect, elements)
        return { type: message.type, id: message.id, result }
      }

      case "GET_BOUNDING_BOX": {
        const { elements } = message.data
        const result = getBoundingBox(elements)
        return { type: message.type, id: message.id, result }
      }

      case "FIND_NEAREST": {
        const { point, elements } = message.data
        const result = findNearestElement(point, elements)
        return { type: message.type, id: message.id, result }
      }

      case "SNAP_TO_GRID": {
        const { point, gridSize } = message.data
        const result = snapToGrid(point, gridSize)
        return { type: message.type, id: message.id, result }
      }

      case "SORT_BY_ZINDEX": {
        const { elements } = message.data
        const result = sortElementsByZIndex(elements)
        return { type: message.type, id: message.id, result }
      }

      case "BATCH_UPDATE_POSITIONS": {
        const { elements, offsetX, offsetY } = message.data
        const result = batchUpdatePositions(elements, offsetX, offsetY)
        return { type: message.type, id: message.id, result }
      }

      default:
        return {
          type: message.type,
          id: message.id,
          result: null,
          error: `Unknown message type: ${message.type}`,
        }
    }
  } catch (error) {
    return {
      type: message.type,
      id: message.id,
      result: null,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

self.onmessage = (e) => {
  const response = processGeometryMessage(e.data)
  self.postMessage(response)
}
