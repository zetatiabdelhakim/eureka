# Build EUREKA: a luxury logic game for phone and computer

Build EUREKA, a logic game for friends and family evenings. A mysterious machine receives a word or a number and gives an answer: *cat → 4*, *grandma → 2*, *table → 4*. Teams race to understand what the machine does, then **prove it** by predicting its next answers.

"Eureka" means "I found it!". The name is written the same way everywhere. In Arabic, the famous words are «وجدتها!».
Tagline: **"What on earth does it do?"** / **« Mais qu'est-ce qu'elle fait ? »** / **«ماذا تفعل هذه الآلة يا تُرى؟»**

The first version must contain **all 300 machines**, in **English, French and Arabic**, and must be excellent on a phone **and** on a computer. The rules are finished, so don't change them. The look must be simple, luxurious and **alive**.

## How to work

This folder is empty. Create everything from zero, using only this document.

1. Use the `frontend-design` skill for all visual work.
2. Look for an installed skill about luxury or premium game design. If there is none, create a short one at `.claude/skills/luxury-game-design/SKILL.md` from "Name and logo", "The machine" and "Look and feel", then follow it. Also create `.claude/skills/eureka-machines/SKILL.md` from "How to make a good machine" and "How to write the texts".
3. **Checkpoint 1:** build Home, Teams and one complete playable round, from the first example to the rule, with the real look, animation and sound, on phone and computer. Show me and wait for my OK.
4. **Checkpoint 2:** the full game with the 20 finished samples below, in English, French and Arabic. Show me again and wait for my OK.
5. Then make the other 280 machines in the three languages, in groups of 20. After each group, open `check.html`, correct every problem, and do the blind test described below. Don't stop until all 300 are finished.
6. Make small decisions yourself. Ask me only if something would change the rules or the screens.

## Technical limits

- Only HTML, CSS and vanilla JavaScript (ES modules). No framework, library, build step or backend.
- Lean code that a human can easily read: small functions, clear names, no features I didn't ask for.
- Files: `index.html`, `style.css`, `game.js`, `app.js`, `sound.js`, `check.html`, `data/machines.json`, `data/en.json`, `data/fr.json`, `data/ar.json`, plus the manifest, icons and service worker.
- Installable on a phone and a computer, and playable offline, including all the data files.
- Save the settings, team names and already seen machines in `localStorage`. The game must still work if storage is unavailable.

## The rules

- 2, 3 or 4 teams. A game has **11, 17 or 23 machines**, chosen in Settings and on Home. Default: 2 teams, 11 machines.
- Each machine shows up to 6 examples, one at a time. It is worth **6 points** when the first example appears, and 1 point less with each new one, down to 1.
- The time between two examples depends on the machine speed in Settings: **very slow 15 s, slow 10 s, normal 7 s, fast 4 s**. Default: normal.
- Any team can press its button at any time. The first press wins, the machine stops and the points are locked.
- **The proof:** that team gets 3 new inputs, one after another. For each one it chooses the machine's answer among 3 options, in 10 seconds. The examples stay visible.
  - All 3 right: the team gets the points.
  - One mistake, or no answer in time: the proof stops, and every other team gets the points.
- Nobody has to explain the rule and nobody has to judge. The game knows.
- Then the machine opens and shows the rule, the right answers and one fact.
- If nobody presses within 15 seconds after the 6th example, the machine opens and nobody scores.
- If teams are tied for first place at the end, they play one more machine, and again if needed.

Use this tested code as `game.js`. Don't rewrite its logic:

```js
// game.js: pure game logic, no page code.
export const EXAMPLES = 6;
export const PROOFS = 3;
export const TEAM_KEYS = { 2: ["KeyS", "KeyL"], 3: ["KeyS", "KeyG", "KeyL"], 4: ["KeyS", "KeyF", "KeyJ", "KeyL"] };

// 6 points while only the first example is there, 1 point once all six are shown.
export const pointsAt = examplesShown => EXAMPLES + 1 - examplesShown;

// Right: the team that pressed gets the points. Wrong: every other team gets them.
export const award = (scores, team, points, isRight) =>
  scores.map((score, i) => ((i === team) === isRight ? score + points : score));

export const leaders = scores =>
  scores.flatMap((score, i) => (score === Math.max(...scores) ? [i] : []));

export function shuffle(list, rng = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// A proof is stored as [input, right answer, wrong, wrong]. Numbers are shown in order, words are shuffled.
export function question([input, right, ...wrong], rng = Math.random) {
  const all = [right, ...wrong];
  const options = all.every(o => /^\d+$/.test(o)) ? [...all].sort((a, b) => a - b) : shuffle(all, rng);
  return { input, options, rightIndex: options.indexOf(right) };
}

// Picks machines nobody has seen yet, and starts again only when they run out.
// Two machines in a row never share a category while there is another choice.
export function pickMachines(all, { count, maxLevel, seen = [], rng = Math.random }) {
  const allowed = all.filter(m => m.level <= maxLevel);
  const isNew = m => !seen.includes(m.id);
  const pool = [...shuffle(allowed.filter(isNew), rng), ...shuffle(allowed.filter(m => !isNew(m)), rng)]
    .slice(0, count);
  const picked = [];
  while (pool.length) {
    const next = pool.findIndex(m => m.category !== picked.at(-1)?.category);
    picked.push(...pool.splice(Math.max(next, 0), 1));
  }
  return picked;
}
```

- The machines are chosen at random by `pickMachines`, with these guarantees: never the same machine twice in a game, no machine comes back in later games until all the others of that level have been seen, and two machines in a row are from different categories whenever possible. Save an id as seen only when its rule has been shown.
- Level setting: Easy = `maxLevel` 1, Classic = 2, Expert = 3. Default: Classic.

## Phone and computer

Both are equally important. Design each one on purpose; don't just stretch the phone version.

**Phone, upright:** the machine and its examples are on top. The team buttons are at the bottom, side by side for 2 or 3 teams, 2 × 2 for 4 teams, each at least 88 px high. During the proof, the 3 options replace the team buttons.

**Phone, sideways:** the machine is in the middle, and the team buttons are tall areas on the left and right.

**Computer and TV:** the machine and the pairs fill the center, in very large text, readable from 3 meters away. Scores and team buttons are below it. Add a full-screen button.

**Keyboard on a computer.** Everyone sits around the keyboard, so each team has a key far from the others. The key letter is shown on the team's button. Use `event.code`, so it works on both AZERTY and QWERTY:

| Teams | Keys |
|---|---|
| 2 | S, L |
| 3 | S, G, L |
| 4 | S, F, J, L |

- During the proof, the 1, 2 and 3 keys choose an option (`Digit1` to `Digit3` and `Numpad1` to `Numpad3`). The number is shown on each option.
- Enter = continue, Escape = pause.
- Ignore repeated key events when a key is held down. Ignore team keys while someone types in a text field.
- Mouse, touch and keyboard all work at the same time. Every control has a clear focus style.
- After a team presses, ignore every touch and key for 0.4 s, so nobody chooses an option by accident.
- On touch screens, fast taps must never zoom, scroll or select anything during a game: use `touch-action: manipulation` and `user-select: none` on the game screen.
- Pause automatically when the page is hidden, and keep the screen awake with the Wake Lock API where it exists.

Check these sizes with real screenshots: 320 × 568, 375 × 667, 430 × 932, 667 × 375, 768 × 1024, 1366 × 768 and 1920 × 1080. The game screen never scrolls on any of them, even with 6 long examples.

## Languages

- `data/machines.json` is shared: id, category and level.
- `data/en.json`, `data/fr.json` and `data/ar.json` have the same structure: `{ "ui": {…}, "categories": {…}, "machines": { "legs": { "examples": [[input, output] × 6], "proof": [[input, right answer, wrong, wrong] × 3], "rule", "fact" } } }`.
- The three languages have the same rule for each id, but **not** the same words when the rule depends on the language, such as counting letters.
- **Every** visible word comes from these files, including buttons, rules, errors and the page title. No text is written in the code.
- The language is changed in Settings. During a machine, the change applies from the next machine, because the examples are different.
- First visit: use the browser's language if it is French or Arabic, otherwise English. Update the `lang` attribute of the page.
- Adding a language later must only need one new JSON file and one line in a list.
- In French, use correct accents and œ, and a non-breaking space before ? ! : ;.

## Arabic and right-to-left

Arabic is a first-class language, not a translation added at the end. Design and test it from the first checkpoint.

