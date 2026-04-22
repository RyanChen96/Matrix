import type { Image } from '../document/types'

export class ImageElement {
  static create(id: string, options: Partial<Image>): Image {
    return {
      id,
      type: 'image',
      x: options.x ?? 0,
      y: options.y ?? 0,
      width: options.width ?? 200,
      height: options.height ?? 150,
      rotation: options.rotation ?? 0,
      visible: options.visible ?? true,
      locked: options.locked ?? false,
      name: options.name ?? 'Image',
      zIndex: options.zIndex ?? 0,
      data: options.data ?? new Uint8Array(),
      mimeType: options.mimeType ?? 'image/png',
      crop: options.crop,
    }
  }

  static createDefaults(): Image {
    return {
      id: crypto.randomUUID(),
      type: 'image',
      x: 100,
      y: 100,
      width: 200,
      height: 150,
      rotation: 0,
      visible: true,
      locked: false,
      name: 'Image',
      zIndex: 0,
      data: new Uint8Array(),
      mimeType: 'image/png',
    }
  }
}