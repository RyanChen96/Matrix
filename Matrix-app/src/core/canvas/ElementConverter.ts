import * as fabric from 'fabric'
import type { Element, Rectangle, Circle, Text, Image } from '../document/types'

export class ElementConverter {
  toFabricObject(element: Element): fabric.Object {
    switch (element.type) {
      case 'rectangle':
        return this.rectangleToFabric(element)
      case 'circle':
        return this.circleToFabric(element)
      case 'text':
        return this.textToFabric(element)
      case 'image':
        return this.imageToFabric(element)
      default:
        throw new Error(`Unknown element type: ${(element as any).type}`)
    }
  }

  private rectangleToFabric(element: Rectangle): fabric.Rect {
    return new fabric.Rect({
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      angle: element.rotation,
      fill: element.fill,
      stroke: element.stroke,
      strokeWidth: element.strokeWidth,
      rx: element.borderRadius,
      ry: element.borderRadius,
      visible: element.visible,
      selectable: !element.locked,
      hasControls: !element.locked,
      hasBorders: !element.locked,
    })
  }

  private circleToFabric(element: Circle): fabric.Ellipse {
    return new fabric.Ellipse({
      left: element.x,
      top: element.y,
      rx: element.width / 2,
      ry: element.height / 2,
      angle: element.rotation,
      fill: element.fill,
      stroke: element.stroke,
      strokeWidth: element.strokeWidth,
      visible: element.visible,
      selectable: !element.locked,
      hasControls: !element.locked,
      hasBorders: !element.locked,
    })
  }

  private textToFabric(element: Text): fabric.IText {
    return new fabric.IText(element.content, {
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      angle: element.rotation,
      fontFamily: element.fontFamily,
      fontSize: element.fontSize,
      fontWeight: element.fontWeight,
      fill: element.fill,
      textAlign: element.textAlign,
      visible: element.visible,
      selectable: !element.locked,
      hasControls: !element.locked,
      hasBorders: !element.locked,
    })
  }

  private imageToFabric(element: Image): fabric.Image {
    const dataUrl = `data:${element.mimeType};base64,${this.uint8ToBase64(element.data)}`
    
    const imgElement = new Image()
    imgElement.src = dataUrl
    imgElement.width = element.width
    imgElement.height = element.height

    return new fabric.Image(imgElement, {
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      angle: element.rotation,
      visible: element.visible,
      selectable: !element.locked,
      hasControls: !element.locked,
      hasBorders: !element.locked,
      cropX: element.crop?.x ?? 0,
      cropY: element.crop?.y ?? 0,
    })
  }

  private uint8ToBase64(data: Uint8Array): string {
    return btoa(String.fromCharCode(...data))
  }

  fromFabricObject(fabricObj: fabric.Object): Partial<Element> {
    const baseProps: Partial<Element> = {
      x: fabricObj.left ?? 0,
      y: fabricObj.top ?? 0,
      width: fabricObj.width ?? 0,
      height: fabricObj.height ?? 0,
      rotation: fabricObj.angle ?? 0,
      visible: fabricObj.visible ?? true,
      locked: !(fabricObj.selectable ?? true),
    }

    if (fabricObj.type === 'rect') {
      const rect = fabricObj as fabric.Rect
      return {
        ...baseProps,
        type: 'rectangle',
        fill: rect.fill as string,
        stroke: rect.stroke as string,
        strokeWidth: rect.strokeWidth ?? 0,
        borderRadius: rect.rx ?? 0,
      }
    }

    if (fabricObj.type === 'ellipse') {
      const ellipse = fabricObj as fabric.Ellipse
      return {
        ...baseProps,
        type: 'circle',
        width: (ellipse.rx ?? 0) * 2,
        height: (ellipse.ry ?? 0) * 2,
        fill: ellipse.fill as string,
        stroke: ellipse.stroke as string,
        strokeWidth: ellipse.strokeWidth ?? 0,
      }
    }

    if (fabricObj.type === 'i-text') {
      const text = fabricObj as fabric.IText
      return {
        ...baseProps,
        type: 'text',
        content: text.text ?? '',
        fontFamily: text.fontFamily ?? 'Inter, sans-serif',
        fontSize: text.fontSize ?? 16,
        fontWeight: text.fontWeight as 'normal' | 'bold' ?? 'normal',
        fill: text.fill as string,
        textAlign: text.textAlign as 'left' | 'center' | 'right' ?? 'left',
      }
    }

    if (fabricObj.type === 'image') {
      return {
        ...baseProps,
        type: 'image',
      }
    }

    return baseProps
  }
}