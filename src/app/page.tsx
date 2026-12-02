import { CatPlay } from '@/components/cat-play'
import { Mascot } from '@/components/mascot'

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8 sm:pt-14">
      <header className="flex flex-col items-center text-center">
        <Mascot />
        <h1 className="mt-2 text-6xl font-extrabold tracking-tight sm:text-7xl">Cat Play</h1>
        <p className="mt-1 text-lg text-cocoa/70 sm:text-xl">Pick a game and let your cat pounce.</p>
      </header>
      <CatPlay />
    </main>
  )
}
