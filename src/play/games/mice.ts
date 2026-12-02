import { createSparks } from '../effects'
import type { Game, Stage } from '../game'
import { type Gait, type Scurrier, bolt, enter, scurry } from '../scurry'
import { sound } from '../sound'
import { backdrop, disc, near, outside, oval } from '../util'

const gait: Gait = { speed: [45, 80], run: [0.5, 1.4], rest: [0.5, 1.8] }

export function mice(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  const all = Array.from({ length: 3 }, () => enter(s, gait))

  function drawMouse(m: Scurrier) {
    const u = s.u
    ctx.save()
    ctx.translate(m.x, m.y)
    ctx.rotate(m.a)
    ctx.strokeStyle = '#e9a3a3'
    ctx.lineWidth = 0.7 * u
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-4 * u, 0)
    ctx.quadraticCurveTo(-8 * u, Math.sin(m.phase) * 3 * u, -11 * u, Math.sin(m.phase + 1) * 2 * u)
    ctx.stroke()
    ctx.fillStyle = '#6b6f7b'
    oval(ctx, 0, 0, 5 * u, 3.2 * u)
    oval(ctx, 4.5 * u, 0, 3 * u, 2.4 * u)
    ctx.fillStyle = '#f2b6b6'
    disc(ctx, 3.6 * u, -2.4 * u, 1.5 * u)
    disc(ctx, 3.6 * u, 2.4 * u, 1.5 * u)
    ctx.fillStyle = '#1c1c22'
    disc(ctx, 6 * u, -1 * u, 0.45 * u)
    disc(ctx, 6 * u, 1 * u, 0.45 * u)
    ctx.fillStyle = '#f08a8a'
    disc(ctx, 7.4 * u, 0, 0.6 * u)
    ctx.restore()
  }

  return {
    update(dt) {
      all.forEach((m, i) => {
        scurry(s, m, gait, dt)
        if (outside(s, m, 20 * s.u)) all[i] = enter(s, gait)
      })
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#fdf3e1', '#f3dfc0')
      all.forEach(drawMouse)
      sparks.draw()
    },
    poke(x, y) {
      for (const m of all) {
        if (!near(m, x, y, 11 * s.u)) continue
        bolt(m, x, y, 140, 0.6)
        sound.squeak()
        sparks.burst(m.x, m.y, ['#ffffff', '#f5b700', '#f2b6b6'])
      }
    },
    targets: () => all,
  }
}
