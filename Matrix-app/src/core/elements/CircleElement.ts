import type { Circle } from '../document/types'

export class CircleElement {
  static create(id: string, options: Partial<Circle>): Circle {
    return {
      id,
      type: 'circle',
      x: options.x ?? 0,
      y: options.y ?? 0,
      width: options.width ?? 80,
      height: options.height ?? 80,
      rotation: options.rotation ?? 0,
      visible: options.visible ?? true,
      locked: options.locked ?? false,
      name: options.name ?? 'Circle',
      zIndex: options.zIndex ?? 0,
      fill: options.fill ?? '#10b981',
      stroke: options.stroke ?? '#059669',
      strokeWidth: options.strokeWidth ?? 2,
    }
  }

  static createDefaults(): Circle {
    return {
      id: crypto.randomUUID(),
      type: 'circle',
      x: 100,
      y: 100,
      width: 80,
      height: 80,
      rotation: 0,
      visible: true,
      locked: false,
      name: 'Circle',
      zIndex: 0,
      fill: '#10b981',
      stroke: '#059669',
      strokeWidth: 2,
    }
  }
}