- Only Arabic changes the reading direction. When the language is Arabic, the page gets `lang="ar" dir="rtl"`. When it is English or French, `dir="ltr"`. Switching works both ways, immediately, with no leftovers.
- Use CSS logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`), so the layout turns by itself. No separate style sheet for Arabic.
- **What turns:** text, menus, forms, back and next arrows, lists, and the direction of movement between screens.
- **What never turns:** the logo, the drawings and numbers, clocks, the ∞ sign, play and pause icons, and anything that matches a physical key. On a computer, the team with the S key is always on the left and the team with the L key always on the right, in all languages, because the keyboard doesn't turn.
- Put `<bdi>` around every name, number or word placed inside a sentence, so mixed Arabic and Latin text never jumps around.
- Use the digits 0 to 9 in all languages, as in Morocco, and Arabic punctuation: ، ؛ ؟
- Simple Modern Standard Arabic that a child understands. **No Moroccan Arabic (Darija) and no Tamazight words, in any language.** Well-known names of objects and dishes, such as tajine or couscous, are fine.
- Choose one beautiful Arabic typeface that matches the Latin one in weight and character, with an open license, and bundle it. Never use letter-spacing, fake bold or fake italic on Arabic. Give Arabic text a little more line height and check that dots and marks are never cut.
- The wordmark stays **EUREKA**. In Arabic, show **وجدتها!** under it, in the Arabic typeface.
- Correct hamzas and agreement matter: I teach Arabic grammar, and I will notice.
- In Arabic, the word enters the machine from the right and the answer comes out on the left, and the arrow between them is ←. A pair is always read from right to left, but numbers, calculations and computer code keep their normal order.
- The three proof options are in the order 1, 2, 3 from left to right in all languages, like the keys. The text inside them follows the language.

## Screens

**1. Home**
- The EUREKA wordmark, the tagline, the teams (avatar, name, color), the number of teams, the number of machines (11, 17 or 23), the level, and one clear Play button.
- The machine is there, asleep. It opens one eye when someone touches it.
- Links to Rules and Settings.
- A footer that is always visible on this screen: **"Made by Abdelhakim Zetati"** (French: **« Créé par Abdelhakim Zetati »**, Arabic: **«من إنجاز Abdelhakim Zetati»**) with an elegant, thin gray infinity sign (∞), drawn as an SVG. A slow light may travel along its line.

**2. Teams**
- An avatar, a name and a color for each team.
- Avatars: 8 original emblems drawn as thin-line SVGs, one family, like engraved seals: moon, flame, wave, key, palm, star, crown, eye.
- Colors: 8 deep, muted tones: ivory, champagne, oxblood, copper, sapphire, smoke, plum and rose. Two teams can't pick the same avatar or the same color.
- Default names: Atlas, Oasis, Dune, Medina (French: Atlas, Oasis, Dune, Médina; Arabic: الأطلس، الواحة، الكثيب، المدينة).
- The avatar follows the team everywhere: on its button, next to its score and on the result screen. When a team is wrong, the machine swallows its avatar and spits it out at the next machine.

**3. Game**
- The machine is the hero, in the center. The word goes into its mouth, and the answer comes out.
- Each pair then stays written near it in large, elegant type. The newest pair is the largest, and all of them are easy to read.
- The six small brass lights on its body are the points. Also the machine number (3 / 11), a small Pause button, and the teams with their avatars and scores. Nothing else. Never show the category: it would be a hint.

**4. Proof**
- The avatar of the team, face to face with the machine. One question at a time, 3 large options, and the time left as a thin line that gets shorter.
- With each right answer, the machine loses some of its confidence.

**5. The rule**
- The machine opens in two like a precious box, and its rule is engraved inside, very large. Under it, the 3 right answers and the fact. The score changes, then Next.

**6. Result**
- The winning team with its avatar, all scores, the best Eureka of the game (the team that solved a machine with the fewest examples), and one last line from the machine.
- A large Play again button and a small Home button.

**7. Rules:** a full page, opened from Home and from the pause screen. Opening it during a game keeps the game paused.
- At the top, the machine plays by itself in a loop: cat → 4, grandma → 2, then a question, then "Eureka!".
- Under it, the six rules below, each with a small icon. Large text, one idea per line.
- Then a small table of the four speeds: a new example every 15, 10, 7 or 4 seconds. The current speed is highlighted and can be changed here.
- On a computer, it also shows the key of each team.

| | English | French | Arabic |
|---|---|---|---|
| 1 | The machine turns one thing into another. Find its secret rule! | La machine transforme une chose en une autre. Trouvez sa règle secrète ! | الآلة تحوّل شيئًا إلى شيء آخر. اكتشفوا قاعدتها السرية! |
| 2 | The first example is worth 6 points. Each new example takes 1 point away. | Au premier exemple, la machine vaut 6 points. Chaque nouvel exemple enlève 1 point. | المثال الأول يساوي 6 نقاط، وكل مثال جديد ينقص نقطة واحدة. |
| 3 | Got it? Press your team's button and shout "Eureka!" | Vous avez compris ? Appuyez sur votre bouton et criez « Eurêka ! » | فهمتم؟ اضغطوا زر فريقكم وصيحوا: «وجدتها!» |
| 4 | Prove it: guess the machine's next 3 answers. | Prouvez-le : devinez les 3 prochaines réponses de la machine. | أثبتوا ذلك: خمّنوا الأجوبة الثلاثة التالية للآلة. |
| 5 | 3 out of 3: you win the points. One mistake: all the other teams win them! | 3 sur 3 : vous gagnez les points. Une erreur : toutes les autres équipes les gagnent ! | ثلاثة أجوبة صحيحة: تربحون النقاط. خطأ واحد: تربحها كل الفرق الأخرى! |
| 6 | Be careful: the first examples love to fool you. | Attention : les premiers exemples adorent vous piéger. | انتبهوا: الأمثلة الأولى تحب أن تخدعكم. |

**8. Settings:** number of machines (11, 17 or 23), language, machine speed (very slow, slow, normal, fast), level, sound, and "forget the machines we have already seen".

## Name and logo

The logo is a question mark that contains an exclamation mark: first you don't know, then you do. Use these exact drawings. Don't redesign them.

`icon.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="EUREKA">
  <rect width="240" height="240" fill="#0E1B18"/>
  <path d="M68 100a52 52 0 0 1 104 0c0 24-16 34-30 45" fill="none" stroke="#F2ECE0" stroke-width="9" stroke-linecap="round"/>
  <path d="M120 88v72" fill="none" stroke="#D9C08A" stroke-width="9" stroke-linecap="round"/>
  <circle cx="120" cy="188" r="7" fill="#D9C08A"/>
</svg>
```

`wordmark.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 424 80" role="img" aria-label="EUREKA">
  <g fill="none" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M42 8H8v64h34M8 40h28"/>
    <path d="M70 8v40a24 24 0 0 0 48 0V8"/>
    <path d="M148 72V8h20a18 18 0 0 1 0 36h-20M170 44l19 28"/>
    <path d="M250 8h-34v64h34M216 40h28"/>
    <path d="M280 8v64M320 8l-40 38M295 32l27 40"/>
    <path d="M340 72l26-64l26 64M350 48h32"/>
  </g>
  <path d="M416 8v40" stroke="#D9C08A" stroke-width="5" stroke-linecap="round"/>
  <circle cx="416" cy="70" r="3.800" fill="#D9C08A"/>
</svg>
```

- Make the favicon and the app icons (180, 192 and 512 px PNG) from `icon.svg`. Keep the background square.
- When the app opens, the question mark draws itself, then the exclamation mark appears inside it as a line of light. Under 1.5 seconds, and skippable.

## The machine

The machine is alive. It is a genius, and it knows it. It is the only character in the game and the reason people laugh.

This sheet shows four of its moods. Keep exactly this style: one smooth body in dark green lacquer with a thin brass edge, one brass line for the mouth, two tiny ivory eyes that open only at key moments, and six small brass lights. No arms, no legs, no gears, no antenna.

`machine.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 175">
  <rect width="960" height="175" fill="#0E1B18"/>
  <g id="waiting" transform="translate(0 0)"><rect x="30" y="34" width="180" height="116" rx="34" fill="#17322A" stroke="#D9C08A" stroke-width="1.500" stroke-opacity=".55"/><path d="M72 100h96" stroke="#D9C08A" stroke-width="4" stroke-linecap="round"/><circle cx="82.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="97.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="112.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="127.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="142.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="157.5" cy="134" r="2.600" fill="#D9C08A"/></g>
  <g id="swallowing" transform="translate(240 0)"><rect x="30" y="34" width="180" height="116" rx="34" fill="#17322A" stroke="#D9C08A" stroke-width="1.500" stroke-opacity=".55"/><path d="M72 100Q120 76 168 100Q120 124 72 100Z" fill="#0E1B18" stroke="#D9C08A" stroke-width="4" stroke-linejoin="round"/><ellipse cx="100" cy="74" rx="4.500" ry="6.500" fill="#F2ECE0"/><ellipse cx="140" cy="74" rx="4.500" ry="6.500" fill="#F2ECE0"/><circle cx="82.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="97.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="112.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="127.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="142.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="157.5" cy="134" r="2.600" fill="#24463B"/></g>
  <g id="proud" transform="translate(480 0)"><rect x="30" y="34" width="180" height="116" rx="34" fill="#17322A" stroke="#D9C08A" stroke-width="1.500" stroke-opacity=".55"/><path d="M84 102q40 4 72-8" fill="none" stroke="#D9C08A" stroke-width="4" stroke-linecap="round"/><path d="M93.5 73h13a6.500 6.500 0 0 1-13 0z" fill="#F2ECE0"/><path d="M133.5 73h13a6.500 6.500 0 0 1-13 0z" fill="#F2ECE0"/><circle cx="82.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="97.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="112.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="127.5" cy="134" r="2.600" fill="#24463B"/><circle cx="142.5" cy="134" r="2.600" fill="#24463B"/><circle cx="157.5" cy="134" r="2.600" fill="#24463B"/></g>
  <g id="worried" transform="translate(720 0)"><rect x="30" y="34" width="180" height="116" rx="34" fill="#17322A" stroke="#D9C08A" stroke-width="1.500" stroke-opacity=".55"/><path d="M106 100h28" stroke="#D9C08A" stroke-width="4" stroke-linecap="round"/><ellipse cx="100" cy="74" rx="4.500" ry="6.500" fill="#F2ECE0"/><ellipse cx="140" cy="74" rx="4.500" ry="6.500" fill="#F2ECE0"/><circle cx="82.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="97.5" cy="134" r="2.600" fill="#D9C08A"/><circle cx="112.5" cy="134" r="2.600" fill="#24463B"/><circle cx="127.5" cy="134" r="2.600" fill="#24463B"/><circle cx="142.5" cy="134" r="2.600" fill="#24463B"/><circle cx="157.5" cy="134" r="2.600" fill="#24463B"/></g>
