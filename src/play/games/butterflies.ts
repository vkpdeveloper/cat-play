import { createSparks } from '../effects'
import type { Game, Stage } from '../game'
import { sound } from '../sound'
import { TAU, type Wanderer, awayFrom, backdrop, near, oval, pick, rand, spot, wander } from '../util'

const CRUISE = 16

interface Butterfly extends Wanderer {
  color: string
}

export function butterflies(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  const all = Array.from({ length: 4 }, (): Butterfly => ({
    ...spot(s),
    a: rand(0, TAU),
    speed: CRUISE,
    phase: rand(0, 9),
    color: pick(['#7c5cff', '#ffb703', '#2f9bff', '#ff7a59']),
  }))

  function drawButterfly(b: Butterfly) {
    const u = s.u
    ctx.save()
    ctx.translate(b.x, b.y + Math.sin(b.phase * 5) * 1.2 * u)
    ctx.rotate(b.a + Math.PI / 2)
    ctx.save()
    ctx.scale(0.15 + 0.85 * Math.abs(Math.sin(b.phase * 14)), 1)
    ctx.fillStyle = b.color
    for (const side of [-1, 1]) {
      oval(ctx, side * 3 * u, -1.5 * u, 3 * u, 3.4 * u, side * 0.3)
      oval(ctx, side * 2.3 * u, 2.6 * u, 2.2 * u, 2.4 * u)
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
    for (const side of [-1, 1]) oval(ctx, side * 3.2 * u, -1.8 * u, 1.2 * u, 1.5 * u)
    ctx.restore()
    ctx.fillStyle = '#3a2a3f'
    oval(ctx, 0, 0, 0.7 * u, 3.2 * u)
    ctx.restore()
  }

  return {
    update(dt) {
      for (const b of all) {
        wander(s, b, dt, 1.4, 14 * s.u)
        b.speed += (CRUISE - b.speed) * Math.min(1, dt * 1.5)
      }
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#bfe6ff', '#effadf')
      ctx.fillStyle = '#c4e6a6'
      oval(ctx, s.w * 0.25, s.h * 1.05, s.w * 0.6, s.h * 0.25)
      ctx.fillStyle = '#aedb8e'
      oval(ctx, s.w * 0.8, s.h * 1.08, s.w * 0.6, s.h * 0.22)
      all.forEach(drawButterfly)
      sparks.draw()
    },
    poke(x, y) {
      for (const b of all) {
        if (!near(b, x, y, 12 * s.u)) continue
        b.a = awayFrom(b, x, y)
        b.speed = 70
        sound.flutter()
        sparks.burst(b.x, b.y, [b.color, '#ffffff'], 8)
      }
    },
    targets: () => all,
  }
}
