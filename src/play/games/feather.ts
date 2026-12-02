import { createSparks } from '../effects'
import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { backdrop, clamp, near, rand } from '../util'

const MAX_SWING = 1.1

export function feather(s: Stage): Game {
  const { ctx } = s
  const sparks = createSparks(s)
  let time = rand(0, 9)
  let angle = 0.6
  let spin = 0
  let twitch = 1

  // The string hangs from a point that drifts along the top edge.
  const pivot = (): Vec => ({ x: s.w / 2 + Math.sin(time * 0.4) * s.w * 0.15, y: -2 * s.u })
  function tip(): Vec {
    const p = pivot()
    // Short enough that a full swing stays on screen, even on a tall phone.
    const length = Math.min(s.h * 0.62, s.w * 0.38)
    return { x: p.x + Math.sin(angle) * length, y: p.y + Math.cos(angle) * length }
  }

  function plume(color: string, stripe: string, tilt: number) {
    const u = s.u
    ctx.save()
    ctx.rotate(tilt)
    // A leaf shape with a pointed tip reads as a feather; an oval does not.
    const vane = (width: number, start: number) => {
      ctx.beginPath()
      ctx.moveTo(0, start * u)
      ctx.quadraticCurveTo(width * u, 7 * u, 0, 17 * u)
      ctx.quadraticCurveTo(-width * u, 7 * u, 0, start * u)
      ctx.fill()
    }
    ctx.fillStyle = color
    vane(6.4, 1)
    ctx.fillStyle = stripe
    vane(3.4, 8)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 0.4 * u
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, 15.5 * u)
    ctx.stroke()
    ctx.restore()
  }

  return {
    update(dt) {
      time += dt
      twitch -= dt
      if (twitch <= 0) {
        spin += rand(-2.5, 2.5)
        twitch = rand(0.8, 2.6)
      }
      spin += (-6 * Math.sin(angle) - 0.5 * spin) * dt
      spin = clamp(spin, -5, 5)
      angle += spin * dt
      if (Math.abs(angle) > MAX_SWING) {
        angle = Math.sign(angle) * MAX_SWING
        spin *= -0.5
      }
      sparks.update(dt)
    },
    draw() {
      backdrop(s, '#f3ecff', '#d9ccff')
      const from = pivot()
      const to = tip()
      ctx.strokeStyle = '#8a7aa8'
      ctx.lineWidth = 0.4 * s.u
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
      ctx.save()
      ctx.translate(to.x, to.y)
      ctx.rotate(-angle + Math.sin(time * 9) * 0.08)
      plume('#2f9bff', '#1d6fd1', 0.45)
      plume('#ffd23f', '#ff9f1c', -0.45)
      plume('#ff9f1c', '#e85d04', 0)
      ctx.restore()
      sparks.draw()
    },
    poke(x, y) {
      const to = tip()
      // The plume hangs below the end of the string, so the catch area is centered a little lower.
      if (!near({ x: to.x, y: to.y + 7 * s.u }, x, y, 15 * s.u)) return
      spin += (to.x >= x ? 1 : -1) * 3.5
      sound.flutter()
      sparks.burst(x, y, ['#ffd23f', '#ff9f1c', '#2f9bff'], 8)
    },
    targets: () => {
      const to = tip()
      return [{ x: to.x, y: to.y + 7 * s.u }]
    },
  }
}