</svg>
```

- **It eats words.** The word slides into its mouth, the machine closes it, swallows, thinks for a moment, and lets the answer out with a small proud "tok".
- **It is the score.** One of its six lights goes out with each new example.
- **It enjoys the confusion.** After example 2 or 3, it looks at the teams with half-closed eyes.
- **When a team presses,** everything stops in the same instant. Its eyes open wide, and its mouth becomes very small.
- **During the proof,** it becomes more and more worried with each right answer.
- **All 3 right:** it opens in two like a precious box and shows its rule, beaten but elegant.
- **A mistake:** it swallows the team's avatar and closes its mouth, very satisfied.
- **Nobody answers:** it sighs and opens by itself, disappointed by everyone.
- **Pause:** it sleeps.
- Everything is said with one line, two eyes and good timing. A small pause before a reaction is funnier than a big movement.
- Now and then it says one short line, dry and never mean. It must never give a hint about the rule. Write about 25 in each language, natural in each one, in a `lines` list in the language files. In Arabic, the machine is feminine and speaks that way. Examples:

| English | French | Arabic |
|---|---|---|
| Take your time. I have centuries. | Prenez votre temps. J'ai des siècles. | خذوا وقتكم. لديّ قرون. |
| That word was delicious. | Ce mot était délicieux. | كانت كلمة لذيذة. |
| Interesting. Wrong, but interesting. | Intéressant. Faux, mais intéressant. | مثير للاهتمام. خطأ، لكنه مثير للاهتمام. |
| Who told you? | Qui vous l'a dit ? | من أخبركم؟ |
| I made it easy for you. | Je vous ai laissé une chance. | لقد سهّلتها عليكم. |

## Look and feel

- **The right balance: simple and luxurious, but alive and funny.** It belongs to a collection of two other games of mine. TRABO is a board game as calm and precious as a fine watch, where one pearl moves on a dark stone board. TIKBO is a fast duel with a nervous little bomb that has a face. This game must have the calm beauty of the first and the life of the second.
- **Luxury with a sense of humor**, like a fine watch with a wink. For adults first. Not a children's game, not a school exercise, not an empty page.
- Colors come from the logo: deep green `#0E1B18`, lacquer green `#17322A` for the machine, ivory `#F2ECE0` and pale brass `#D9C08A`, plus a few dark neutrals for depth. Brass is used rarely, for what matters most.
- **The machine is a beautiful object that you want to touch.** Its lacquer is deep and smooth, a soft light moves slowly across it, and its brass is real metal. It has weight and a quiet shadow.
- **Words are objects too.** They travel, they are swallowed, and they come out changed.
- An elegant display typeface for the name, the pairs and the rule, and a quiet one for everything else, with an Arabic typeface that matches. The digits must be impossible to confuse. Bundle the font files so they work offline.
- Lots of empty space, thin lines and precise alignment, around a hero that is really large. No neon, purple gradients, glassmorphism, emoji or confetti.
- Motion has weight and life. The machine swallows with a small soft bulge, buttons sink under the finger, and scores turn like a watch part. Respect `prefers-reduced-motion`.
- **"Eureka!" is a small show:** everything stops, one second of silence, the avatar in front of the machine, three questions, then the box opens and brass light comes out.
- **The last machine feels bigger:** the room becomes a little darker, the brass shines more, and the machine is nervous for the first time.
- Sound is short and soft, made with the Web Audio API: a gulp, a wooden "tok", a low note for each team, three rising notes for the proof, a heavy lid. The game must work perfectly with sound off.
- On a computer, use the whole width: the words cross the screen from one side to the other through the machine, and everything becomes monumental.

## How to make a good machine

- **One idea, one sentence.** If the rule needs "and" or "except", it is too complicated, unless it is a level 3 numbers rule.
- **The first example fools people.** Examples 1 and 2 should suggest another rule (dog → 3 looks like legs). Example 3 or 4 breaks the wrong idea. By example 6, a good team is sure.
- **Only one rule must survive.** Before you write the proofs, list every other simple rule that fits all 6 examples. If there is one, change an example. At least one of the 3 proofs must be wrong for the most tempting other rule.
- Exactly one option is right, with no possible discussion. The two wrong options must be tempting: use the answer of the rule that people wrongly imagine.
- The 9 inputs are all different. Use common words that everyone knows for level 1.
- Avoid outputs that need spelling or long reading. Keep inputs and outputs short: under 24 characters whenever possible.
- When the answers are only of two or three kinds (such as floats, sinks, dissolves), show every kind in the first 4 examples.
- Letter rules: the words have no accents, hyphens, spaces or œ, and each language has its own words. For Arabic, follow the special rules below.
- Don't use anything that changes with time (records, prices, populations, leaders) and no disputed borders or places.
- Kind to everyone and fine for all ages: no alcohol, violence, politics, religion or jokes about bodies.

**Blind test, after each group of 20:** give a fresh subagent only the examples, one at a time, without the rule, the id or the category, and let it answer the 3 proofs. Do it in each language. If it finds the rule after 1 example, the machine is too easy: change the first examples. If it fails after 6, or finds a different rule that also fits, the machine is unfair: fix it.

### Letter machines in Arabic

- Count only the written letters. Short vowels, shadda and tanwin don't count. ة and ء each count as one letter.
- The order of the letters is: ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي. In rules about this order, avoid words with أ إ آ ء ؤ ئ ى ة.
- Show a single letter in its isolated form. When an output is a series of letters, let them join normally, as in «قمر ← كنز».
- Look for examples that give real words: they are the most beautiful ones.
- Arabic has no capital letters, and some ideas need a real Arabic version. Use these:

| id | In Arabic, the machine… | Example |
|---|---|---|
| `article` | says sun letter, moon letter, or no article | الشمس ← شمسية |
| `plural` | gives the plural | كتاب ← كتب |
| `odd-plural` | turns a broken plural into the singular | أقلام ← قلم |
| `syllables` | gives the dual | كتاب ← كتابان |
| `vowel-count` | counts the letters ا و ي | سماوي ← 3 |
| `only-vowels` | keeps only the letters ا و ي | كتاب ← ا |
| `no-vowels` | removes the letters ا و ي | كتاب ← كتب |
| `all-vowels-o` | replaces ا and ي with و | باب ← بوب |
| `compound` | keeps the first word of a two-word name | كرة القدم ← كرة |
| `double-letter` | finds the letter that has a shadda (written here) | سُكَّر ← ك |
| `letter-loops` | counts the dots | شمس ← 3 |
| `comparative` | makes it stronger | كبير ← أكبر |
| `negative` | says the opposite with غير | سعيد ← غير سعيد |
| `person` | finds who does it | يكتب ← كاتب |
| `past` | puts the verb in the past | يكتب ← كتب |

## How to write the texts

- `rule`: what the machine does, in one short sentence that begins with "It…" / « Elle… » / a feminine present verb in Arabic, such as «تعدّ…».
- `fact`: one surprising and **true** thing linked to the machine, at most 110 characters, interesting for an adult and clear for everyone. A dry joke is welcome. Use only well-known facts that you are sure about. If you aren't sure, choose another one.
- Each language must sound natural by itself, not translated word by word. If an example only works in one language, use different ones in the others.

## The 300 machines

Format: `id level|what it does|one example`. A star means the machine is already finished below. The example is only an idea and doesn't have to come first.

