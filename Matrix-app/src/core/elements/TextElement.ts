import type { Text } from '../document/types'

export class TextElement {
  static create(id: string, options: Partial<Text>): Text {
    return {
      id,
      type: 'text',
      x: options.x ?? 0,
      y: options.y ?? 0,
      width: options.width ?? 200,
      height: options.height ?? 40,
      rotation: options.rotation ?? 0,
      visible: options.visible ?? true,
      locked: options.locked ?? false,
      name: options.name ?? 'Text',
      zIndex: options.zIndex ?? 0,
      content: options.content ?? 'New Text',
      fontFamily: options.fontFamily ?? 'Inter, sans-serif',
      fontSize: options.fontSize ?? 16,
      fontWeight: options.fontWeight ?? 'normal',
      fill: options.fill ?? '#1f2937',
      textAlign: options.textAlign ?? 'left',
    }
  }

  static createDefaults(): Text {
    return {
      id: crypto.randomUUID(),
      type: 'text',
      x: 100,
      y: 100,
      width: 200,
      height: 40,
      rotation: 0,
      visible: true,
      locked: false,
      name: 'Text',
      zIndex: 0,
      content: 'New Text',
      fontFamily: 'Inter, sans-serif',
      fontSize: 16,
      fontWeight: 'normal',
      fill: '#1f2937',
      textAlign: 'left',
    }
  }
}