import type { Stage } from './game'
import { TAU, disc, pick, rand } from './util'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

/** Little confetti burst that marks a catch. */
export function createSparks(s: Stage) {
  let sparks: Spark[] = []
  return {
    burst(x: number, y: number, colors: readonly string[], count = 12) {
      for (let i = 0; i < count; i++) {
        const a = rand(0, TAU)
        const v = rand(15, 60) * s.u
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: pick(colors) })
      }
    },
    update(dt: number) {
      const drag = Math.exp(-3 * dt)
      for (const p of sparks) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vx *= drag
        p.vy *= drag
        p.life -= dt * 2.2
      }
      sparks = sparks.filter((p) => p.life > 0)
    },
    draw() {
      for (const p of sparks) {
        s.ctx.globalAlpha = p.life
        s.ctx.fillStyle = p.color
        disc(s.ctx, p.x, p.y, p.life * 1.4 * s.u)
      }
      s.ctx.globalAlpha = 1
    },
  }
}
