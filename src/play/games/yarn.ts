import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { TAU, awayFrom, backdrop, disc, near, rand } from '../util'

const RADIUS = 7

export function yarn(s: Stage): Game {
  const { ctx } = s
  // Velocity is in stage units per second.
  const ball = { x: s.w / 2, y: s.h / 2, vx: 0, vy: 0, roll: 0 }
  const thread: Vec[] = []
  let idle = 9

  function kick(angle: number, speed: number) {
    ball.vx = Math.cos(angle) * speed
    ball.vy = Math.sin(angle) * speed
  }

  return {
    update(dt) {
      const r = RADIUS * s.u
      ball.x += ball.vx * s.u * dt
      ball.y += ball.vy * s.u * dt
      if (ball.x < r || ball.x > s.w - r) {
        ball.vx = Math.abs(ball.vx) * (ball.x < r ? 1 : -1)
        ball.x = Math.min(Math.max(ball.x, r), s.w - r)
      }
      if (ball.y < r || ball.y > s.h - r) {
        ball.vy = Math.abs(ball.vy) * (ball.y < r ? 1 : -1)
        ball.y = Math.min(Math.max(ball.y, r), s.h - r)
      }
      const drag = Math.exp(-0.6 * dt)
      ball.vx *= drag
      ball.vy *= drag
      const speed = Math.hypot(ball.vx, ball.vy)
      ball.roll += (speed / RADIUS) * dt * Math.sign(ball.vx || 1)

      // Never sit still for long: a ball that stops moving stops being interesting.
      idle = speed < 8 ? idle + dt : 0
      if (idle > 1.2) kick(rand(0, TAU), rand(60, 90))

      const last = thread.at(-1)
      if (!last || !near(last, ball.x, ball.y, 1.5 * s.u)) {
        thread.push({ x: ball.x, y: ball.y })
        if (thread.length > 260) thread.shift()
      }
    },
    draw() {
      backdrop(s, '#fff6e6', '#fde6c8')
      ctx.strokeStyle = '#7d95ff'
      ctx.lineWidth = 0.8 * s.u
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (const p of thread) ctx.lineTo(p.x, p.y)
      ctx.stroke()

      const r = RADIUS * s.u
      ctx.save()
      ctx.translate(ball.x, ball.y)
      ctx.fillStyle = '#5b7cfa'
      disc(ctx, 0, 0, r)
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, TAU)
      ctx.clip()
      ctx.rotate(ball.roll)
      ctx.strokeStyle = '#a9b9ff'
      ctx.lineWidth = 0.6 * s.u
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath()
        ctx.ellipse(0, i * 0.3 * r, r * 1.1, r * 0.45, i * 0.5, 0, TAU)
        ctx.stroke()
      }
      ctx.restore()
    },
    poke(x, y) {
      if (!near(ball, x, y, 13 * s.u)) return
      kick(awayFrom(ball, x, y), 130)
      sound.boing()
    },
    targets: () => [ball],
  }
}
