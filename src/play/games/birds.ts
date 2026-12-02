import { createSparks } from '../effects'
import type { Game, Stage } from '../game'
import { sound } from '../sound'
import { backdrop, disc, near, outside, oval, pick, rand } from '../util'

interface Bird {
  x: number
  y: number
  /** Height it bobs around while flying level. */
  level: number
  dir: 1 | -1
  speed: number
  phase: number
  color: string
  fleeing: boolean
}

export function birds(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  let time = 0
  const clouds = Array.from({ length: 4 }, () => ({ fx: Math.random(), fy: rand(0.08, 0.6), size: rand(5, 9) }))

  function spawn(onScreen = false): Bird {
    const dir = pick([1, -1] as const)
    const level = rand(0.15, 0.8) * s.h
    return {
      x: onScreen ? rand(0, s.w) : dir === 1 ? -10 * s.u : s.w + 10 * s.u,
      y: level,
      level,
      dir,
      speed: rand(22, 40),
      phase: rand(0, 9),
      color: pick(['#3b82f6', '#f5b700', '#ef6f6c']),
      fleeing: false,
    }
  }
  const all = Array.from({ length: 4 }, () => spawn(true))

  function drawBird(b: Bird) {
    const u = s.u
    ctx.save()
    ctx.translate(b.x, b.y)
    ctx.scale(b.dir, 1)
    ctx.fillStyle = b.color
    ctx.beginPath()
    ctx.moveTo(-3 * u, 0)
    ctx.lineTo(-8 * u, -2 * u)
    ctx.lineTo(-8 * u, 2 * u)
    ctx.fill()
    disc(ctx, 0, 0, 4 * u)
    ctx.fillStyle = '#fff4dc'
    oval(ctx, 0.6 * u, 1.6 * u, 2.6 * u, 1.9 * u)
    ctx.fillStyle = '#ff9f1c'
    ctx.beginPath()
    ctx.moveTo(3.6 * u, -1 * u)
    ctx.lineTo(6.4 * u, 0)
    ctx.lineTo(3.6 * u, 1 * u)
    ctx.fill()
    ctx.fillStyle = '#1c1c22'
    disc(ctx, 2 * u, -1.3 * u, 0.6 * u)
    ctx.translate(-0.5 * u, -0.5 * u)
    ctx.rotate(Math.sin(b.phase * 16) * 0.9)
    ctx.fillStyle = b.color
    ctx.globalAlpha = 0.85
    oval(ctx, -1 * u, -2.6 * u, 2 * u, 3.6 * u, -0.3)
    ctx.restore()
  }

  return {
    update(dt) {
      time += dt
      all.forEach((b, i) => {
        b.phase += dt
        b.x += b.dir * b.speed * s.u * dt
        if (b.fleeing) b.level -= 90 * s.u * dt
        b.y = b.level + Math.sin(b.phase * 2) * 4 * s.u
        if (outside(s, b, 15 * s.u)) all[i] = spawn()
      })
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#8fd3ff', '#fff3d0')
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
      const span = s.w + 60 * s.u
      for (const c of clouds) {
        const x = ((c.fx * span + time * 2 * s.u) % span) - 30 * s.u
        const y = c.fy * s.h
        const r = c.size * s.u
        disc(ctx, x, y, r)
        disc(ctx, x + r, y + r * 0.2, r * 0.8)
        disc(ctx, x - r, y + r * 0.25, r * 0.7)
      }
      all.forEach(drawBird)
      sparks.draw()
    },
    poke(x, y) {
      for (const b of all) {
        if (b.fleeing || !near(b, x, y, 12 * s.u)) continue
        b.fleeing = true
        b.speed = 60
        sound.chirp()
        sparks.burst(b.x, b.y, [b.color, '#ffffff'], 8)
      }
    },
    targets: () => all,
  }
}