```
#letters 45
letter-count*1|counts the letters|dog → 3
last-letter*2|keeps the last letter|cat → T
remove-first*2|removes the first letter|clock → lock
first-letter 1|keeps the first letter|cat → C
reverse 1|writes the word backwards|cat → tac
double-word 1|says the word twice|bye → byebye
repeat-first 1|repeats the first letter three times|no → nnno
initials 1|keeps the first letter of each word|good night → GN
word-count 1|counts the words in the sentence|I love tea → 3
plural 1|gives the plural|cat → cats
fill-the-gap 1|gives the missing letter|b_nana → A
article 1|finds the article (EN a/an/some, FR un/une/des, AR see below)|apple → an
all-vowels-o 1|replaces every vowel with O|cat → cot
comparative 1|makes it stronger|big → bigger
rhyme 2|gives a word that rhymes|cat → hat
vowel-count 2|counts the vowels|banana → 3
only-vowels 2|keeps only the vowels|banana → AAA
no-vowels 2|removes the vowels|banana → bnn
remove-last 2|removes the last letter|bee → be
middle-letter 2|keeps the middle letter|cat → A
first-and-last 2|keeps the first and last letters|cat → CT
first-to-end 2|moves the first letter to the end|cat → atc
word-and-mirror 2|adds the reversed word|no → noon
count-a 2|counts the letter A|banana → 3
syllables 2|counts the syllables|banana → 3
first-half 2|keeps the first half|butter → but
second-half 2|keeps the second half|carpet → pet
compound 2|keeps the first part of a compound word|sunflower → sun
double-letter 2|finds the letter written twice in a row|apple → P
alphabet-position 2|gives the place of the first letter in the alphabet|cat → 3
person 2|finds who does it|to sing → singer
past 2|puts the verb in the past|I go → I went
negative 2|adds the prefix that says the opposite|happy → unhappy
odd-plural 2|turns a tricky plural into the singular|mice → mouse
consonant-count 3|counts the consonants|banana → 3
different-letters 3|counts the different letters|banana → 3
sorted-letters 3|puts the letters in alphabetical order|cat → act
swap-ends 3|swaps the first and last letters|star → rtas
hidden-word 3|finds the small word hidden in the middle|scarf → car
second-letters 3|keeps every second letter|banana → aaa
letters-times-two 3|counts the letters, then doubles|dog → 6
last-letter-position 3|gives the place of the last letter in the alphabet|cab → 2
letter-loops 3|counts the closed shapes in the capital letters|BOB → 5
word-difference 3|finds the letter that changes between two words|cat, hat → H
swap-halves 3|swaps the two halves|carpet → petcar
#numbers 50
double-plus-one*2|doubles, then adds 1|5 → 11
loops*3|counts the closed circles in the digits|8 → 2
clock-24*1|gives the time on a 24-hour clock|3 pm → 15
sides*1|counts the straight sides|triangle → 3
plus-one 1|gives the next number|7 → 8
minus-one 1|gives the number before|7 → 6
plus-ten 1|adds 10|7 → 17
double 1|doubles|4 → 8
half 1|gives half|10 → 5
to-ten 1|says how much is missing to reach 10|7 → 3
odd-even-zero 1|says odd, even or zero|7 → odd
number-to-word 1|writes the number as a word|7 → seven
dice 1|gives the opposite face of a die|1 → 6
triple 1|multiplies by 3|2 → 6
minutes 1|turns hours into minutes|2 h → 120
dozens 1|turns dozens into units|2 dozen → 24
fingers 1|counts the fingers on that many hands|2 → 10
bigger 1|keeps the bigger number|4 and 9 → 9
smaller 1|keeps the smaller number|4 and 9 → 4
digit-count 1|counts the digits|2026 → 4
sum-of-two 1|adds the two numbers|4 and 9 → 13
reverse-digits 1|writes the digits backwards|12 → 21
roman 2|writes in Roman numerals|5 → V
from-roman 2|reads Roman numerals|X → 10
square 2|multiplies the number by itself|3 → 9
square-root 2|finds the number multiplied by itself|49 → 7
last-digit 2|keeps the last digit|2026 → 6
first-digit 2|keeps the first digit|73 → 7
digit-sum 2|adds the digits|23 → 5
biggest-digit 2|keeps the biggest digit|273 → 7
to-hundred 2|says how much is missing to reach 100|70 → 30
times-ten-minus-one 2|multiplies by 10, then removes 1|3 → 29
round-ten 2|rounds to the nearest ten|47 → 50
difference 2|finds the difference between two numbers|4 and 9 → 5
product 2|multiplies the two numbers|4 and 5 → 20
percent-half 2|gives 50% of the number|80 → 40
change-from-100 2|gives the change from 100 dirhams|65 DH → 35 DH
triangle-dots 3|adds all numbers from 1 up to it|4 → 10
next-prime 3|gives the next prime number|8 → 11
digit-product 3|multiplies the digits|23 → 6
divisor-count 3|counts the numbers that divide it|6 → 4
remainder-three 3|gives the remainder after dividing by 3|7 → 1
even-half-odd-triple 3|halves even numbers, triples odd numbers|3 → 9
square-minus-one 3|multiplies by itself, then removes 1|3 → 8
letters-in-number 3|counts the letters in the number's name|7 → 5
cube 3|multiplies the number by itself twice|2 → 8
nearest-five 3|rounds to the nearest multiple of 5|12 → 10
digit-difference 3|subtracts the smaller digit from the bigger|73 → 4
clock-angle 3|gives the angle of the clock hands at a full hour|3:00 → 90°
sum-and-product 3|adds the two numbers, then doubles|2 and 3 → 10
#animals 40
legs*1|counts the legs|cat → 4
baby*1|gives the baby animal|cat → kitten
sound 1|gives the sound it makes|cow → moo
wings 1|counts the wings|bee → 4
habitat 1|says where it lives: land, sea or river|shark → sea
skin 1|says feathers, fur or scales|duck → feathers
animal-home 1|finds its home|bee → hive
animal-gives 1|says what we get from it|hen → egg
animal-food 1|gives its favorite food|panda → bamboo
how-it-moves 1|says how it moves|kangaroo → jumps
animal-color 1|gives its color|flamingo → pink
bigger-animal 1|keeps the bigger animal|cat, horse → horse
faster-animal 1|keeps the faster animal|snail, rabbit → rabbit
animal-family 2|says mammal, bird, fish, reptile or insect|whale → mammal
egg-or-baby 2|says egg, live birth or neither|hen → egg
diet 2|says plants, meat or both|lion → meat
female 2|gives the female|bull → cow
male 2|gives the male|ewe → ram
group 2|gives the name of the group|wolf → pack
animal-continent 2|says where it lives in the wild|kangaroo → Oceania
day-or-night 2|says day, night or both|owl → night
special-weapon 2|says how it defends itself|hedgehog → spines
bones 2|says inside, outside or no skeleton|crab → outside
animal-of-expression 2|finds the animal in the saying|strong as an… → ox
horn-count 2|counts the horns|rhinoceros (Africa) → 2
animal-job 2|says how it helps people|horse → carries
animal-tracks 2|counts the toes on each foot|horse → 1
extinct 2|says alive, extinct or never existed|dodo → extinct
hump-count 1|counts the humps|dromedary → 1
animal-in-film-genre 1|says real, dinosaur or legend|dragon → legend
eats-who 2|says who eats it|mouse → cat
cold-or-warm 3|says warm-blooded, cold-blooded or not an animal|snake → cold-blooded
heart-count 3|counts the hearts|octopus → 3
animal-senses 3|gives its strongest sense|eagle → sight
migration 3|says migrates, sleeps in winter or stays|stork → migrates
animal-adjective 3|gives the adjective for the animal|cat → feline
insect-stages 3|gives the next stage of its life|egg → caterpillar
stomach-type 3|says chews twice, swallows whole or chews once|cow → chews twice
breathing 3|says lungs, gills or tiny holes|dolphin → lungs
animal-cousin 3|finds the wild cousin|dog → wolf
#science 40
mix-colors*1|mixes the paints|blue + yellow → green
in-water*2|says what happens in water|stone → sinks
state*2|says solid, liquid or gas|milk → liquid
hot-or-cold 1|says hot, cold or warm|ice → cold
made-of 1|says what it is made of|window → glass
sense 1|says which part of the body notices it|music → ears
fruit-inside 1|counts the big seeds inside|cherry → 1
planet-size 1|keeps the bigger one|Earth, Moon → Earth
seed-becomes 1|says what the seed becomes|acorn → oak
needs-power 1|says battery, wall socket or no power|bicycle → no power
magnet 2|says attracted, not attracted or another magnet|nail → attracted
heat-effect 2|says what heat does to it|butter → melts
cold-effect 2|says what a freezer does to it|water → ice
light-source 2|says gives light, reflects light or blocks light|Moon → reflects
conductor 2|says conducts electricity, blocks it or makes it|copper → conducts
energy 2|says where the energy comes from|sail → wind
organ-job 2|says what the organ does|heart → pumps blood
body-count 2|counts how many you have|lungs → 2
bone-place 2|says where the bone is|skull → head
vitamin-group 2|says fruit, grain, protein or dairy|yogurt → dairy
weather-tool 2|says what the tool measures|thermometer → temperature
unit 2|says what we measure with it|kilogram → weight
unit-convert 2|converts to the smaller unit|2 km → 2000 m
inventor 2|says who made it famous|theory of relativity → Einstein
planet-order 2|gives the place from the Sun|Earth → 3
next-planet 2|gives the next planet from the Sun|Earth → Mars
moon-count 3|says no moon, one moon or several moons|Mars → several
simple-machine 2|finds the simple machine|seesaw → lever
renewable 2|says renewable, not renewable or not energy|wind → renewable
sinks-in-salt-water 3|says floats in both, sinks in both or only floats in very salty water|egg → only salty
chemical-symbol 3|gives the chemical symbol|oxygen → O
from-symbol 3|reads the chemical symbol|Fe → iron
formula 3|names the everyday thing|H2O → water
force 3|names the force|falling apple → gravity
rock-type 3|says volcano, layers or changed by heat|basalt → volcano
sound-speed 3|says where sound travels: fast, slow or not at all|space → not at all
acid 3|says acid, neutral or basic|lemon → acid
body-system 3|names the system it belongs to|lungs → breathing
plant-part 2|says which part of the plant we eat|carrot → root
boils-or-freezes 3|says solid, liquid or gas at that temperature for water|120° → gas
#world 35
capital*1|gives the capital|Morocco → Rabat
continent*1|gives the continent|Japan → Asia
from-capital 1|gives the country of the capital|Paris → France
language 1|gives the main language|Brazil → Portuguese
famous-food 1|gives the country of the dish|pizza → Italy
famous-monument 1|gives the city of the monument|Eiffel Tower → Paris
flag-colors 1|counts the colors of the flag|France → 3
flag-symbol 1|says what is on the flag|Canada → leaf
nationality 1|says who lives there|Spain → Spanish
opposite-direction 1|gives the opposite direction|north → south
greeting 1|says hello in that country|Spain → hola
country-animal 1|gives the animal linked to the country|Australia → kangaroo
currency 2|gives the currency|Japan → yen
neighbor 2|gives a neighboring country|Morocco → Algeria
big-river 2|gives the great river|Egypt → Nile
ocean 2|gives the ocean next to it|Portugal → Atlantic
landform 2|says mountain, desert, river or island|Sahara → desert
hemisphere 2|says north, south or both|Australia → south
right-turn 2|turns a quarter to the right|north → east
city-on-river 2|gives the river of the city|Paris → Seine
country-shape 2|says island, coast or no sea|Switzerland → no sea
thank-you 2|gives the country where they say this thank you|arigato → Japan
origin-of-word 3|gives the language the word came from|algebra → Arabic
explorer 3|says where the traveler was from|Ibn Battuta → Morocco
time-zone 3|gives the time there when it is noon in London in winter|Tokyo → 9 pm
alphabet 3|gives the writing system|Russia → Cyrillic
highest-mountain 3|gives the continent of the mountain|Kilimanjaro → Africa
old-name 3|gives today's name|Constantinople → Istanbul
country-code 3|gives the end of the country's web addresses|Morocco → .ma
country-letter 2|gives the first letter of the capital|Egypt → C
wonder 2|gives the country of the wonder|Petra → Jordan
sport-origin 3|gives the country where the sport was born|judo → Japan
bigger-country 2|keeps the bigger country|France, Russia → Russia
sea-between 3|gives the sea between them|Spain, Italy → Mediterranean
population-order 3|keeps the country with more people|Canada, India → India
#life 50
future*2|shows what comes later|kitten → cat
opposite*1|says the opposite|hot → cold
tool-job*1|finds who uses the tool|oven → baker
goes-with 1|finds its partner|shoe → sock
place-to-buy 1|says where to buy it|bread → bakery
room 1|says which room it belongs in|bed → bedroom
body-place 1|says where you wear it|hat → head
season 1|gives the season|snow → winter
made-from 1|says what it is made from|cheese → milk
family-opposite 1|swaps man and woman|uncle → aunt
wheels 1|counts the wheels|bicycle → 2
day-before 1|gives the day before|Monday → Sunday
next-month 1|gives the next month|March → April
color-of 1|gives its usual color|banana → yellow
use 1|says what you do with it|bed → sleep
who-lives-there 1|says who lives or works there|castle → king
meal 1|says breakfast, lunch or dinner time|8 am → breakfast
sport-object 1|finds the sport|racket → tennis
player-count 1|counts the players of one team|football → 11
vehicle-place 1|says road, sea or sky|boat → sea
shape-of 1|gives its shape|coin → circle
container 1|says what is inside|bottle → drink
heavier 1|keeps the heavier one|feather, stone → stone
older-family 1|goes one generation up|father → grandfather
opens-with 1|says how to open it|door → key
taste 1|says sweet, salty, sour or bitter|lemon → sour
hot-drink 1|says hot drink, cold drink or not a drink|tea → hot drink
string-count 2|counts the strings|violin → 4
instrument-family 2|says blow, hit or strings|drum → hit
too-much 2|says what happens if you do too much of it|eat candy → tooth pain
backwards-action 2|undoes the action|open → close
missing-thing 2|says what is missing|a car without… → wheels
sale 2|gives half the price|40 DH → 20 DH
polite 2|gives the polite answer|thank you → you're welcome
first-step 2|says what you do first|put on shoes → put on socks
story-place 2|says forest, castle or sea|pirate → sea
emotion 2|names the feeling|crying → sad
fairytale-object 2|says which old tale it belongs to|glass slipper → Cinderella
one-becomes-many 2|says what many of them make|bricks → wall
parent-word 2|gives the family of things|apple → fruit
time-unit 2|gives the bigger unit|minute → hour
days-in-month 2|counts the days in a normal year|April → 30
material-recycle 2|says paper, glass, plastic or food waste|newspaper → paper
direction-of-door 2|says push, pull or slide for a drawer, a button…|button → push
invisible 3|says you can see it, hear it or only feel it|wind → feel
invention-order 3|keeps the older invention|phone, wheel → wheel
proverb-end 3|finishes the proverb|Better late than… → never
figurative 3|gives the real meaning|raining cats and dogs → heavy rain
cause 3|gives the cause|wet street → rain
next-in-routine 3|says what comes next|wake up → wash
#code 25
next-letter*2|replaces each letter with the next one|CAT → DBU
binary*3|writes the number in binary|5 → 101
yes-no-bit 1|turns on/off/broken into 1, 0 or ?|on → 1
icon 1|says what the symbol does|magnifying glass → search
file-type 1|says picture, sound or text|.jpg → picture
arrow-command 1|follows the arrow from the center|↑ → top
repeat 1|repeats the shape that many times|★ × 3 → ★★★
input-output 1|says input, output or storage|keyboard → input
smaller-memory 2|keeps the bigger memory size|1 MB, 1 GB → 1 GB
from-binary 2|reads the binary number|100 → 4
not 2|flips every 0 and 1|101 → 010
previous-letter 2|replaces each letter with the one before|DBU → CAT
letters-to-numbers 2|turns each letter into its place|CAB → 3-1-2
sort 2|puts the list in order|3, 1, 2 → 1, 2, 3
max 2|keeps the biggest in the list|4, 9, 2 → 9
list-length 2|counts the items in the list|a, b, c → 3
first-item 2|keeps the first item of the list|x, y, z → x
turn-robot 2|gives the robot's direction after the turns|north + right + right → south
count-ones 3|counts the 1s|1011 → 3
and-gate 3|gives 1 only if both are 1|1 and 0 → 0
or-gate 3|gives 1 if at least one is 1|1 or 0 → 1
morse 3|writes the letter in Morse code|S → •••
hex-color 3|says which basic light color the code makes|#FF0000 → red
parity 3|adds a 1 or a 0 so the number of 1s is even|101 → 1010
run-length 3|counts repeated letters|AAAB → 3A1B
#morocco 15
city-sea*2|says which sea is next to the city|Rabat → Atlantic
moroccan-dish 1|says sweet, salty or both|gazelle horns → sweet
moroccan-clothes 1|says where you wear it|babouche → feet
city-color 1|gives the famous color of the city|Chefchaouen → blue
moroccan-instrument 2|says strings, drum or metal|oud → strings
moroccan-monument 1|gives the city of the monument|Koutoubia → Marrakech
dirham-coins 1|counts the coins of 5 DH needed|20 DH → 4
moroccan-animal 2|says forest, desert or sea|Barbary macaque → forest
dish-ingredient 2|gives the main ingredient of the dish|couscous → semolina
moroccan-material 3|says what people make from it|palm leaves → baskets
city-specialty 2|gives the famous product of the city|Safi → pottery
region 2|says mountain, desert or coast|Merzouga → desert
moroccan-craft 2|says what it is made of|zellige → clay
moroccan-tree 2|gives the product of the tree|argan tree → oil
moroccan-traveler 3|says traveler, scientist or athlete|Ibn Battuta → traveler
```

