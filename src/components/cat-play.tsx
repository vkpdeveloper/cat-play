'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createStage, resizeStage, runLoop, type Game } from '@/play/game'
import { games, type GameEntry } from '@/play/games'
import { setSound, soundOn, unlockSound } from '@/play/sound'
import { outside, pick, rand } from '@/play/util'

// The game being played lives in the page address (#mice), so a favorite can be bookmarked.
function onHashChange(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

function leave() {
  window.location.hash = ''
}

export function CatPlay() {
  const id = useSyncExternalStore(onHashChange, () => window.location.hash.slice(1), () => '')
  const playing = games.find((g) => g.id === id)

  useEffect(() => {
    if (!playing && document.fullscreenElement) void document.exitFullscreen()
  }, [playing])

  return (
    <>
      <div className="mt-5 flex justify-center">
        <SoundToggle />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {games.map((entry) => (
          <GameCard key={entry.id} entry={entry} />
        ))}
      </div>
      {playing && <PlayScreen key={playing.id} entry={playing} />}
    </>
  )
}

function SoundToggle() {
  const [on, setOn] = useState(true)
  // The saved choice is only known in the browser, so it is read after the first render.
  useEffect(() => setOn(soundOn()), [])

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        setSound(!on)
        setOn(!on)
      }}
      className="rounded-full border-2 border-biscuit bg-white px-5 py-1 text-lg font-semibold shadow-[0_4px_0_#ecd3ae] active:translate-y-0.5 active:shadow-[0_2px_0_#ecd3ae]"
    >
      {on ? 'Sound on' : 'Sound off'}
    </button>
  )
}

function GameCard({ entry }: { entry: GameEntry }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const preview = useRef<Game>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas)
    const game = entry.create(stage)
    // Play a few seconds off screen so the still picture shows the game in full swing.
    for (let i = 0; i < 240; i++) game.update(1 / 60)
    preview.current = game
    // Fires once right away, which paints the first picture.
    const observer = new ResizeObserver(() => {
      resizeStage(canvas, stage)
      game.draw()
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [entry])

  useEffect(() => {
    if (hovered && preview.current) return runLoop(preview.current)
  }, [hovered])

  return (
    <button
      type="button"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => {
        unlockSound()
        // Phones without full screen support still play in the page.
        document.documentElement.requestFullscreen?.()?.catch(() => {})
        window.location.hash = entry.id
      }}
      className="rounded-[28px] border-2 border-biscuit bg-white p-2 text-left shadow-[0_6px_0_#ecd3ae] transition-transform hover:-translate-y-1 active:translate-y-0.5 active:shadow-[0_2px_0_#ecd3ae] sm:p-2.5"
    >
      <canvas ref={canvasRef} className="block aspect-[16/10] w-full rounded-[20px]" />
      <span className="block px-2 pb-0.5 pt-2 text-lg font-bold sm:text-xl">{entry.name}</span>
    </button>
  )
}

const HOLD_TO_LEAVE_MS = 900

function PlayScreen({ entry }: { entry: GameEntry }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hold = useRef<number>(undefined)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas)
    const game = entry.create(stage)
    const stopLoop = runLoop(game)
    const off = new AbortController()
    const signal = off.signal

    canvas.addEventListener('pointerdown', (e) => game.poke(e.clientX, e.clientY), { signal })
    // A paw sliding on the trackpad counts too, but not on every pixel of movement.
    let lastMove = 0
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (e.timeStamp - lastMove < 250) return
        lastMove = e.timeStamp
        game.poke(e.clientX, e.clientY)
      },
      { signal },
    )
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return
        e.preventDefault()
        if (e.key === 'Escape') return leave()
        // A cat walking on the keyboard catches whatever is on screen.
        const visible = game.targets().filter((p) => !outside(stage, p, 0))
        const hit = visible.length > 0 ? pick(visible) : { x: rand(0, stage.w), y: rand(0, stage.h) }
        game.poke(hit.x, hit.y)
      },
      { signal },
    )
    window.addEventListener('resize', () => resizeStage(canvas, stage), { signal })
    document.addEventListener(
      'fullscreenchange',
      () => {
        if (!document.fullscreenElement) leave()
      },
      { signal },
    )

    // Keep the screen awake: the cat is playing, but nobody is touching the keyboard.
    let wake: WakeLockSentinel | undefined
    navigator.wakeLock
      ?.request('screen')
      .then((lock) => {
        if (signal.aborted) void lock.release()
        else wake = lock
      })
      .catch(() => {})

    document.body.style.overflow = 'hidden'
    return () => {
      stopLoop()
      off.abort()
      void wake?.release()
      document.body.style.overflow = ''
    }
  }, [entry])

  const cancelHold = () => window.clearTimeout(hold.current)

  return (
    <div className="fixed inset-0 z-50">
      <canvas ref={canvasRef} className="block size-full cursor-none touch-none" />
      {/* Needs a long press, so a stray paw cannot end the game. */}
      <button
        type="button"
        aria-label="Hold to go back"
        onPointerDown={() => {
          hold.current = window.setTimeout(leave, HOLD_TO_LEAVE_MS)
        }}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        className="group absolute right-3 top-3 grid size-11 place-items-center overflow-hidden rounded-full bg-black/25 text-white"
      >
        <span className="absolute inset-0 origin-center scale-0 rounded-full bg-white/60 transition-transform duration-0 group-active:scale-100 group-active:duration-[900ms] group-active:ease-linear" />
        <svg viewBox="0 0 24 24" className="relative size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M6 6 L18 18 M18 6 L6 18" />
        </svg>
      </button>
      <p className="pointer-events-none absolute inset-x-0 bottom-5 mx-auto w-fit animate-[hint_5s_forwards] rounded-full bg-black/40 px-4 py-1 text-center text-white">
        Hold the corner button or press Esc to go back
      </p>
    </div>
  )
}
