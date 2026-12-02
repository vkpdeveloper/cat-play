import { createSparks } from '../effects'
import type { Game, Stage } from '../game'
import { type Gait, type Scurrier, enter, scurry } from '../scurry'
import { sound } from '../sound'
import { backdrop, disc, near, outside, pick } from '../util'

const gait: Gait = { speed: [18, 40], run: [0.8, 2.5], rest: [0.3, 1.2] }
const shells = ['#e5484d', '#3b82f6', '#f5b700']

type Bug = Scurrier & { color: string }

export function bugs(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  const spawn = (): Bug => ({ ...enter(s, gait), color: pick(shells) })
  const all = Array.from({ length: 5 }, spawn)

  function drawBug(b: Bug) {
    const u = s.u
    ctx.save()
    ctx.translate(b.x, b.y)
    ctx.rotate(b.a)
    ctx.strokeStyle = '#2a2a2a'
    ctx.lineWidth = 0.5 * u
    ctx.lineCap = 'round'
    for (const leg of [-1, 0, 1]) {
      const swing = Math.sin(b.phase + leg * 2) * 0.8 * u
      ctx.beginPath()
      ctx.moveTo(leg * 1.6 * u + swing, -4.4 * u)
      ctx.lineTo(leg * 1.6 * u - swing, 4.4 * u)
      ctx.stroke()
    }
    ctx.fillStyle = '#2a2a2a'
    disc(ctx, 2.8 * u, 0, 1.7 * u)
    ctx.fillStyle = b.color
    disc(ctx, 0, 0, 3.2 * u)
    ctx.beginPath()
    ctx.moveTo(-3.2 * u, 0)
    ctx.lineTo(3.2 * u, 0)
    ctx.stroke()
    ctx.fillStyle = '#2a2a2a'
    for (const [x, y] of [[-1.2, -1.5], [1, -1.6], [-1.2, 1.5], [1, 1.6]] as const) {
      disc(ctx, x * u, y * u, 0.6 * u)
    }
    ctx.restore()
  }

  return {
    update(dt) {
      all.forEach((b, i) => {
        scurry(s, b, gait, dt)
        if (outside(s, b, 20 * s.u)) all[i] = spawn()
      })
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#f1f9e2', '#d3ebb4')
      all.forEach(drawBug)
      sparks.draw()
    },
    poke(x, y) {
      all.forEach((b, i) => {
        if (!near(b, x, y, 8 * s.u)) return
        sound.pop()
        sparks.burst(b.x, b.y, [b.color, '#2a2a2a'])
        all[i] = spawn()
      })
    },
    targets: () => all,
  }
}
