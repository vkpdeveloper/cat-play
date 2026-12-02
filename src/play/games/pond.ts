import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { TAU, type Wanderer, awayFrom, backdrop, disc, near, oval, pick, rand, spot, wander } from '../util'

const CRUISE = 14

interface Fish extends Wanderer {
  size: number
  color: string
}

interface Ripple extends Vec {
  age: number
}

export function pond(s: Stage): Game {
  const { ctx } = s
  const fish = Array.from({ length: 5 }, (): Fish => ({
    ...spot(s),
    a: rand(0, TAU),
    speed: CRUISE,
    phase: rand(0, 9),
    size: rand(0.8, 1.3),
    color: pick(['#ff8a3d', '#fff4e6', '#ffc531']),
  }))
  // Lily pads are stored as screen fractions so they survive a resize.
  const pads = Array.from({ length: 5 }, () => ({ fx: rand(0.05, 0.95), fy: rand(0.05, 0.95), r: rand(5, 9), a: rand(0, TAU) }))
  let ripples: Ripple[] = []

  function drawFish(f: Fish) {
    const u = s.u * f.size
    const wag = Math.sin(f.phase * (4 + f.speed / 6))
    ctx.save()
    ctx.translate(f.x, f.y)
    ctx.rotate(f.a)
    ctx.fillStyle = f.color
    ctx.beginPath()
    ctx.moveTo(-3.5 * u, 0)
    ctx.lineTo(-7.5 * u, (-2.6 + wag * 1.6) * u)
    ctx.lineTo(-7.5 * u, (2.6 + wag * 1.6) * u)
    ctx.fill()
    oval(ctx, 0.5 * u, -1.9 * u, 1.6 * u, 0.9 * u, -0.5)
    oval(ctx, 0.5 * u, 1.9 * u, 1.6 * u, 0.9 * u, 0.5)
    oval(ctx, 0, 0, 4.6 * u, 2 * u)
    ctx.fillStyle = '#1c2b33'
    disc(ctx, 3 * u, -0.9 * u, 0.35 * u)
    disc(ctx, 3 * u, 0.9 * u, 0.35 * u)
    ctx.restore()
  }

  return {
    update(dt) {
      for (const f of fish) {
        wander(s, f, dt, 0.8, 14 * s.u)
        f.speed += (CRUISE - f.speed) * Math.min(1, dt * 1.5)
      }
      for (const r of ripples) r.age += dt
      ripples = ripples.filter((r) => r.age < 1.2)
    },
    draw() {
      backdrop(s, '#2aa7a1', '#15616d')
      fish.forEach(drawFish)
      for (const p of pads) {
        ctx.fillStyle = '#6fcf73'
        ctx.beginPath()
        ctx.moveTo(p.fx * s.w, p.fy * s.h)
        ctx.arc(p.fx * s.w, p.fy * s.h, p.r * s.u, p.a + 0.35, p.a + TAU - 0.35)
        ctx.fill()
      }
      ctx.lineWidth = 0.5 * s.u
      for (const r of ripples) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * (1 - r.age / 1.2)})`
        ctx.beginPath()
        ctx.arc(r.x, r.y, (2 + r.age * 16) * s.u, 0, TAU)
        ctx.stroke()
      }
    },
    poke(x, y) {
      ripples.push({ x, y, age: 0 })
      const startled = fish.filter((f) => near(f, x, y, 18 * s.u))
      for (const f of startled) {
        f.a = awayFrom(f, x, y)
        f.speed = 85
      }
      if (startled.length > 0) sound.plop()
    },
    targets: () => fish,
  }
}
