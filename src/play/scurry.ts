import type { Stage, Vec } from './game'
import { TAU, awayFrom, rand } from './util'

// Shared run-and-freeze movement for ground prey (mice, bugs).
// Darting, then freezing, is what makes a cat stalk and pounce.

type Range = readonly [number, number]

export interface Gait {
  /** Run speed, in stage units per second. */
  speed: Range
  /** Seconds spent running, then resting. */
  run: Range
  rest: Range
}

export interface Scurrier extends Vec {
  a: number
  speed: number
  /** Seconds left in the current run or rest. */
  t: number
  running: boolean
  /** Drives leg and tail animation. */
  phase: number
}

const aimInside = (s: Stage, p: Vec) => Math.atan2(rand(0.2, 0.8) * s.h - p.y, rand(0.2, 0.8) * s.w - p.x)

/** A new scurrier just past a random screen edge, heading in. */
export function enter(s: Stage, gait: Gait): Scurrier {
  const side = Math.floor(rand(0, 4))
  const margin = 12 * s.u
  const p = {
    x: side === 0 ? -margin : side === 1 ? s.w + margin : rand(0, s.w),
    y: side === 2 ? -margin : side === 3 ? s.h + margin : rand(0, s.h),
  }
  return { ...p, a: aimInside(s, p), speed: rand(...gait.speed), t: rand(...gait.run), running: true, phase: rand(0, TAU) }
}

export function scurry(s: Stage, m: Scurrier, gait: Gait, dt: number) {
  m.t -= dt
  m.phase += dt * (m.running ? 22 : 4)
  if (m.running) {
    m.a += Math.sin(m.phase * 0.21) * 1.2 * dt
    m.x += Math.cos(m.a) * m.speed * s.u * dt
    m.y += Math.sin(m.a) * m.speed * s.u * dt
  }
  if (m.t > 0) return
  m.running = !m.running
  if (!m.running) {
    m.t = rand(...gait.rest)
    return
  }
  // Mostly head back into view, but sometimes wander anywhere, including off screen.
  m.a = Math.random() < 0.25 ? rand(0, TAU) : aimInside(s, m)
  m.speed = rand(...gait.speed)
  m.t = rand(...gait.run)
}

/** Run straight away from (x, y). */
export function bolt(m: Scurrier, x: number, y: number, speed: number, seconds: number) {
  m.a = awayFrom(m, x, y)
  m.running = true
  m.speed = speed
  m.t = seconds
}
