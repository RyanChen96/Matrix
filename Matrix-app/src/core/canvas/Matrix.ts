export interface Point {
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export class Matrix {
  constructor(
    public a: number,
    public b: number,
    public c: number,
    public d: number,
    public e: number,
    public f: number
  ) {}

  static identity(): Matrix {
    return new Matrix(1, 0, 0, 1, 0, 0)
  }

  static scale(scale: number, center: Point): Matrix {
    const sx = scale
    const sy = scale
    const cx = center.x
    const cy = center.y
    return new Matrix(
      sx, 0,
      0, sy,
      cx - cx * sx,
      cy - cy * sy
    )
  }

  multiply(other: Matrix): Matrix {
    return new Matrix(
      this.a * other.a + this.b * other.c,
      this.a * other.b + this.b * other.d,
      this.c * other.a + this.d * other.c,
      this.c * other.b + this.d * other.d,
      this.e * other.a + this.f * other.c + other.e,
      this.e * other.b + this.f * other.d + other.f
    )
  }

  transformPoint(pt: Point): Point {
    return {
      x: pt.x * this.a + pt.y * this.c + this.e,
      y: pt.x * this.b + pt.y * this.d + this.f,
    }
  }

  transformRect(rect: Rect): Rect {
    const tl = this.transformPoint({ x: rect.x, y: rect.y })
    const tr = this.transformPoint({ x: rect.x + rect.width, y: rect.y })
    const bl = this.transformPoint({ x: rect.x, y: rect.y + rect.height })
    const br = this.transformPoint({ x: rect.x + rect.width, y: rect.y + rect.height })

    const minX = Math.min(tl.x, tr.x, bl.x, br.x)
    const maxX = Math.max(tl.x, tr.x, bl.x, br.x)
    const minY = Math.min(tl.y, tr.y, bl.y, br.y)
    const maxY = Math.max(tl.y, tr.y, bl.y, br.y)

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    }
  }
}

export function transformPoint(pt: Point, mtx: Matrix): Point {
  return mtx.transformPoint(pt)
}

export function transformRect(rect: Rect, mtx: Matrix): Rect {
  return mtx.transformRect(rect)
}
