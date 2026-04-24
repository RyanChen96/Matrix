import type { Element, ElementType, Rectangle, Circle, Text, Image } from '../document/types'
import { RectangleElement } from './RectangleElement'
import { CircleElement } from './CircleElement'
import { TextElement } from './TextElement'
import { ImageElement } from './ImageElement'

export class ElementRegistry {
  private static creators: Record<ElementType, () => Element> = {
    rectangle: RectangleElement.createDefaults,
    circle: CircleElement.createDefaults,
    text: TextElement.createDefaults,
    image: ImageElement.createDefaults,
  }

  static create(type: ElementType): Element {
    const creator = this.creators[type]
    if (!creator) {
      throw new Error(`Unknown element type: ${type}`)
    }
    return creator()
  }

  static createRectangle(options?: Partial<Rectangle>): Rectangle {
    return RectangleElement.create(crypto.randomUUID(), options ?? {})
  }

  static createCircle(options?: Partial<Circle>): Circle {
    return CircleElement.create(crypto.randomUUID(), options ?? {})
  }

  static createText(options?: Partial<Text>): Text {
    return TextElement.create(crypto.randomUUID(), options ?? {})
  }

  static createImage(options?: Partial<Image>): Image {
    return ImageElement.create(crypto.randomUUID(), options ?? {})
  }

  static registerType(type: ElementType, creator: () => Element): void {
    this.creators[type] = creator
  }

  static getTypes(): ElementType[] {
    return Object.keys(this.creators) as ElementType[]
  }
}