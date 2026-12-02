export interface Vec {
  x: number
  y: number
}

export interface Stage {
  readonly ctx: CanvasRenderingContext2D
  /** Size in CSS pixels. */
  w: number
  h: number
  /** 1% of the shorter side. Games size everything in this unit so they scale to any screen. */
  u: number
}

export interface Game {
  update(dt: number): void
  draw(): void
  /** A paw (or a key press) landed here. */
  poke(x: number, y: number): void
  /** Where the prey is right now, so key presses can land on something. */
  targets(): Vec[]
}

export function createStage(canvas: HTMLCanvasElement): Stage {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d canvas is not available')
  const stage = { ctx, w: 0, h: 0, u: 0 }
  resizeStage(canvas, stage)
  return stage
}

export function resizeStage(canvas: HTMLCanvasElement, stage: Stage) {
  const dpr = Math.min(window.devicePixelRatio, 2)
  const { width, height } = canvas.getBoundingClientRect()
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  stage.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  stage.w = width
  stage.h = height
  stage.u = Math.min(width, height) / 100
}

/** Runs a game every frame. Returns a function that stops it. */
export function runLoop(game: Game) {
  let last = performance.now()
  let id = requestAnimationFrame(frame)
  function frame(now: number) {
    // Capped so a tab that was in the background does not jump ahead on return.
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    game.update(dt)
    game.draw()
    id = requestAnimationFrame(frame)
  }
  return () => cancelAnimationFrame(id)
}