If one of these ideas can't be made fair in the three languages, even after adapting it, replace it with a better one in the same category and tell me.

## The 20 finished samples

They set the quality for all the others. Use them exactly.

`data/machines.json`:

```json
[
  {"id": "legs", "category": "animals", "level": 1},
  {"id": "baby", "category": "animals", "level": 1},
  {"id": "letter-count", "category": "letters", "level": 1},
  {"id": "last-letter", "category": "letters", "level": 2},
  {"id": "remove-first", "category": "letters", "level": 2},
  {"id": "double-plus-one", "category": "numbers", "level": 2},
  {"id": "loops", "category": "numbers", "level": 3},
  {"id": "clock-24", "category": "numbers", "level": 1},
  {"id": "sides", "category": "numbers", "level": 1},
  {"id": "mix-colors", "category": "science", "level": 1},
  {"id": "in-water", "category": "science", "level": 2},
  {"id": "state", "category": "science", "level": 2},
  {"id": "capital", "category": "world", "level": 1},
  {"id": "continent", "category": "world", "level": 1},
  {"id": "future", "category": "life", "level": 2},
  {"id": "opposite", "category": "life", "level": 1},
  {"id": "tool-job", "category": "life", "level": 1},
  {"id": "next-letter", "category": "code", "level": 2},
  {"id": "binary", "category": "code", "level": 3},
  {"id": "city-sea", "category": "morocco", "level": 2}
]
```

The `machines` part of `data/en.json`:

```json
{
  "legs": {"examples": [["cat", "4"], ["chicken", "2"], ["snake", "0"], ["grandma", "2"], ["table", "4"], ["spider", "8"]], "proof": [["ant", "6", "4", "8"], ["ostrich", "2", "4", "6"], ["shark", "0", "2", "4"]], "rule": "It counts the legs.", "fact": "Insects have 6 legs and spiders have 8, so a spider is not an insect."},
  "baby": {"examples": [["cat", "kitten"], ["dog", "puppy"], ["cow", "calf"], ["sheep", "lamb"], ["horse", "foal"], ["chicken", "chick"]], "proof": [["goat", "kid", "lamb", "calf"], ["bear", "cub", "puppy", "foal"], ["duck", "duckling", "chick", "egg"]], "rule": "It gives the baby animal.", "fact": "Yes, a baby goat is really called a kid."},
  "letter-count": {"examples": [["dog", "3"], ["spider", "6"], ["sun", "3"], ["elephant", "8"], ["bee", "3"], ["tea", "3"]], "proof": [["horse", "5", "4", "6"], ["giraffe", "7", "4", "6"], ["snake", "5", "0", "2"]], "rule": "It counts the letters.", "fact": "If you were still thinking about legs, the machine got you."},
  "last-letter": {"examples": [["cat", "T"], ["apple", "E"], ["moon", "N"], ["tea", "A"], ["robot", "T"], ["fish", "H"]], "proof": [["bread", "D", "B", "R"], ["lemon", "N", "L", "M"], ["sugar", "R", "S", "G"]], "rule": "It keeps the last letter.", "fact": "In English, the letter E is the one you meet the most."},
  "remove-first": {"examples": [["clock", "lock"], ["snail", "nail"], ["train", "rain"], ["price", "rice"], ["farm", "arm"], ["bear", "ear"]], "proof": [["plate", "late", "plat", "tale"], ["chair", "hair", "char", "chain"], ["glove", "love", "glow", "hand"]], "rule": "It removes the first letter.", "fact": "There is always an ear in a bear."},
  "double-plus-one": {"examples": [["1", "3"], ["2", "5"], ["5", "11"], ["10", "21"], ["0", "1"], ["7", "15"]], "proof": [["3", "7", "6", "9"], ["20", "41", "40", "42"], ["100", "201", "200", "210"]], "rule": "It doubles the number, then adds 1.", "fact": "The result is always an odd number."},
  "loops": {"examples": [["8", "2"], ["1", "0"], ["6", "1"], ["10", "1"], ["88", "4"], ["123", "0"]], "proof": [["9", "1", "0", "9"], ["2026", "2", "0", "10"], ["800", "4", "2", "8"]], "rule": "It counts the closed circles inside the digits.", "fact": "Small children often solve this one before adults."},
  "clock-24": {"examples": [["1 pm", "13"], ["3 pm", "15"], ["8 am", "8"], ["10 pm", "22"], ["6 pm", "18"], ["11 am", "11"]], "proof": [["5 pm", "17", "15", "5"], ["9 am", "9", "21", "19"], ["9 pm", "21", "9", "19"]], "rule": "It gives the time on a 24-hour clock.", "fact": "Trains and planes use it, so nobody arrives 12 hours late."},
  "sides": {"examples": [["triangle", "3"], ["square", "4"], ["stop sign", "8"], ["circle", "0"], ["hexagon", "6"], ["honeycomb cell", "6"]], "proof": [["rectangle", "4", "2", "6"], ["pentagon", "5", "6", "8"], ["coin", "0", "1", "2"]], "rule": "It counts the straight sides.", "fact": "Bees build with 6 sides because the cells fit together with no gaps."},
  "mix-colors": {"examples": [["blue + yellow", "green"], ["red + blue", "purple"], ["red + white", "pink"], ["black + white", "gray"], ["red + yellow", "orange"], ["blue + white", "light blue"]], "proof": [["green + white", "light green", "gray", "blue"], ["yellow + white", "light yellow", "orange", "gray"], ["black + red", "dark red", "pink", "purple"]], "rule": "It mixes the paints.", "fact": "Mixing light is different: red light and green light make yellow."},
  "in-water": {"examples": [["stone", "sinks"], ["cork", "floats"], ["coin", "sinks"], ["ice cube", "floats"], ["salt", "dissolves"], ["piece of wood", "floats"]], "proof": [["key", "sinks", "floats", "dissolves"], ["sugar", "dissolves", "floats", "sinks"], ["apple", "floats", "sinks", "dissolves"]], "rule": "It says what happens in water.", "fact": "An apple floats because there is a lot of air inside it."},
  "state": {"examples": [["milk", "liquid"], ["stone", "solid"], ["air", "gas"], ["honey", "liquid"], ["helium", "gas"], ["ice cube", "solid"]], "proof": [["oil", "liquid", "solid", "gas"], ["iron spoon", "solid", "liquid", "gas"], ["inside of a balloon", "gas", "solid", "liquid"]], "rule": "It says: solid, liquid or gas.", "fact": "In a kitchen, water can be all three on the same day."},
  "capital": {"examples": [["Morocco", "Rabat"], ["France", "Paris"], ["Egypt", "Cairo"], ["Spain", "Madrid"], ["Japan", "Tokyo"], ["Turkey", "Ankara"]], "proof": [["Italy", "Rome", "Milan", "Venice"], ["Australia", "Canberra", "Sydney", "Melbourne"], ["Canada", "Ottawa", "Toronto", "Montreal"]], "rule": "It gives the capital.", "fact": "The capital is not always the biggest city. Ask Casablanca."},
  "continent": {"examples": [["Morocco", "Africa"], ["Japan", "Asia"], ["France", "Europe"], ["Brazil", "South America"], ["India", "Asia"], ["Canada", "North America"]], "proof": [["Senegal", "Africa", "Asia", "Europe"], ["Peru", "South America", "Africa", "Europe"], ["Norway", "Europe", "North America", "Asia"]], "rule": "It gives the continent.", "fact": "Africa has more countries than any other continent."},
  "future": {"examples": [["grape", "raisin"], ["Monday", "Tuesday"], ["caterpillar", "butterfly"], ["kitten", "cat"], ["tadpole", "frog"], ["ice cube in the sun", "water"]], "proof": [["lamb", "sheep", "wool", "goat"], ["Friday", "Saturday", "Thursday", "weekend"], ["acorn", "oak tree", "squirrel", "nut"]], "rule": "It shows what comes later.", "fact": "Inside its cocoon or chrysalis, a caterpillar rebuilds almost its whole body."},
  "opposite": {"examples": [["hot", "cold"], ["big", "small"], ["up", "down"], ["night", "day"], ["empty", "full"], ["always", "never"]], "proof": [["fast", "slow", "speed", "car"], ["rich", "poor", "money", "king"], ["first", "last", "second", "winner"]], "rule": "It says the opposite.", "fact": "Some words have no opposite. Try to find the opposite of a banana."},
  "tool-job": {"examples": [["stethoscope", "doctor"], ["fire hose", "firefighter"], ["oven", "baker"], ["chalk", "teacher"], ["scissors", "hairdresser"], ["hammer", "carpenter"]], "proof": [["camera", "photographer", "teacher", "baker"], ["tractor", "farmer", "driver", "doctor"], ["fishing net", "fisherman", "sailor", "cook"]], "rule": "It finds who uses the tool at work.", "fact": "The stethoscope was invented in France, in the 19th century."},
  "next-letter": {"examples": [["C", "D"], ["HI", "IJ"], ["CAT", "DBU"], ["DOG", "EPH"], ["ABC", "BCD"], ["SUN", "TVO"]], "proof": [["BED", "CFE", "ADC", "DEB"], ["GO", "HP", "OG", "FN"], ["BEE", "CFF", "ADD", "EEB"]], "rule": "It replaces each letter with the next one in the alphabet.", "fact": "Julius Caesar hid his messages by shifting letters like this."},
  "binary": {"examples": [["1", "1"], ["2", "10"], ["3", "11"], ["4", "100"], ["7", "111"], ["8", "1000"]], "proof": [["5", "101", "110", "50"], ["6", "110", "101", "60"], ["9", "1001", "1010", "90"]], "rule": "It writes the number in binary, the language of computers.", "fact": "Your phone stores photos, songs and this game with only 0 and 1."},
  "city-sea": {"examples": [["Rabat", "Atlantic"], ["Nador", "Mediterranean"], ["Fes", "no sea"], ["Agadir", "Atlantic"], ["Al Hoceima", "Mediterranean"], ["Marrakech", "no sea"]], "proof": [["Essaouira", "Atlantic", "Mediterranean", "no sea"], ["Saidia", "Mediterranean", "Atlantic", "no sea"], ["Meknes", "no sea", "Atlantic", "Mediterranean"]], "rule": "It says which sea is next to the city.", "fact": "Near Tangier, the Atlantic and the Mediterranean meet."}
}
```

