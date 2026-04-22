import type { Rectangle } from '../document/types'

export class RectangleElement {
  static create(id: string, options: Partial<Rectangle>): Rectangle {
    return {
      id,
      type: 'rectangle',
      x: options.x ?? 0,
      y: options.y ?? 0,
      width: options.width ?? 100,
      height: options.height ?? 60,
      rotation: options.rotation ?? 0,
      visible: options.visible ?? true,
      locked: options.locked ?? false,
      name: options.name ?? 'Rectangle',
      zIndex: options.zIndex ?? 0,
      fill: options.fill ?? '#3b82f6',
      stroke: options.stroke ?? '#1d4ed8',
      strokeWidth: options.strokeWidth ?? 2,
      borderRadius: options.borderRadius ?? 0,
    }
  }

  static createDefaults(): Rectangle {
    return {
      id: crypto.randomUUID(),
      type: 'rectangle',
      x: 100,
      y: 100,
      width: 100,
      height: 60,
      rotation: 0,
      visible: true,
      locked: false,
      name: 'Rectangle',
      zIndex: 0,
      fill: '#3b82f6',
      stroke: '#1d4ed8',
      strokeWidth: 2,
      borderRadius: 0,
    }
  }
}