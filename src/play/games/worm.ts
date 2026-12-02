import { createSparks } from '../effects'
import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { TAU, type Wanderer, backdrop, clamp, disc, near, rand, spot, wander } from '../util'

const CRUISE = 30

interface Bead extends Vec {
  /** Running count, so stripes stay put on the body as it moves. */
  n: number
}

export function worm(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  const head: Wanderer = { ...spot(s), a: rand(0, TAU), speed: CRUISE, phase: rand(0, 9) }
  const body: Bead[] = []
  let count = 0

  return {
    update(dt) {
      wander(s, head, dt, 1.6, 16 * s.u)
      head.speed += (CRUISE - head.speed) * Math.min(1, dt * 1.5)
      // A startled worm is fast enough to overshoot the edge, so it slides along it instead.
      head.x = clamp(head.x, 0, s.w)
      head.y = clamp(head.y, 0, s.h)
      const last = body.at(-1)
      if (!last || !near(last, head.x, head.y, 1.6 * s.u)) {
        body.push({ x: head.x, y: head.y, n: count++ })
        if (body.length > 46) body.shift()
      }
      sparks.update(dt)
    },
    draw() {
      const u = s.u
      backdrop(s, '#17324d', '#0f2238')
      body.forEach((b, i) => {
        ctx.fillStyle = b.n % 6 < 3 ? '#ffd23f' : '#ff9f1c'
        disc(ctx, b.x, b.y, (1.4 + (2.2 * i) / body.length) * u)
      })
      ctx.save()
      ctx.translate(head.x, head.y)
      ctx.rotate(head.a)
      ctx.fillStyle = '#ffd23f'
      disc(ctx, 0, 0, 4 * u)
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#ffffff'
        disc(ctx, 1.6 * u, side * 1.8 * u, 1.3 * u)
        ctx.fillStyle = '#17324d'
        disc(ctx, 2.1 * u, side * 1.8 * u, 0.65 * u)
      }
      ctx.restore()
      sparks.draw()
    },
    poke(x, y) {
      if (!near(head, x, y, 9 * s.u) && !body.some((b) => near(b, x, y, 8 * s.u))) return
      head.a += Math.PI + rand(-0.8, 0.8)
      head.speed = 95
      sound.boing()
      sparks.burst(x, y, ['#ffd23f', '#ff9f1c', '#ffffff'], 8)
    },
    targets: () => [head],
  }
}
