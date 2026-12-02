# Cat Play

12 playful screen games for cats. Open the site, pick a game, and let your cat pounce.

Mice, Fish Pond, Laser Dot, Feather, Butterflies, Yarn Ball, Bugs, Birds, Bubbles, Fireflies, Wiggly Worm, Peekaboo.

## Run it

```sh
bun install
bun dev
```

Then open http://localhost:3000.

## How it plays

- Every game runs on its own, so a cat can simply watch and swat.
- Touch screens, trackpad swipes and key presses all count as a catch, so a cat walking on the keyboard still wins.
- Games open in full screen and keep the screen awake.
- To go back, press Esc or hold the button in the top right corner. It needs a long press, so a stray paw cannot end the game.
- Each game has its own address (for example `/#mice`), so a favorite can be bookmarked.

Claws can scratch a laptop screen. A screen protector, or trimmed claws, is a good idea.

## Code

Built with Next.js and Tailwind. The games are plain canvas code in `src/play`, with one file per game in `src/play/games`. To add a game, write a file there and list it in `src/play/games/index.ts`.
