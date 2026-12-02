import { createSparks } from '../effects'
import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { TAU, backdrop, near, rand } from '../util'

interface Bubble extends Vec {
  /** Radius and rise speed, in stage units. */
  r: number
  rise: number
  phase: number
}

export function bubbles(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)

  function spawn(y: number): Bubble {
    const r = rand(5, 11)
    return { x: rand(0.05, 0.95) * s.w, y, r, rise: rand(8, 18), phase: rand(0, TAU) }
  }
  const fromBelow = () => spawn(s.h + 14 * s.u)
  const all = Array.from({ length: 9 }, () => spawn(rand(0, s.h)))

  return {
    update(dt) {
      all.forEach((b, i) => {
        b.phase += dt * 1.5
        b.y -= b.rise * s.u * dt
        b.x += Math.sin(b.phase) * 5 * s.u * dt
        if (b.y < -b.r * s.u) all[i] = fromBelow()
      })
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#0c3f78', '#1d82cc')
      ctx.lineWidth = 0.45 * s.u
      ctx.lineCap = 'round'
      for (const b of all) {
        const r = b.r * s.u
        ctx.fillStyle = 'rgba(255, 255, 255, 0.13)'
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
        ctx.beginPath()
        ctx.arc(b.x, b.y, r, 0, TAU)
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(b.x, b.y, r * 0.68, Math.PI * 1.1, Math.PI * 1.45)
        ctx.stroke()
      }
      sparks.draw()
    },
    poke(x, y) {
      all.forEach((b, i) => {
        if (!near(b, x, y, (b.r + 3) * s.u)) return
        sound.pop()
        sparks.burst(b.x, b.y, ['#ffffff', '#bfe6ff'], 10)
        all[i] = fromBelow()
      })
    },
    targets: () => all,
  }
}
