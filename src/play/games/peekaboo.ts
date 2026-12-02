import { createSparks } from '../effects'
import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { backdrop, disc, near, oval, rand } from '../util'

interface Hole {
  /** Position as a fraction of the screen. */
  fx: number
  fy: number
  showing: boolean
  /** Seconds until it switches between showing and hiding. */
  timer: number
  /** 0 is fully hidden, 1 is fully popped up. */
  up: number
}

export function peekaboo(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  const holes: Hole[] = []
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      holes.push({ fx: (col + 0.5) / 3, fy: 0.42 + row * 0.4, showing: false, timer: rand(0, 2.5), up: 0 })
    }
  }

  const center = (h: Hole): Vec => ({ x: h.fx * s.w, y: h.fy * s.h })
  const face = (h: Hole): Vec => ({ x: h.fx * s.w, y: h.fy * s.h + (9 - h.up * 15) * s.u })
  const peeking = () => holes.filter((h) => h.showing && h.up > 0.4)

  function drawHole(h: Hole) {
    const u = s.u
    const c = center(h)
    ctx.fillStyle = '#3b2a1e'
    oval(ctx, c.x, c.y, 11 * u, 4 * u)
    if (h.up < 0.02) return

    const f = face(h)
    ctx.save()
    // Hide everything below the middle of the hole so the mouse rises out of it.
    ctx.beginPath()
    ctx.rect(c.x - 14 * u, c.y - 34 * u, 28 * u, 34 * u)
    ctx.clip()
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#8a8f9c'
      disc(ctx, f.x + side * 5.6 * u, f.y - 5.4 * u, 3.6 * u)
      ctx.fillStyle = '#f2b6b6'
      disc(ctx, f.x + side * 5.6 * u, f.y - 5.4 * u, 2.2 * u)
    }
    ctx.fillStyle = '#8a8f9c'
    disc(ctx, f.x, f.y, 7 * u)
    ctx.fillStyle = '#1c1c22'
    disc(ctx, f.x - 2.6 * u, f.y - 1.2 * u, 0.9 * u)
    disc(ctx, f.x + 2.6 * u, f.y - 1.2 * u, 0.9 * u)
    ctx.fillStyle = '#f08a8a'
    disc(ctx, f.x, f.y + 1.4 * u, 1 * u)
    ctx.strokeStyle = '#4b4f5a'
    ctx.lineWidth = 0.3 * u
    for (const side of [-1, 1]) {
      for (const lift of [-0.6, 0.6]) {
        ctx.beginPath()
        ctx.moveTo(f.x + side * 1.8 * u, f.y + 1.6 * u)
        ctx.lineTo(f.x + side * 6.5 * u, f.y + (1.6 + lift * 2) * u)
        ctx.stroke()
      }
    }
    ctx.restore()
  }

  return {
    update(dt) {
      for (const h of holes) {
        h.timer -= dt
        if (h.timer <= 0) {
          h.showing = !h.showing
          h.timer = h.showing ? rand(1.2, 2.6) : rand(0.8, 4)
        }
        h.up += ((h.showing ? 1 : 0) - h.up) * Math.min(1, dt * 10)
      }
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#d3efae', '#a3d97c')
      holes.forEach(drawHole)
      sparks.draw()
    },
    poke(x, y) {
      for (const h of peeking()) {
        const f = face(h)
        if (!near(f, x, y, 11 * s.u)) continue
        h.showing = false
        h.timer = rand(1, 3)
        sound.squeak()
        sparks.burst(f.x, f.y, ['#ffffff', '#f5b700', '#f2b6b6'])
      }
    },
    targets: () => peeking().map(face),
  }
}
