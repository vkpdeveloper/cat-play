import type { Game, Stage } from '../game'
import { birds } from './birds'
import { bubbles } from './bubbles'
import { bugs } from './bugs'
import { butterflies } from './butterflies'
import { feather } from './feather'
import { fireflies } from './fireflies'
import { laser } from './laser'
import { mice } from './mice'
import { peekaboo } from './peekaboo'
import { pond } from './pond'
import { worm } from './worm'
import { yarn } from './yarn'

export interface GameEntry {
  /** Used in the page address, so a game can be bookmarked. */
  id: string
  name: string
  create: (s: Stage) => Game
}

export const games: GameEntry[] = [
  { id: 'mice', name: 'Mice', create: mice },
  { id: 'pond', name: 'Fish Pond', create: pond },
  { id: 'laser', name: 'Laser Dot', create: laser },
  { id: 'feather', name: 'Feather', create: feather },
  { id: 'butterflies', name: 'Butterflies', create: butterflies },
  { id: 'yarn', name: 'Yarn Ball', create: yarn },
  { id: 'bugs', name: 'Bugs', create: bugs },
  { id: 'birds', name: 'Birds', create: birds },
  { id: 'bubbles', name: 'Bubbles', create: bubbles },
  { id: 'fireflies', name: 'Fireflies', create: fireflies },
  { id: 'worm', name: 'Wiggly Worm', create: worm },
  { id: 'peekaboo', name: 'Peekaboo', create: peekaboo },
]
