import { createSparks } from '../effects'
import type { Game, Stage } from '../game'
import { sound } from '../sound'
import { TAU, type Wanderer, backdrop, disc, near, rand, spot, wander } from '../util'

interface Firefly extends Wanderer {
  /** Seconds until it lights up again after being caught. */
  dark: number
}

export function fireflies(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  const all = Array.from({ length: 9 }, (): Firefly => ({ ...spot(s), a: rand(0, TAU), speed: 7, phase: rand(0, 9), dark: 0 }))
  const stars = Array.from({ length: 40 }, () => ({ fx: Math.random(), fy: Math.random(), r: rand(0.15, 0.4) }))
  const lit = () => all.filter((f) => f.dark <= 0)

  return {
    update(dt) {
      for (const f of all) {
        wander(s, f, dt, 1.2, 10 * s.u)
        f.dark -= dt
      }
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#0a1128', '#1c2d52')
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      for (const star of stars) disc(ctx, star.fx * s.w, star.fy * s.h, star.r * s.u)
      ctx.fillStyle = '#e8ff7a'
      for (const f of lit()) {
        const glow = 0.55 + 0.45 * Math.sin(f.phase * 2.2)
        ctx.globalAlpha = 0.08 * glow
        disc(ctx, f.x, f.y, 7 * s.u)
        ctx.globalAlpha = 0.2 * glow
        disc(ctx, f.x, f.y, 3.8 * s.u)
        ctx.globalAlpha = 0.4 + 0.6 * glow
        disc(ctx, f.x, f.y, 1.2 * s.u)
      }
      ctx.globalAlpha = 1
      sparks.draw()
    },
    poke(x, y) {
      for (const f of lit()) {
        if (!near(f, x, y, 11 * s.u)) continue
        sound.twinkle()
        sparks.burst(f.x, f.y, ['#e8ff7a', '#ffffff'])
        f.dark = rand(0.6, 1.5)
        Object.assign(f, spot(s))
      }
    },
    targets: lit,
  }
}
