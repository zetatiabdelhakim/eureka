---
name: luxury-game-design
description: The look, motion, sound and character of EUREKA. Use for any visual, animation or sound work on the game.
---

# Luxury game design

Calm like a fine watch, alive like a nervous little face. Luxury with a wink, for adults first. Never a children's game, a school exercise or an empty page.

## Colors
- Room `#0E1B18`, machine lacquer `#17322A`, ivory `#F2ECE0`, brass `#D9C08A`, unlit light `#24463B`, plus a few dark neutrals.
- Brass is rare: the play button, the lights, the mouth, the right answer, the rule.
- Teams: ivory, champagne, oxblood, copper, sapphire, smoke, plum, rose. All soft and muted: a team's color appears only in its round seal, never as a big surface.
- No neon, purple gradients, glassmorphism, emoji or confetti.

## Type
- Belleza for the names, pairs and rule. Ysabeau for everything quiet. El Messiri for all Arabic.
- Belleza draws the digits of every pair, also in Arabic: its 1 has a foot and can't be read as an I.
- Arabic: more line height, no letter-spacing, no fake bold, no fake italic, no cut dots.

## Logo
Use `icon.svg` and `wordmark.svg` exactly as they are. At opening, the question mark draws itself, then the exclamation mark appears inside it as a line of light: under 1.5 s, skippable.

## The machine
- One smooth lacquer body with a thin brass edge, one brass line for the mouth, two tiny ivory eyes, six small brass lights. No arms, legs, gears or antenna.
- The eyes open only at key moments. The lights are the points.
- It is a genius and it knows it. Everything is said with one line, two eyes and good timing: a small pause before a reaction is funnier than a big movement.
- It eats words, enjoys the confusion, panics during the proof, opens like a precious box when beaten, and swallows the avatar of a team that is wrong.
- Its lines are short, dry, never mean, and never a hint.

## Layout
- The machine is the hero and it is really large. Lots of empty space, thin lines, precise alignment.
- Phone and computer are two designs. On a computer the words cross the whole screen through the machine.
- Nothing overloads a screen. Decided by the owner, stronger than eureka-prompt.md:
  - Home: name, machine, team seals with names (touch one to change it), Play, Rules, Settings.
  - Settings: number of teams, number of machines, level, language, speed, sound, forget.
  - Rules: only the six rules and the keys. No choices there.
  - In the game, a team is its round seal with the score beside it. No key letters on teams, no 1-2-3 on the answers: keys are mentioned only in Rules.
- Emblems: nothing that looks like an ethnic, religious or masonic symbol. The star is a shooting star.
- Logical CSS properties only. The logo, drawings, numbers, keys and options 1-2-3 never turn.

## Motion and sound
- Motion has weight: a soft bulge when it swallows, buttons that sink, scores that turn like a watch part. Respect `prefers-reduced-motion`.
- "Eureka!" is a small show: everything stops, one second of silence, the avatar in front of the machine, three questions, then the box opens and brass light comes out.
- Sounds are short, soft and made with Web Audio: gulp, wooden tok, one low note per team, three rising notes, a heavy lid. The game works perfectly with sound off.
