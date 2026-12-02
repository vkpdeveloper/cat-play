import type { Game, Stage, Vec } from '../game'
import { sound } from '../sound'
import { backdrop, disc, near, rand, spot } from '../util'

export function laser(s: Stage): Game {
  const { ctx } = s
  const dot = spot(s)
  let goal = spot(s)
  let hold = 1
  const trail: Vec[] = []

  return {
    update(dt) {
      hold -= dt
      if (hold <= 0) {
        // Half the time it only twitches nearby, which teases a cat that is about to pounce.
        const tease = Math.random() < 0.5
        goal = tease ? { x: dot.x + rand(-9, 9) * s.u, y: dot.y + rand(-9, 9) * s.u } : spot(s)
        hold = tease ? rand(0.2, 0.7) : rand(0.6, 1.8)
      }
      const ease = Math.min(1, dt * 9)
      dot.x += (goal.x - dot.x) * ease
      dot.y += (goal.y - dot.y) * ease
      trail.push({ ...dot })
      if (trail.length > 10) trail.shift()
    },
    draw() {
      backdrop(s, '#0d0b14')
      ctx.fillStyle = '#ff2d55'
      trail.forEach((p, i) => {
        ctx.globalAlpha = (i / trail.length) * 0.25
        disc(ctx, p.x, p.y, 1.6 * s.u)
      })
      ctx.globalAlpha = 0.12
      disc(ctx, dot.x, dot.y, 6 * s.u)
      ctx.globalAlpha = 0.3
      disc(ctx, dot.x, dot.y, 3.4 * s.u)
      ctx.globalAlpha = 1
      disc(ctx, dot.x, dot.y, 1.8 * s.u)
      ctx.fillStyle = '#ffffff'
      disc(ctx, dot.x, dot.y, 0.8 * s.u)
    },
    poke(x, y) {
      if (!near(dot, x, y, 10 * s.u)) return
      goal = spot(s)
      hold = 0.5
      sound.tick()
    },
    targets: () => [dot],
  }
}