The `machines` part of `data/fr.json`:

```json
{
  "legs": {"examples": [["chat", "4"], ["poule", "2"], ["serpent", "0"], ["mamie", "2"], ["table", "4"], ["araignée", "8"]], "proof": [["fourmi", "6", "4", "8"], ["autruche", "2", "4", "6"], ["requin", "0", "2", "4"]], "rule": "Elle compte les pattes.", "fact": "Un insecte a 6 pattes et une araignée en a 8 : ce n'est donc pas un insecte."},
  "baby": {"examples": [["chat", "chaton"], ["chien", "chiot"], ["vache", "veau"], ["mouton", "agneau"], ["cheval", "poulain"], ["poule", "poussin"]], "proof": [["chèvre", "chevreau", "agneau", "veau"], ["ours", "ourson", "chiot", "poulain"], ["canard", "caneton", "poussin", "œuf"]], "rule": "Elle donne le petit de l'animal.", "fact": "Le petit de la chèvre s'appelle un chevreau, ou un cabri."},
  "letter-count": {"examples": [["chat", "4"], ["lion", "4"], ["tigre", "5"], ["soleil", "6"], ["abeille", "7"], ["roi", "3"]], "proof": [["cheval", "6", "4", "2"], ["serpent", "7", "0", "4"], ["vache", "5", "4", "6"]], "rule": "Elle compte les lettres.", "fact": "Si tu pensais encore aux pattes, la machine t'a eu."},
  "last-letter": {"examples": [["chat", "T"], ["pomme", "E"], ["lion", "N"], ["sofa", "A"], ["robot", "T"], ["lapin", "N"]], "proof": [["jardin", "N", "J", "D"], ["sucre", "E", "S", "R"], ["roi", "I", "R", "O"]], "rule": "Elle garde la dernière lettre.", "fact": "En français aussi, la lettre E est celle qu'on rencontre le plus."},
  "remove-first": {"examples": [["cours", "ours"], ["prose", "rose"], ["plaine", "laine"], ["trame", "rame"], ["crampe", "rampe"], ["lange", "ange"]], "proof": [["joie", "oie", "joue", "roi"], ["trousse", "rousse", "trou", "sac"], ["brouille", "rouille", "brouillon", "boue"]], "rule": "Elle enlève la première lettre.", "fact": "Dans chaque joie, il y a une oie."},
  "double-plus-one": {"examples": [["1", "3"], ["2", "5"], ["5", "11"], ["10", "21"], ["0", "1"], ["7", "15"]], "proof": [["3", "7", "6", "9"], ["20", "41", "40", "42"], ["100", "201", "200", "210"]], "rule": "Elle double le nombre, puis ajoute 1.", "fact": "Le résultat est toujours un nombre impair."},
  "loops": {"examples": [["8", "2"], ["1", "0"], ["6", "1"], ["10", "1"], ["88", "4"], ["123", "0"]], "proof": [["9", "1", "0", "9"], ["2026", "2", "0", "10"], ["800", "4", "2", "8"]], "rule": "Elle compte les ronds fermés dans les chiffres.", "fact": "Les petits trouvent souvent cette règle avant les adultes."},
  "clock-24": {"examples": [["1 h de l'après-midi", "13"], ["3 h de l'après-midi", "15"], ["8 h du matin", "8"], ["10 h du soir", "22"], ["6 h du soir", "18"], ["11 h du matin", "11"]], "proof": [["5 h de l'après-midi", "17", "15", "5"], ["9 h du matin", "9", "21", "19"], ["9 h du soir", "21", "9", "19"]], "rule": "Elle donne l'heure sur 24 heures.", "fact": "Les trains et les avions l'utilisent : personne n'arrive 12 heures en retard."},
  "sides": {"examples": [["triangle", "3"], ["carré", "4"], ["panneau stop", "8"], ["cercle", "0"], ["hexagone", "6"], ["alvéole d'abeille", "6"]], "proof": [["rectangle", "4", "2", "6"], ["pentagone", "5", "6", "8"], ["pièce de monnaie", "0", "1", "2"]], "rule": "Elle compte les côtés droits.", "fact": "Les alvéoles à 6 côtés des abeilles s'emboîtent sans laisser de vide."},
  "mix-colors": {"examples": [["bleu + jaune", "vert"], ["rouge + bleu", "violet"], ["rouge + blanc", "rose"], ["noir + blanc", "gris"], ["rouge + jaune", "orange"], ["bleu + blanc", "bleu clair"]], "proof": [["vert + blanc", "vert clair", "gris", "bleu"], ["jaune + blanc", "jaune clair", "orange", "gris"], ["noir + rouge", "rouge foncé", "rose", "violet"]], "rule": "Elle mélange les peintures.", "fact": "Avec la lumière, c'est différent : du rouge et du vert donnent du jaune."},
  "in-water": {"examples": [["pierre", "coule"], ["bouchon de liège", "flotte"], ["pièce de monnaie", "coule"], ["glaçon", "flotte"], ["sel", "se dissout"], ["bout de bois", "flotte"]], "proof": [["clé", "coule", "flotte", "se dissout"], ["sucre", "se dissout", "flotte", "coule"], ["pomme", "flotte", "coule", "se dissout"]], "rule": "Elle dit ce qui se passe dans l'eau.", "fact": "Une pomme flotte parce qu'il y a beaucoup d'air à l'intérieur."},
  "state": {"examples": [["lait", "liquide"], ["pierre", "solide"], ["air", "gaz"], ["miel", "liquide"], ["hélium", "gaz"], ["glaçon", "solide"]], "proof": [["huile", "liquide", "solide", "gaz"], ["cuillère en fer", "solide", "liquide", "gaz"], ["intérieur d'un ballon", "gaz", "solide", "liquide"]], "rule": "Elle dit : solide, liquide ou gaz.", "fact": "Dans une cuisine, l'eau peut être les trois dans la même journée."},
  "capital": {"examples": [["Maroc", "Rabat"], ["France", "Paris"], ["Égypte", "Le Caire"], ["Espagne", "Madrid"], ["Japon", "Tokyo"], ["Turquie", "Ankara"]], "proof": [["Italie", "Rome", "Milan", "Venise"], ["Australie", "Canberra", "Sydney", "Melbourne"], ["Canada", "Ottawa", "Toronto", "Montréal"]], "rule": "Elle donne la capitale.", "fact": "La capitale n'est pas toujours la plus grande ville. Demande à Casablanca."},
  "continent": {"examples": [["Maroc", "Afrique"], ["Japon", "Asie"], ["France", "Europe"], ["Brésil", "Amérique du Sud"], ["Inde", "Asie"], ["Canada", "Amérique du Nord"]], "proof": [["Sénégal", "Afrique", "Asie", "Europe"], ["Pérou", "Amérique du Sud", "Afrique", "Europe"], ["Norvège", "Europe", "Amérique du Nord", "Asie"]], "rule": "Elle donne le continent.", "fact": "L'Afrique est le continent qui compte le plus de pays."},
  "future": {"examples": [["raisin", "raisin sec"], ["lundi", "mardi"], ["chenille", "papillon"], ["chaton", "chat"], ["têtard", "grenouille"], ["glaçon au soleil", "eau"]], "proof": [["agneau", "mouton", "laine", "chèvre"], ["vendredi", "samedi", "jeudi", "week-end"], ["gland", "chêne", "écureuil", "noisette"]], "rule": "Elle montre ce qui vient après.", "fact": "Dans sa chrysalide, la chenille reconstruit presque tout son corps."},
  "opposite": {"examples": [["chaud", "froid"], ["grand", "petit"], ["haut", "bas"], ["nuit", "jour"], ["vide", "plein"], ["toujours", "jamais"]], "proof": [["rapide", "lent", "vitesse", "voiture"], ["riche", "pauvre", "argent", "roi"], ["premier", "dernier", "deuxième", "gagnant"]], "rule": "Elle dit le contraire.", "fact": "Certains mots n'ont pas de contraire. Cherche celui d'une banane."},
  "tool-job": {"examples": [["stéthoscope", "médecin"], ["lance à incendie", "pompier"], ["four", "boulanger"], ["craie", "professeur"], ["ciseaux", "coiffeur"], ["marteau", "menuisier"]], "proof": [["appareil photo", "photographe", "professeur", "boulanger"], ["tracteur", "agriculteur", "chauffeur", "médecin"], ["filet de pêche", "pêcheur", "marin", "cuisinier"]], "rule": "Elle trouve qui utilise cet outil au travail.", "fact": "Le stéthoscope a été inventé en France, au XIXe siècle."},
  "next-letter": {"examples": [["C", "D"], ["OUI", "PVJ"], ["CHAT", "DIBU"], ["ABC", "BCD"], ["SOL", "TPM"], ["LION", "MJPO"]], "proof": [["NON", "OPO", "MNM", "NNO"], ["MER", "NFS", "LDQ", "REM"], ["ROI", "SPJ", "QNH", "IOR"]], "rule": "Elle remplace chaque lettre par la suivante dans l'alphabet.", "fact": "Jules César cachait ses messages en décalant les lettres comme ça."},
  "binary": {"examples": [["1", "1"], ["2", "10"], ["3", "11"], ["4", "100"], ["7", "111"], ["8", "1000"]], "proof": [["5", "101", "110", "50"], ["6", "110", "101", "60"], ["9", "1001", "1010", "90"]], "rule": "Elle écrit le nombre en binaire, le langage des ordinateurs.", "fact": "Ton téléphone range tes photos, ta musique et ce jeu avec des 0 et des 1."},
  "city-sea": {"examples": [["Rabat", "Atlantique"], ["Nador", "Méditerranée"], ["Fès", "pas de mer"], ["Agadir", "Atlantique"], ["Al Hoceïma", "Méditerranée"], ["Marrakech", "pas de mer"]], "proof": [["Essaouira", "Atlantique", "Méditerranée", "pas de mer"], ["Saïdia", "Méditerranée", "Atlantique", "pas de mer"], ["Meknès", "pas de mer", "Atlantique", "Méditerranée"]], "rule": "Elle dit quelle mer borde la ville.", "fact": "Près de Tanger, l'Atlantique et la Méditerranée se rencontrent."}
}
```

