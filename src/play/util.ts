import type { Stage, Vec } from './game'

export const TAU = Math.PI * 2

export const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo)

export const pick = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** Shortest signed turn from angle `a` to angle `b`. */
export const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/** True when `p` is more than `margin` past the screen edge. A negative margin tests an inset box. */
export const outside = (s: Stage, p: Vec, margin: number) =>
  p.x < -margin || p.x > s.w + margin || p.y < -margin || p.y > s.h + margin

/** Angle pointing from (x, y) to `p`, or a random one when they coincide (key presses land dead center). */
export function awayFrom(p: Vec, x: number, y: number) {
  const dx = p.x - x
  const dy = p.y - y
  return Math.hypot(dx, dy) < 1 ? rand(0, TAU) : Math.atan2(dy, dx)
}

/** Turn rate that steers a wanderer back toward the middle once it strays within `margin` of an edge. */
export function homing(s: Stage, p: Vec, a: number, margin: number, rate: number) {
  if (!outside(s, p, -margin)) return 0
  return clamp(turn(a, Math.atan2(s.h / 2 - p.y, s.w / 2 - p.x)), -1, 1) * rate
}

export function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

export function oval(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU)
  ctx.fill()
}

/** Fills the screen with a solid color, or a top-to-bottom gradient when two are given. */
export function backdrop(s: Stage, top: string, bottom?: string) {
  let fill: string | CanvasGradient = top
  if (bottom) {
    fill = s.ctx.createLinearGradient(0, 0, 0, s.h)
    fill.addColorStop(0, top)
    fill.addColorStop(1, bottom)
  }
  s.ctx.fillStyle = fill
  s.ctx.fillRect(0, 0, s.w, s.h)
}

export const near = (p: Vec, x: number, y: number, r: number) => Math.hypot(p.x - x, p.y - y) < r

/** A random point comfortably inside the screen. */
export const spot = (s: Stage): Vec => ({ x: rand(0.12, 0.88) * s.w, y: rand(0.12, 0.88) * s.h })

export interface Wanderer extends Vec {
  a: number
  /** Stage units per second. */
  speed: number
  phase: number
}

/** Meandering movement for things that fly or swim. Stays on screen by steering back from the edges. */
export function wander(s: Stage, m: Wanderer, dt: number, wobble: number, margin: number) {
  m.phase += dt
  const sway = Math.sin(m.phase * 1.3) + Math.sin(m.phase * 0.7 + 1)
  m.a += (sway * wobble + homing(s, m, m.a, margin, 3)) * dt
  m.x += Math.cos(m.a) * m.speed * s.u * dt
  m.y += Math.sin(m.a) * m.speed * s.u * dt
}