The `machines` part of `data/ar.json`:

```json
{
  "legs": {"examples": [["قط", "4"], ["دجاجة", "2"], ["ثعبان", "0"], ["جدتي", "2"], ["طاولة", "4"], ["عنكبوت", "8"]], "proof": [["نملة", "6", "4", "8"], ["نعامة", "2", "4", "6"], ["قرش", "0", "2", "4"]], "rule": "تعدّ الأرجل.", "fact": "للحشرات 6 أرجل وللعنكبوت 8، إذن العنكبوت ليس حشرة."},
  "baby": {"examples": [["أسد", "شبل"], ["كلب", "جرو"], ["بقرة", "عجل"], ["خروف", "حمل"], ["حصان", "مهر"], ["دجاجة", "كتكوت"]], "proof": [["ماعز", "جدي", "حمل", "عجل"], ["ناقة", "حوار", "عجل", "مهر"], ["قطة", "هريرة", "جرو", "شبل"]], "rule": "تعطي اسم صغير الحيوان.", "fact": "صغير الأرنب يسمى خرنقًا. هل كنت تعرف ذلك؟"},
  "letter-count": {"examples": [["حصان", "4"], ["أرنب", "4"], ["كلب", "3"], ["شمس", "3"], ["عصفور", "5"], ["شاي", "3"]], "proof": [["فيل", "3", "4", "2"], ["زرافة", "5", "4", "6"], ["نملة", "4", "6", "3"]], "rule": "تعدّ الحروف.", "fact": "إن كنت ما زلت تفكر في الأرجل، فقد خدعتك الآلة."},
  "last-letter": {"examples": [["قلم", "م"], ["كتاب", "ب"], ["قمر", "ر"], ["باب", "ب"], ["بحر", "ر"], ["خبز", "ز"]], "proof": [["جبل", "ل", "ج", "ب"], ["سمك", "ك", "س", "م"], ["ليمون", "ن", "ل", "م"]], "rule": "تحتفظ بالحرف الأخير.", "fact": "كثير من الحروف العربية يغيّر شكله حسب مكانه في الكلمة."},
  "remove-first": {"examples": [["سماء", "ماء"], ["شباب", "باب"], ["جمال", "مال"], ["نخيل", "خيل"], ["كلام", "لام"], ["مجد", "جد"]], "proof": [["قليل", "ليل", "قلي", "قيل"], ["مكان", "كان", "مكا", "كما"], ["وسادة", "سادة", "وساد", "سرير"]], "rule": "تحذف الحرف الأول.", "fact": "في كلمة سماء يختبئ الماء."},
  "double-plus-one": {"examples": [["1", "3"], ["2", "5"], ["5", "11"], ["10", "21"], ["0", "1"], ["7", "15"]], "proof": [["3", "7", "6", "9"], ["20", "41", "40", "42"], ["100", "201", "200", "210"]], "rule": "تضاعف العدد ثم تضيف 1.", "fact": "النتيجة دائمًا عدد فردي."},
  "loops": {"examples": [["8", "2"], ["1", "0"], ["6", "1"], ["10", "1"], ["88", "4"], ["123", "0"]], "proof": [["9", "1", "0", "9"], ["2026", "2", "0", "10"], ["800", "4", "2", "8"]], "rule": "تعدّ الدوائر المغلقة داخل الأرقام.", "fact": "كثيرًا ما يكتشفها الصغار قبل الكبار."},
  "clock-24": {"examples": [["1 بعد الظهر", "13"], ["3 بعد الظهر", "15"], ["8 صباحًا", "8"], ["10 ليلًا", "22"], ["6 مساءً", "18"], ["11 صباحًا", "11"]], "proof": [["5 مساءً", "17", "15", "5"], ["9 صباحًا", "9", "21", "19"], ["9 ليلًا", "21", "9", "19"]], "rule": "تعطي الوقت بنظام 24 ساعة.", "fact": "تستعمله القطارات والطائرات حتى لا يتأخر أحد 12 ساعة."},
  "sides": {"examples": [["مثلث", "3"], ["مربع", "4"], ["إشارة قف", "8"], ["دائرة", "0"], ["خلية نحل", "6"], ["معيّن", "4"]], "proof": [["مستطيل", "4", "2", "6"], ["شكل خماسي", "5", "6", "8"], ["قطعة نقود", "0", "1", "2"]], "rule": "تعدّ الأضلاع المستقيمة.", "fact": "خلايا النحل السداسية تتلاصق دون أن تترك أي فراغ."},
  "mix-colors": {"examples": [["أزرق + أصفر", "أخضر"], ["أحمر + أزرق", "بنفسجي"], ["أحمر + أبيض", "وردي"], ["أسود + أبيض", "رمادي"], ["أحمر + أصفر", "برتقالي"], ["أزرق + أبيض", "أزرق فاتح"]], "proof": [["أخضر + أبيض", "أخضر فاتح", "رمادي", "أزرق"], ["أصفر + أبيض", "أصفر فاتح", "برتقالي", "رمادي"], ["أسود + أحمر", "أحمر داكن", "وردي", "بنفسجي"]], "rule": "تمزج ألوان الطلاء.", "fact": "الضوء مختلف: الضوء الأحمر مع الضوء الأخضر يعطي الأصفر."},
  "in-water": {"examples": [["حجر", "يغرق"], ["فلين", "يطفو"], ["مسمار", "يغرق"], ["مكعب ثلج", "يطفو"], ["ملح", "يذوب"], ["خشب", "يطفو"]], "proof": [["مفتاح", "يغرق", "يطفو", "يذوب"], ["سكر", "يذوب", "يطفو", "يغرق"], ["تفاح", "يطفو", "يغرق", "يذوب"]], "rule": "تقول ماذا يحدث للشيء في الماء.", "fact": "يطفو التفاح لأن بداخله الكثير من الهواء."},
  "state": {"examples": [["حليب", "سائل"], ["حجر", "صلب"], ["هواء", "غاز"], ["عسل", "سائل"], ["هيليوم", "غاز"], ["ثلج", "صلب"]], "proof": [["زيت", "سائل", "صلب", "غاز"], ["حديد", "صلب", "سائل", "غاز"], ["ما بداخل البالون", "غاز", "صلب", "سائل"]], "rule": "تقول: صلب أو سائل أو غاز.", "fact": "في المطبخ، يمكن أن يكون الماء في الحالات الثلاث في يوم واحد."},
  "capital": {"examples": [["المغرب", "الرباط"], ["فرنسا", "باريس"], ["مصر", "القاهرة"], ["إسبانيا", "مدريد"], ["اليابان", "طوكيو"], ["تركيا", "أنقرة"]], "proof": [["إيطاليا", "روما", "ميلانو", "البندقية"], ["أستراليا", "كانبرا", "سيدني", "ملبورن"], ["كندا", "أوتاوا", "تورونتو", "مونتريال"]], "rule": "تعطي العاصمة.", "fact": "العاصمة ليست دائمًا أكبر مدينة. اسأل الدار البيضاء."},
  "continent": {"examples": [["المغرب", "إفريقيا"], ["اليابان", "آسيا"], ["فرنسا", "أوروبا"], ["البرازيل", "أمريكا الجنوبية"], ["الهند", "آسيا"], ["كندا", "أمريكا الشمالية"]], "proof": [["السنغال", "إفريقيا", "آسيا", "أوروبا"], ["بيرو", "أمريكا الجنوبية", "إفريقيا", "أوروبا"], ["النرويج", "أوروبا", "أمريكا الشمالية", "آسيا"]], "rule": "تعطي القارة.", "fact": "إفريقيا هي القارة التي تضم أكبر عدد من الدول."},
  "future": {"examples": [["عنب", "زبيب"], ["الاثنين", "الثلاثاء"], ["يرقة", "فراشة"], ["هريرة", "قطة"], ["شرغوف", "ضفدع"], ["ثلج تحت الشمس", "ماء"]], "proof": [["حمل", "خروف", "صوف", "ماعز"], ["الجمعة", "السبت", "الخميس", "العطلة"], ["نواة تمر", "نخلة", "تمرة", "جمل"]], "rule": "تقول ماذا يأتي بعد ذلك.", "fact": "داخل الشرنقة، تعيد اليرقة بناء جسمها كله تقريبًا."},
  "opposite": {"examples": [["ساخن", "بارد"], ["كبير", "صغير"], ["فوق", "تحت"], ["ليل", "نهار"], ["فارغ", "ممتلئ"], ["دائمًا", "أبدًا"]], "proof": [["سريع", "بطيء", "سرعة", "سيارة"], ["غني", "فقير", "مال", "ملك"], ["أول", "آخر", "ثانٍ", "فائز"]], "rule": "تقول الضد.", "fact": "بعض الكلمات ليس لها ضد. ابحث عن ضد الموزة!"},
  "tool-job": {"examples": [["خرطوم الماء", "رجل الإطفاء"], ["فرن", "خباز"], ["طباشير", "معلم"], ["مقص", "حلاق"], ["مطرقة", "نجار"], ["إبرة", "خياط"]], "proof": [["آلة تصوير", "مصور", "معلم", "خباز"], ["جرار", "فلاح", "سائق", "طبيب"], ["شبكة صيد", "صياد", "بحار", "طباخ"]], "rule": "تجد من يستعمل هذه الأداة في عمله.", "fact": "كثير من أسماء المهن على وزن فعّال: خبّاز، نجّار، حلّاق."},
  "next-letter": {"examples": [["ب", "ت"], ["باب", "تبت"], ["قمر", "كنز"], ["درس", "ذزش"], ["جمل", "حنم"], ["كتب", "لثت"]], "proof": [["نور", "هيز", "مهذ", "رون"], ["شمس", "صنش", "سلز", "سمش"], ["ملك", "نمل", "لكق", "كلم"]], "rule": "تعوّض كل حرف بالحرف الذي يليه في ترتيب الحروف.", "fact": "بهذه الحيلة كان يوليوس قيصر يخفي رسائله. وبها يصبح القمر كنزًا!"},
  "binary": {"examples": [["1", "1"], ["2", "10"], ["3", "11"], ["4", "100"], ["7", "111"], ["8", "1000"]], "proof": [["5", "101", "110", "50"], ["6", "110", "101", "60"], ["9", "1001", "1010", "90"]], "rule": "تكتب العدد بالنظام الثنائي، لغة الحواسيب.", "fact": "يخزن هاتفك الصور والموسيقى وهذه اللعبة بالرقمين 0 و1 فقط."},
  "city-sea": {"examples": [["الرباط", "المحيط الأطلسي"], ["الناظور", "البحر المتوسط"], ["فاس", "لا بحر"], ["أكادير", "المحيط الأطلسي"], ["الحسيمة", "البحر المتوسط"], ["مراكش", "لا بحر"]], "proof": [["الصويرة", "المحيط الأطلسي", "البحر المتوسط", "لا بحر"], ["السعيدية", "البحر المتوسط", "المحيط الأطلسي", "لا بحر"], ["مكناس", "لا بحر", "المحيط الأطلسي", "البحر المتوسط"]], "rule": "تقول أي بحر يوجد بجانب المدينة.", "fact": "قرب طنجة، يلتقي المحيط الأطلسي بالبحر المتوسط."}
}
```

## The checker

Use this tested page as `check.html`. It shows every machine in the three languages and lists the problems. For rules that a computer can calculate, it recalculates every answer.

**Add a function to `COMPUTED` for every rule in letters, numbers and code that can be calculated.** Each function receives the input and the language, as in the next-letter example. It is a tool for us, so don't link it from the game.

```html
<!doctype html>
<meta charset="utf-8">
<title>Machine check</title>
<style>
  body { font: 15px/1.5 system-ui; margin: 16px; color: #0f3d3e; }
  #errors { white-space: pre-line; color: #b3261e; }
  td, th { border-top: 1px solid #ccc; padding: 6px 10px; text-align: start; vertical-align: top; }
</style>
<h1 id="summary">Checking…</h1>
<p id="errors"></p>
<table id="sheet"></table>
<script type="module">
  const EXPECTED = { letters: 45, numbers: 50, animals: 40, science: 40, world: 35, life: 50, code: 25, morocco: 15 };
  // Rules a computer can calculate. The page recalculates every answer. Add every other calculable rule here.
  // Each function receives the input and the language: "en", "fr" or "ar".
  const LATIN = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], ARABIC = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"];
  const shift = (word, by, language) => {
    const alphabet = language === "ar" ? ARABIC : LATIN;
    return [...word].map(c => alphabet.at((alphabet.indexOf(c) + by) % alphabet.length)).join("");
  };
  const COMPUTED = {
    "letter-count": w => w.length,
    "last-letter": w => w.at(-1).toUpperCase(),
    "remove-first": w => w.slice(1),
    "double-plus-one": n => 2 * n + 1,
    "loops": n => [...n].reduce((sum, d) => sum + ({ 0: 1, 6: 1, 8: 2, 9: 1 }[d] ?? 0), 0),
    "next-letter": (w, language) => shift(w, 1, language),
    "binary": n => Number(n).toString(2),
  };
  const MUST_COMPUTE = ["numbers", "letters", "code"];

  const load = name => fetch(`data/${name}.json`, { cache: "no-store" }).then(r => r.json());
  const [machines, en, fr, ar] = await Promise.all(["machines", "en", "fr", "ar"].map(load));
  const languages = { en, fr, ar };
  const errors = [], report = (id, problem) => errors.push(`${id}: ${problem}`);
  let calculated = 0;

  for (const [category, count] of Object.entries(EXPECTED)) {
    const found = machines.filter(m => m.category === category).length;
    if (found !== count) report(category, `${found} machines instead of ${count}`);
  }
  if (new Set(machines.map(m => m.id)).size !== machines.length) report("ids", "some are repeated");

  function checkText(id, language, t) {
    const say = problem => report(`${id} (${language})`, problem);
    if (!t?.rule || !t.fact || t.examples?.length !== 6 || t.proof?.length !== 3) return say("something is missing");
    const inputs = [...t.examples, ...t.proof].map(row => row[0]);
    if (new Set(inputs).size !== 9) say("an input is used twice");
    if (new Set(t.examples.map(row => row[1])).size < 2) say("all examples give the same answer");
    for (const p of t.proof) if (p.length !== 4 || new Set(p.slice(1)).size !== 3) say(`"${p[0]}" needs 3 different options`);
    if (t.fact.length > 110) say("the fact is too long");
    const rule = COMPUTED[id];
    if (!rule) return;
    calculated++;
    for (const [input, output] of [...t.examples, ...t.proof])
      if (String(rule(input, language)) !== output) say(`"${input}" should give ${rule(input, language)}, not ${output}`);
  }
  for (const m of machines) {
    if (![1, 2, 3].includes(m.level)) report(m.id, "level must be 1, 2 or 3");
    for (const [name, data] of Object.entries(languages)) checkText(m.id, name, data.machines[m.id]);
  }
  const allKeys = new Set(Object.values(languages).flatMap(data => Object.keys(data.ui)));
  for (const [name, data] of Object.entries(languages))
    for (const key of allKeys) if (!data.ui[key]) report(`ui (${name})`, `"${key}" is missing`);

  const cell = (t, language) => {
    const [dir, arrow] = language === "ar" ? ["rtl", "←"] : ["ltr", "→"];
    const pair = (a, b) => `<bdi>${a}</bdi> ${arrow} <bdi>${b}</bdi>`;
    return `<td dir="${dir}">${t.examples.map(e => pair(...e)).join("<br>")}</td>
      <td dir="${dir}">${t.proof.map(([i, right, ...wrong]) => `${pair(i, `<b>${right}</b>`)} (${wrong.join(" / ")})`).join("<br>")}<br><i>${t.rule} ${t.fact}</i></td>`;
  };
  sheet.innerHTML = "<tr><th>Machine</th><th colspan=2>English</th><th colspan=2>French</th><th colspan=2>Arabic</th></tr>" + machines.map(m =>
    `<tr><td>${m.id}<br>${m.category} ${m.level}</td>${Object.entries(languages).map(([name, data]) =>
      data.machines[m.id] ? cell(data.machines[m.id], name) : "<td colspan=2>missing</td>").join("")}</tr>`).join("");
  const byHand = machines.filter(m => MUST_COMPUTE.includes(m.category) && !COMPUTED[m.id]).map(m => m.id);
  summary.textContent = (errors.length ? `${errors.length} problems` : `All ${machines.length} machines are correct`)
    + ` · ${calculated / 3} recalculated · check by hand: ${byHand.join(", ") || "none"}`;
  document.getElementById("errors").textContent = errors.join("\n");
</script>
```

## Don't build

Teams writing their own rules, online play, accounts, ads, purchases or statistics.

## Done means

- `check.html` says "All 300 machines are correct", and its "check by hand" list only contains rules that really can't be calculated.
- The blind test is done for all 300 machines, in the three languages.
- Give me two lists to check myself: the facts you are least sure about, and the Arabic letter machines you had to adapt.
- Full games work with 2, 3 and 4 teams, on a phone with touch and on a computer with the keyboard, with no errors in the console.
- These are checked by tests or by actually playing: the points for each example, a full proof, a mistake at each of the 3 proofs, a proof that runs out of time with 3 teams, nobody pressing, two teams pressing at almost the same time, a tie, the pause, and no repeated machine until all have been seen.
- All the screen sizes listed above look right in real screenshots, in English, French and Arabic. French texts are longer and Arabic turns the layout, so check both carefully.
- You tell me how to run it locally (the JSON files need a small local server), open it on my phone and publish it for free on GitHub Pages.
