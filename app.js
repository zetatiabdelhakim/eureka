// app.js: screens, input, and the show. The rules of the game live in game.js.
import { EXAMPLES, PROOFS, TEAM_KEYS, pointsAt, award, leaders, shuffle, question, pickMachines } from "./game.js";
import { sound, enableSound, wakeSound } from "./sound.js";

const LANGUAGES = ["en", "fr", "ar"]; // To add a language: one new file in data/, one more code here.
const SPEEDS = { verySlow: 15, slow: 10, normal: 7, fast: 4 }; // seconds between two examples
const LEVELS = { easy: 1, classic: 2, expert: 3 };
const EMBLEMS = ["moon", "flame", "wave", "key", "palm", "star", "crown", "eye"];
const COLORS = ["ivory", "champagne", "oxblood", "copper", "sapphire", "smoke", "plum", "rose"];
const PROOF_TIME = 10000, LAST_CHANCE = 15000, QUIET_TIME = 400;

const $ = id => document.getElementById(id);
const root = document.documentElement;
const stillness = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Saved choices ---------- */

const saved = {
  language: null, teamCount: 2, machineCount: 11, level: "classic", speed: "normal", sound: "on", seen: [],
  teams: [
    { name: "", emblem: "moon", color: "oxblood" }, { name: "", emblem: "wave", color: "sapphire" },
    { name: "", emblem: "flame", color: "copper" }, { name: "", emblem: "palm", color: "plum" },
  ],
};
try { Object.assign(saved, JSON.parse(localStorage.getItem("eureka"))); } catch { /* play without storage */ }

function save() {
  try { localStorage.setItem("eureka", JSON.stringify(saved)); } catch { /* play without storage */ }
}

/* ---------- Texts ---------- */

const load = name => fetch(`data/${name}.json`).then(response => response.json());
const [machines, ...files] = await Promise.all(["machines", ...LANGUAGES].map(load));
const languages = Object.fromEntries(LANGUAGES.map((code, i) => [code, files[i]]));

const browserLanguage = navigator.language.slice(0, 2);
saved.language ??= LANGUAGES.includes(browserLanguage) ? browserLanguage : "en";
let texts;

const say = key => texts.ui[key];
const isRightToLeft = () => root.dir === "rtl";
const teamName = index => saved.teams[index].name || say(`team_${index}`);

function applyLanguage() {
  if (texts === languages[saved.language]) return;
  texts = languages[saved.language];
  root.lang = saved.language;
  root.dir = say("direction");
  document.title = say("title");
  for (const element of document.querySelectorAll("[data-text]")) element.textContent = say(element.dataset.text);
  for (const element of document.querySelectorAll("[data-label]")) element.ariaLabel = say(element.dataset.label);
  sayWithName($("made-by"), "madeBy", say("author"));
}

function sayWithName(element, key, name) {
  const [before, after] = say(key).split("{name}");
  element.replaceChildren(before, isolated(name), after);
}

/* ---------- Small page helpers ---------- */

function make(tag, className = "", ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children);
  return element;
}

// Every name, number or word is isolated, so Arabic and Latin text never mix up.
// \uFE0E keeps slanted arrows as plain signs: some phones would draw them as emoji.
const isolated = text => make("bdi", "", String(text).replace(/[↖-↙]/g, "$&\uFE0E"));

function drawing(name, className) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<use href="#${name}"/>`;
  return svg;
}

function seal(team) {
  const element = make("span", "seal", drawing(`seal-${team.emblem}`, ""));
  element.dataset.color = team.color;
  return element;
}

// Makes the text of a box smaller until everything fits inside.
function fit(box) {
  box.getAnimations({ subtree: true }).forEach(animation => animation.finish()); // moving rows can't be measured
  let size = 1;
  const parts = [box, ...box.children, ...box.querySelectorAll(".option span")];
  const tooBig = () => parts.some(part => part.scrollWidth > part.clientWidth + 1 || part.scrollHeight > part.clientHeight + 1);
  box.style.setProperty("--fit", size);
  while (size > 0.4 && tooBig()) box.style.setProperty("--fit", size -= 0.04);
}

// A group of radio buttons. "options" is a list of [value, text].
function choice(form, name, label, options, onChange) {
  const group = make("fieldset", "choice", make("legend", "", label));
  for (const [value, text] of options) {
    const input = make("input");
    Object.assign(input, { type: "radio", name: `${form}-${name}`, value, checked: saved[name] === value });
    input.onchange = () => { saved[name] = value; save(); onChange?.(); };
    group.append(make("label", "", input, make("span", "", isolated(text))));
  }
  return group;
}

/* ---------- The machine ---------- */

// Eyes: half-width, height on the face, then lid and bottom of the left eye, lid and bottom of the right eye.
const CLOSED = [4.5, 74, 0, 0, 0, 0], OPEN = [4.5, 74, 6.5, 6.5, 6.5, 6.5], PROUD = [6.5, 73, 0, 6.5, 0, 6.5];
// Mouth: start x and y, middle x, upper lip, lower lip, end x and y. Then the eyes, and where they look (x, y).
const POSES = {
  waiting: [72, 100, 120, 100, 100, 168, 100, ...CLOSED, 0, 0],
  asleep: [98, 101, 120, 105, 105, 142, 101, ...CLOSED, 0, 0],
  peeking: [98, 101, 120, 103, 103, 142, 101, 4.5, 74, 0, 0, 5.5, 6.5, 0, 0],
  hungry: [72, 100, 120, 76, 124, 168, 100, ...OPEN, 0, 0],
  chewing: [90, 101, 120, 98, 98, 150, 101, ...CLOSED, 0, 0],
  tok: [106, 100, 120, 86, 114, 134, 100, ...CLOSED, 0, 0],
  pleased: [86, 100, 120, 105, 105, 154, 100, ...CLOSED, 0, 0],
  proud: [84, 102, 124, 106, 106, 156, 94, ...PROUD, 0, 1],
  startled: [114, 101, 120, 101, 101, 126, 101, 5.4, 73, 8.5, 8.5, 8.5, 8.5, 0, 0],
  nervous: [98, 101, 120, 98, 98, 142, 101, ...OPEN, 0, 0],
  confident: [90, 101, 122, 104, 104, 152, 97, ...PROUD, 0, 0],
  worried1: [100, 100, 120, 100, 100, 140, 100, ...OPEN, 0, 0],
  worried2: [106, 100, 120, 100, 100, 134, 100, ...OPEN, 0, -2],
  worried3: [110, 103, 120, 97, 97, 130, 103, 5.2, 73, 8, 8, 8, 8, 0, -3],
  satisfied: [78, 97, 120, 114, 114, 162, 97, ...PROUD, 0, 1],
  sighing: [104, 104, 120, 101, 101, 136, 104, 6.5, 73, 0, 4, 0, 4, 0, 4],
  beaten: [30, 100, 120, 100, 100, 210, 100, 5, 76, 2, 6.5, 2, 6.5, 0, 5],
};
const BULGE = 15, STRETCH = 16;
const now = [...POSES.asleep, 0, 0], goal = [...now], speed = now.map(() => 0);
let lastFrame = 0;

function drawMachine() {
  const [x0, y0, middle, upper, lower, x1, y1, width, eyeY, leftLid, leftEnd, rightLid, rightEnd, lookX, lookY, bulge, stretch] = now;
  const left = 30 - stretch, right = 210 + stretch;
  const side = (x, out, from, to) => `C${x + out} ${from} ${x + out} ${to} ${x} ${to === 84 ? 68 : 116}`;
  $("body").setAttribute("d", `M${left + 34} 34H${right - 34}A34 34 0 0 1 ${right} 68${side(right, bulge, 84, 100)}`
    + `A34 34 0 0 1 ${right - 34} 150H${left + 34}A34 34 0 0 1 ${left} 116${side(left, -bulge, 100, 84)}A34 34 0 0 1 ${left + 34} 34Z`);
  // When the box opens, the mouth stretches with the body and becomes its rim.
  const wide = Math.max(0, (72 - x0) / 42) * stretch;
  $("mouth").setAttribute("d", `M${x0 - wide} ${y0}Q${middle} ${upper} ${x1 + wide} ${y1}Q${middle} ${lower} ${x0 - wide} ${y0}Z`);
  $("lid-rim").setAttribute("d", `M${left} 100H${right}`);
  const eye = (x, lid, end) => {
    const y = eyeY + lookY;
    return `M${x - width} ${y}A${width} ${Math.max(0, lid)} 0 0 1 ${x + width} ${y}A${width} ${Math.max(0, end)} 0 0 1 ${x - width} ${y}Z`;
  };
  $("left-eye").setAttribute("d", eye(100 + lookX, leftLid, leftEnd));
  $("right-eye").setAttribute("d", eye(140 + lookX, rightLid, rightEnd));
}

// Every number moves to its goal like a small spring, so the machine has weight.
function moveMachine(time) {
  const seconds = Math.min((time - lastFrame) / 1000, 0.032);
  lastFrame = time;
  let moving = false;
  for (let i = 0; i < now.length; i++) {
    const [force, brake] = i === BULGE ? [420, 17] : [260, 27];
    speed[i] += ((goal[i] - now[i]) * force - speed[i] * brake) * seconds;
    now[i] += speed[i] * seconds;
    if (Math.abs(speed[i]) + Math.abs(goal[i] - now[i]) > 0.02) moving = true;
  }
  drawMachine();
  if (moving) requestAnimationFrame(moveMachine); else lastFrame = 0;
}

function wakeMachine() {
  if (stillness.matches) { now.splice(0, now.length, ...goal); return drawMachine(); }
  if (!lastFrame) { lastFrame = performance.now(); requestAnimationFrame(moveMachine); }
}

// "at once" is for surprise: the face changes in the same instant.
function pose(name, { look = 0, atOnce = false } = {}) {
  POSES[name].forEach((value, i) => { goal[i] = value; });
  goal[13] += look * (isRightToLeft() ? -1 : 1);
  if (atOnce) for (let i = 0; i < BULGE; i++) { now[i] = goal[i]; speed[i] = 0; }
  $("machine").dataset.pose = name;
  wakeMachine();
}

function gulp() {
  sound.gulp();
  speed[BULGE] += 170;
  wakeMachine();
}

const showLights = count => [...$("lights").children].forEach((light, i) => light.classList.toggle("lit", i < count));

function moveMachineTo(screen) {
  screen.querySelector(".machine-place")?.append($("machine"));
}

// The size of one unit of the machine's drawing, in pixels.
const unit = () => parseFloat(getComputedStyle($("machine").querySelector(".base")).width) / 192;

function mouth() {
  const box = $("machine").querySelector(".base").getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top };
}

const lineDecks = {};
function speak(when, place = $("speech")) {
  const lines = texts.lines.filter(line => line.when === when);
  if (!lineDecks[when]?.length) lineDecks[when] = shuffle(lines.map((_, i) => i));
  place.replaceChildren(make("span", "", lines[lineDecks[when].pop()].say));
}

function fallAsleep() {
  goal[STRETCH] = 0;
  showLights(0);
  pose("asleep");
}

/* ---------- Time: every wait and movement can be paused or stopped ---------- */

function makeClock() {
  const waits = new Set(), movements = new Set();
  let paused = false;

  function start(entry) {
    entry.since = performance.now();
    entry.timer = setTimeout(() => { waits.delete(entry); entry.resolve(); }, entry.left);
  }

  function wait(milliseconds) {
    return new Promise(resolve => {
      const entry = { left: milliseconds, resolve };
      waits.add(entry);
      if (!paused) start(entry);
    });
  }

  function move(element, frames, duration, easing = "cubic-bezier(.3,0,.2,1)") {
    const movement = element.animate(frames, { duration, easing, fill: "forwards" });
    movements.add(movement);
    movement.finished.then(() => movements.delete(movement), () => movements.delete(movement));
    return wait(duration);
  }

  function pause() {
    paused = true;
    for (const entry of waits) { clearTimeout(entry.timer); entry.left -= performance.now() - entry.since; }
    for (const movement of movements) movement.pause();
  }

  function resume() {
    paused = false;
    waits.forEach(start);
    for (const movement of movements) if (movement.playState === "paused") movement.play();
  }

  // Everything stays where it is, and whoever was waiting never continues: this is how a round is interrupted.
  function stop() {
    for (const entry of waits) clearTimeout(entry.timer);
    for (const movement of movements) movement.pause();
    waits.clear();
    movements.clear();
    paused = false;
  }

  return { wait, move, pause, resume, stop };
}

// The Rules page has its own clock, so the machine can play there while a game is paused.
const gameTime = makeClock(), demoTime = makeClock();
let time = gameTime;
const wait = milliseconds => time.wait(milliseconds);
const move = (...movement) => time.move(...movement);

// Changes the page, then lets the elements slide from their old place to the new one.
function glide(elements, change) {
  const before = new Map(elements.map(element => [element, element.getBoundingClientRect()]));
  change();
  if (stillness.matches) return;
  for (const [element, old] of before) {
    const box = element.getBoundingClientRect();
    const x = old.left + old.width / 2 - box.left - box.width / 2, y = old.top - box.top;
    const frames = [{ translate: `${x}px ${y}px`, scale: old.width / box.width }, { translate: "0 0", scale: 1 }];
    if (box.width) element.animate(frames, { duration: 600, easing: "cubic-bezier(.3,0,.1,1)" });
  }
}

/* ---------- Things that fly ---------- */

const center = element => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
const at = ({ x, y }) => ({ translate: `${x}px ${y}px` });

function flyer(original) {
  const box = original.getBoundingClientRect();
  const copy = make("div", "flyer", original.cloneNode(true));
  copy.style.width = `${Math.ceil(box.width) + 1}px`;
  copy.style.fontSize = getComputedStyle(original).fontSize;
  document.querySelector(".screen:not([hidden])").append(copy);
  return copy;
}

const removeFlyersOf = screen => screen.querySelectorAll(".flyer").forEach(element => element.remove());

const smallAsMouth = element => Math.min(1, 62 * unit() / element.offsetWidth, 17 * unit() / element.offsetHeight);

// Takes 1000 ms: the thing travels along the path, enters the mouth, and the mouth closes on it.
async function swallow(thing, path) {
  const small = smallAsMouth(thing);
  pose("hungry");
  await move(thing, [...path.map(point => ({ ...at(point), scale: 1 })), { ...at(mouth()), scale: small }], 850);
  pose("chewing");
  await move(thing, { scale: [small, `${small} 0`] }, 150);
  thing.remove();
  gulp();
}

async function spitOut(thing, target, duration = 450) {
  pose("tok");
  sound.tok();
  const small = smallAsMouth(thing);
  await move(thing, [{ ...at(mouth()), scale: small * 0.6 }, { ...at(target), scale: 1 }], duration, "cubic-bezier(.2,.9,.3,1.12)");
  thing.remove();
}

/* ---------- Pairs ---------- */

// The newest pair: in the game, or in the demonstration of the Rules page.
const newest = () => $("rules").hidden ? $("now") : $("demo-now");
const nowIn = () => newest().querySelector(".in"), nowOut = () => newest().querySelector(".out");

function writeNow(input, output) {
  nowIn().replaceChildren(isolated(input));
  nowOut().replaceChildren(isolated(output));
  newest().className = "";
  fit(newest());
}

const pair = ([input, output]) =>
  make("li", "", make("span", "in", isolated(input)), drawing("arrow", "arrow"), make("span", "out", isolated(output)));

function moveNowToLedger() {
  if (!$("now").dataset.pair) return;
  const row = pair(JSON.parse($("now").dataset.pair));
  delete $("now").dataset.pair;
  $("now").className = "hidden";
  glide([...$("ledger").children], () => { $("ledger").prepend(row); fit($("ledger")); });
  if (!stillness.matches) row.animate([{ opacity: 0, translate: "0 -24px", scale: 1.3 }, { opacity: 1, translate: "0 0", scale: 1 }], { duration: 500, easing: "ease-out" });
}

// Beside the machine at the height of its mouth, on the side where words come in (-1) or go out (1).
function beside(side, distance) {
  const direction = isRightToLeft() ? -side : side, from = mouth();
  return { x: from.x + direction * distance, y: from.y };
}

const FEED_TIME = 1600;
async function feed([input, output]) {
  moveNowToLedger();
  writeNow(input, output);
  $("now").className = "hidden";
  const word = flyer(nowIn().firstChild);
  await swallow(word, [beside(-1, innerWidth / 2 + word.offsetWidth), beside(-1, Math.min(innerWidth * 0.32, 100 * unit() + word.offsetWidth / 2))]);
  await wait(FEED_TIME - 1000);
  $("now").dataset.pair = JSON.stringify([input, output]);
  letOut().then(rest);
}

async function letOut() {
  newest().className = "asked";
  await spitOut(flyer(nowOut().firstChild), center(nowOut()));
  newest().className = "";
  pose("pleased");
  await wait(500);
}

/* ---------- One round ---------- */

let game;
const phase = name => { $("game").dataset.phase = name; };
const currentMachine = () => texts.machines[game.queue[game.index].id];
const plaque = index => $("buttons").children[index];
const isLastMachine = () => game.index === game.queue.length - 1;
const rest = () => pose(isLastMachine() ? "nervous" : "waiting");

// The end of a list can have two neighbors of the same category. Then we draw again, if another order is possible.
function drawMachines() {
  const draw = () => pickMachines(machines, { count: saved.machineCount, maxLevel: LEVELS[saved.level], seen: saved.seen });
  const hasTwins = queue => queue.some((machine, i) => machine.category === queue[i - 1]?.category);
  let queue = draw();
  for (let tries = 0; tries < 50 && hasTwins(queue); tries++) queue = draw();
  return queue;
}

function startGame() {
  wakeSound();
  keepScreenAwake();
  const queue = drawMachines();
  const scores = Array(saved.teamCount).fill(0);
  game = { queue, length: queue.length, index: 0, scores, players: [...scores.keys()], swallowed: null, best: null, comebacks: [] };
  gameTime.stop();
  show("game");
  playMachine();
}

function resetStage() {
  applyLanguage();
  Object.assign(game, { step: "waiting", shown: 0, team: null });
  phase("examples");
  removeFlyersOf($("game"));
  for (const id of ["ledger", "challenger", "speech", "options", "answers", "fact"]) $(id).replaceChildren();
  delete $("now").dataset.pair;
  $("now").className = "hidden";
  $("game").classList.remove("ready", "dark");
  $("game").classList.toggle("last", isLastMachine());
  $("count").replaceChildren(isolated(game.index < game.length ? `${game.index + 1} / ${game.length}` : say("tieBreak")));
  goal[STRETCH] = 0;
  showLights(EXAMPLES);
  drawPlaques();
}

async function playMachine() {
  resetStage();
  rest();
  await wait(700);
  await giveBackAvatar();
  if (isLastMachine()) await openLastMachine();
  const { examples } = currentMachine();
  const smugAfter = Math.random() < 0.5 ? 2 : 3;
  for (const example of examples) {
    if (game.shown) await wait(SPEEDS[saved.speed] * 1000 - FEED_TIME);
    await feed(example);
    game.shown++;
    game.step = "listening";
    $("game").classList.add("ready");
    showLights(pointsAt(game.shown));
    if (game.shown === smugAfter && !isLastMachine()) enjoyConfusion();
  }
  await wait(LAST_CHANCE);
  nobodyAnswered();
}

async function giveBackAvatar() {
  if (game.swallowed === null) return;
  const target = plaque(game.swallowed).querySelector(".seal");
  pose("chewing");
  await wait(400);
  await spitOut(flyer(target), center(target), 650);
  plaque(game.swallowed).classList.remove("eaten");
  game.swallowed = null;
  rest();
  await wait(400);
}

// The room is darker, the lights come back one by one, and the machine says that everything is fine.
async function openLastMachine() {
  showLights(0);
  speak(game.index < game.length ? "last" : "tie");
  for (let count = 1; count <= EXAMPLES; count++) {
    await wait(220);
    showLights(count);
    sound.tick();
  }
  await wait(1100);
}

async function enjoyConfusion() {
  await wait(1000);
  pose("proud");
  speak("waiting");
  await wait(1350);
  rest();
}

// The first press wins. Everything stops in the same instant.
async function press(team) {
  if (game.step !== "listening" || !game.players.includes(team)) return;
  game.step = "silence";
  game.team = team;
  quietUntil = performance.now() + QUIET_TIME;
  gameTime.stop();
  pose("startled", { atOnce: true });
  sound.team(team);
  $("speech").replaceChildren();
  $("game").classList.add("dark");
  plaque(team).classList.add("pressed");
  await wait(1000);
  removeFlyersOf($("game"));
  moveNowToLedger();
  await faceTheMachine(team);
  ask(0);
}

async function faceTheMachine(team) {
  const button = plaque(team).querySelector(".seal"), avatar = seal(saved.teams[team]);
  const start = center(button), size = button.offsetWidth;
  $("challenger").replaceChildren(avatar, make("span", "marks", ...Array.from({ length: PROOFS }, () => make("i"))));
  glide([$("machine")], () => { phase("proof"); fit($("ledger")); });
  const end = center(avatar);
  pose("confident", { look: -5 });
  await move(avatar, [
    { translate: `${start.x - end.x}px ${start.y - end.y}px`, scale: size / avatar.offsetWidth },
    { translate: "0 0", scale: 1 },
  ], 650);
}

async function ask(number) {
  const proof = currentMachine().proof[number], { input, options, rightIndex } = question(proof);
  Object.assign(game, { number, rightIndex, answer: proof[1] });
  writeNow(input, "?");
  $("now").className = "question";
  $("options").replaceChildren(...options.map(optionButton));
  fit($("options"));
  fit($("ledger")); // the question may leave less room for the pairs
  game.step = "answering";
  await move($("time").firstElementChild, { scale: ["1 1", "0 1"] }, PROOF_TIME, "linear");
  mistake();
}

function optionButton(text, index) {
  const button = make("button", "option", make("span", "", isolated(text)));
  button.dir = root.dir;
  button.onclick = () => choose(index);
  return button;
}

async function choose(index) {
  if (game.step !== "answering") return;
  game.step = "checking";
  gameTime.stop();
  const buttons = [...$("options").children];
  buttons[index].classList.add("chosen");
  await wait(350);
  if (index !== game.rightIndex) { buttons[index].classList.add("wrong"); return mistake(); }
  buttons[index].classList.add("right");
  await rightAnswer();
  if (game.number + 1 < PROOFS) ask(game.number + 1); else win();
}

async function rightAnswer() {
  const word = flyer(nowIn().firstChild), start = center(nowIn());
  $("now").className = "hidden";
  await swallow(word, [start]);
  await wait(250);
  writeNow(nowIn().textContent, game.answer);
  sound.proof(game.number);
  $("challenger").querySelectorAll(".marks i")[game.number].classList.add("done");
  await letOut();
  pose(`worried${game.number + 1}`, { look: -4 });
  if (game.number === 1) speak("proof");
  await wait(700);
}

async function win() {
  await wait(700);
  finish(true, "beaten");
}

async function mistake() {
  game.step = "checking";
  $("options").children[game.rightIndex].classList.add("right");
  pose("confident", { look: -5 });
  await wait(700);
  const avatar = $("challenger").querySelector(".seal"), bite = flyer(avatar);
  avatar.classList.add("gone");
  await swallow(bite, [center(avatar)]);
  game.swallowed = game.team;
  await wait(350);
  pose("satisfied");
  speak("wrong");
  await wait(1700);
  finish(false);
}

async function nobodyAnswered() {
  game.step = "checking";
  sound.sigh();
  pose("sighing");
  speak("nobody");
  await wait(1900);
  finish(null);
}

/* ---------- The box opens ---------- */

async function finish(isRight, line) {
  game.step = "opening";
  const { rule, proof, fact } = currentMachine(), id = game.queue[game.index].id;
  if (isRight !== null) givePoints(isRight);
  remember(id);

  $("rule").textContent = rule;
  $("answers").replaceChildren(...proof.map(pair));
  $("fact").textContent = fact;
  $("speech").replaceChildren();
  glide([$("machine")], () => { phase("rule"); drawPlaques(); });
  openBox();
  if (line) speak(line);
  await wait(400);
  $("game").classList.add("open");
  $("game").classList.remove("dark");
  sound.lid();
  await wait(1000);
  updateScores();
  game.step = "rule";
  $("next").focus({ preventScroll: true });
}

// In a tie-break, only the tied teams play, so only they can win points.
function givePoints(isRight) {
  const scores = award(game.players.map(team => game.scores[team]), game.players.indexOf(game.team), pointsAt(game.shown), isRight);
  game.players.forEach((team, i) => { game.scores[team] = scores[i]; });
  if (isRight && !(game.best?.examples <= game.shown)) game.best = { team: game.team, examples: game.shown };
}

const isAllowed = machine => machine.level <= LEVELS[saved.level];

// Once all the machines of this level have been seen, they are new again, except those that already came back in this game.
function remember(id) {
  if (saved.seen.includes(id)) game.comebacks.push(id); else saved.seen.push(id);
  const level = machines.filter(isAllowed).map(machine => machine.id);
  if (level.every(id => saved.seen.includes(id))) saved.seen = saved.seen.filter(id => !level.includes(id) || game.comebacks.includes(id));
  save();
}

// The box becomes as wide as the screen allows, then its two halves separate.
function openBox() {
  const wanted = parseFloat(getComputedStyle($("game")).getPropertyValue("--box"));
  goal[STRETCH] = Math.max(0, (wanted / unit() - 180) / 2);
  $("machine").style.setProperty("--stretch", goal[STRETCH]);
  pose("beaten");
  fit($("rule"));
  fit($("verdict"));
}

async function nextMachine() {
  if (game.step !== "rule") return;
  game.step = "closing";
  $("game").classList.remove("open");
  goal[STRETCH] = 0;
  sound.tok();
  await wait(450);
  game.index++;
  if (game.index < game.queue.length || addTieBreak()) glide([$("machine")], playMachine); else showResult();
}

// Teams tied for first place play one more machine: a new one, and from another category when possible.
function addTieBreak() {
  game.players = leaders(game.scores);
  if (game.players.length === 1) return false;
  const allowed = machines.filter(isAllowed), notPlayed = allowed.filter(machine => !game.queue.includes(machine));
  const notSeen = notPlayed.filter(machine => !saved.seen.includes(machine.id));
  const left = [notSeen, notPlayed, allowed].find(list => list.length);
  const different = left.filter(machine => machine.category !== game.queue.at(-1).category);
  game.queue.push(shuffle(different.length ? different : left)[0]);
  return true;
}

/* ---------- Result ---------- */

async function showResult() {
  applyLanguage();
  removeFlyersOf($("result"));
  const [winner] = leaders(game.scores), medal = seal(saved.teams[winner]), name = make("h2");
  sayWithName(name, "winner", teamName(winner));
  $("winner").replaceChildren(medal, name);
  const order = [...game.scores.keys()].sort((a, b) => game.scores[b] - game.scores[a]);
  $("ranking").replaceChildren(...order.map(index => make("li", "", ...teamParts(index), make("span", "score", `${game.scores[index]}`))));
  $("best").replaceChildren(...bestEureka());
  $("last-line").replaceChildren();
  show("result");
  $("play-again").focus({ preventScroll: true });
  showLights(EXAMPLES);
  medal.classList.add("gone");
  pose("chewing");
  await wait(900);
  await spitOut(flyer(medal), center(medal), 700);
  medal.classList.remove("gone");
  pose("proud");
  speak("end", $("last-line"));
}

// The team that solved a machine with the fewest examples.
function bestEureka() {
  if (!game.best) return [];
  const { team, examples } = game.best;
  return [make("span", "", say("bestEureka")), make("span", "best-team", ...teamParts(team)), make("span", "", say(`after_${examples}`))];
}

/* ---------- Team plaques ---------- */

const teamParts = index => [seal(saved.teams[index]), make("span", "team-name", isolated(teamName(index)))];

function drawPlaques() {
  $("buttons").dataset.count = game.scores.length;
  $("buttons").replaceChildren(...game.scores.map((score, index) => {
    const previous = $("buttons").children[index]?.querySelector(".score")?.textContent;
    const button = make("button", "plaque",
      ...teamParts(index),
      make("span", "score", previous && $("game").dataset.phase === "rule" ? previous : `${score}`));
    button.dir = root.dir;
    button.disabled = !game.players.includes(index);
    button.classList.toggle("eaten", game.swallowed === index);
    button.onpointerdown = event => { if (event.button === 0) press(index); };
    button.onclick = () => press(index);
    return button;
  }));
}

// The number turns like a part of a watch.
function updateScores() {
  game.scores.forEach((score, index) => {
    const place = plaque(index).querySelector(".score"), old = place.textContent;
    if (old === `${score}`) return;
    place.replaceChildren(make("span", "leaving", old), make("span", "arriving", `${score}`));
    sound.tick();
    setTimeout(() => { place.textContent = score; }, 700);
  });
}

/* ---------- Screens ---------- */

const trail = []; // the screens to come back to

function go(id) {
  trail.push(document.querySelector(".screen:not([hidden])").id);
  show(id);
}
const goBack = () => show(trail.pop() ?? "home", -1);

// "forward" is 1 to go deeper and -1 to come back. The movement follows the reading direction.
function show(id, forward = 1) {
  if (!$("rules").hidden) stopDemo();
  for (const screen of document.querySelectorAll(".screen")) screen.hidden = screen.id !== id;
  const from = 28 * forward * (isRightToLeft() ? -1 : 1);
  $(id).animate([{ opacity: 0, translate: stillness.matches ? "0" : `${from}px` }, { opacity: 1, translate: "0" }], { duration: 380, easing: "ease-out" });
  moveMachineTo($(id));
  if (id === "home") openHome();
  if (id === "settings") drawSettings();
  if (id === "teams") drawTeams();
  if (id === "rules") openRules();
  if (id === "pause") fallAsleep();
}

function openHome() {
  game = null;
  trail.length = 0;
  gameTime.stop();
  removeFlyersOf($("game"));
  applyLanguage();
  $("game").classList.remove("open", "dark");
  $("home-teams").replaceChildren(...teamLinks());
  fallAsleep();
}

// The teams of the next game. Touching one opens the Teams screen.
const teamLinks = () => saved.teams.slice(0, saved.teamCount).map((_, index) => {
  const button = make("button", "team-link", ...teamParts(index));
  button.ariaLabel = say("changeTeam").replace("{name}", teamName(index));
  button.onclick = () => { editedTeam = index; go("teams"); };
  return button;
});

function drawSettings() {
  const named = keys => keys.map(key => [key, say(key)]);
  $("game-choices").hidden = Boolean(game); // these choices are for the next game
  $("game-choices").replaceChildren(
    choice("settings", "teamCount", say("teamCount"), [2, 3, 4].map(n => [n, `${n}`]), () => redrawSettings("teamCount")),
    choice("settings", "machineCount", say("machineCount"), [11, 17, 23].map(n => [n, `${n}`])),
    choice("settings", "level", say("level"), named(Object.keys(LEVELS))),
  );
  $("settings-choices").replaceChildren(
    choice("settings", "language", say("language"), LANGUAGES.map(code => [code, languages[code].ui.languageName]), changeLanguage),
    choice("settings", "speed", say("speed"), named(Object.keys(SPEEDS))),
    choice("settings", "sound", say("sound"), named(["on", "off"]), () => enableSound(saved.sound === "on")),
  );
  $("forgotten").textContent = "";
}

// During a machine, the new language waits for the next one.
function changeLanguage() {
  if (game) return;
  applyLanguage();
  redrawSettings("language");
}

function redrawSettings(name) {
  drawSettings();
  document.querySelector(`[name=settings-${name}]:checked`).focus();
}

/* ---------- Rules ---------- */

const RULES = 6;

function openRules() {
  $("rule-list").replaceChildren(...Array.from({ length: RULES }, (_, i) =>
    make("li", "", drawing(`rule-${i + 1}`, "rule-icon"), make("span", "", say(`rule_${i + 1}`)))));
  $("rule-keys").replaceChildren(make("h3", "", say("teamKeys")), drawTeamKeys(), drawOtherKeys());
  $("rules").querySelector(".page-body").scrollTop = 0;
  enableSound(false); // the demonstration is silent
  time = demoTime;
  playDemo();
}

function stopDemo() {
  demoTime.stop();
  time = gameTime;
  removeFlyersOf($("rules"));
  enableSound(saved.sound === "on");
}

const keyCap = name => make("kbd", "", isolated(name));
const likeKeyboard = element => Object.assign(element, { dir: "ltr" }); // a keyboard never turns

function drawTeamKeys() {
  const keys = TEAM_KEYS[game?.scores.length ?? saved.teamCount];
  return likeKeyboard(make("ul", "team-keys", ...keys.map((code, index) => make("li", "", ...teamParts(index), keyCap(code.slice(3))))));
}

const drawOtherKeys = () => make("ul", "other-keys",
  make("li", "", likeKeyboard(make("span", "answer-keys", ...["1", "2", "3"].map(keyCap))), say("answerKeys")),
  make("li", "", keyCap(say("keyEnter")), say("next")),
  make("li", "", keyCap(say("keyEscape")), say("pause")));

// The machine plays alone: two examples, a question, then "Eureka!".
async function playDemo() {
  const [first, second, [input, answer]] = texts.demo;
  for (;;) {
    $("demo-line").replaceChildren();
    $("demo-now").className = "hidden";
    showLights(EXAMPLES);
    pose("waiting");
    await wait(900);
    for (const [index, example] of [first, second].entries()) {
      await transform(...example);
      showLights(pointsAt(index + 1));
      pose("waiting");
      await wait(1700);
    }
    writeNow(input, "?");
    $("demo-now").className = "question";
    pose("confident");
    await wait(1800);
    pose("startled", { atOnce: true });
    $("demo-line").replaceChildren(make("span", "", say("cry")));
    await wait(1300);
    await transform(input, answer);
    pose("worried3");
    await wait(2300);
  }
}

async function transform(input, output) {
  writeNow(input, output);
  $("demo-now").className = "asked";
  await wait(500);
  const word = flyer(nowIn().firstChild), start = center(nowIn().firstChild);
  $("demo-now").className = "hidden";
  await swallow(word, [start]);
  await wait(500);
  await letOut();
}

/* ---------- Teams screen ---------- */

let editedTeam = 0;

function drawTeams() {
  const team = saved.teams[editedTeam];
  $("team-tabs").replaceChildren(...saved.teams.slice(0, saved.teamCount).map((_, index) => {
    const tab = make("button", "team-link", ...teamParts(index));
    tab.ariaPressed = index === editedTeam;
    tab.onclick = () => { editedTeam = index; drawTeams(); };
    return tab;
  }));
  $("team-name").value = team.name;
  $("team-name").placeholder = say(`team_${editedTeam}`);
  $("emblems").replaceChildren(...EMBLEMS.map(name => picker(team, "emblem", name, drawing(`seal-${name}`, ""))));
  $("colors").replaceChildren(...COLORS.map(name => picker(team, "color", name)));
}

function picker(team, property, value, ...content) {
  const button = make("button", `pick ${property}`, ...content);
  const owner = saved.teams.find(other => other[property] === value);
  const isTaken = owner && owner !== team && saved.teams.indexOf(owner) < saved.teamCount;
  Object.assign(button, { ariaLabel: say(`${property}_${value}`), ariaPressed: owner === team, disabled: isTaken });
  if (property === "color") button.dataset.color = value;
  button.onclick = () => {
    if (owner && owner !== team) owner[property] = team[property]; // a team that isn't playing swaps with us
    team[property] = value;
    save();
    drawTeams();
    document.querySelector(`#team-editor .pick.${property}[aria-pressed=true]`).focus();
  };
  return button;
}

/* ---------- Pause ---------- */

function pauseGame() {
  if (!game || $("game").hidden) return;
  gameTime.pause();
  game.poseBefore = $("machine").dataset.pose;
  game.lightsBefore = $("lights").querySelectorAll(".lit").length;
  show("pause");
  $("continue").focus();
}

function resumeGame() {
  show("game", -1);
  pose(game.poseBefore);
  showLights(game.lightsBefore);
  if (game.step === "rule") $("next").focus({ preventScroll: true });
  refit();
  gameTime.resume();
}

/* ---------- Input ---------- */

let quietUntil = 0;

// Just after a team presses, nothing else counts. A key that is held down counts once.
function filterInput(event) {
  if (performance.now() < quietUntil || (event.repeat && !event.target.matches("input"))) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
for (const type of ["pointerdown", "click", "keydown"]) addEventListener(type, filterInput, { capture: true });

addEventListener("pointerdown", wakeSound);
addEventListener("keydown", wakeSound);
addEventListener("keydown", event => {
  if (event.target.matches("input:not([type=radio])")) return;
  if (event.code === "Escape") return pressEscape();
  if (!game || $("game").hidden) return;
  const team = TEAM_KEYS[game.scores.length].indexOf(event.code), option = event.code.match(/^(?:Digit|Numpad)([123])$/);
  if (team >= 0) press(team);
  if (option) choose(option[1] - 1);
  if (/^(Numpad)?Enter$/.test(event.code) && !event.target.closest("button")) nextMachine();
});

function pressEscape() {
  if (!$("game").hidden) pauseGame();
  else if (!$("pause").hidden) resumeGame();
  else if ($("home").hidden) goBack();
}

for (const button of document.querySelectorAll("[data-go]")) button.onclick = () => {
  if (button.dataset.go === "back") goBack(); else go(button.dataset.go);
};
$("play").onclick = $("play-again").onclick = startGame;
$("next").onclick = nextMachine;
$("pause-button").onclick = pauseGame;
$("continue").onclick = resumeGame;
$("quit").onclick = () => show("home", -1);
$("forget").onclick = () => { saved.seen = []; save(); $("forgotten").textContent = say("forgotten"); };
$("team-name").oninput = event => {
  saved.teams[editedTeam].name = event.target.value.trim();
  save();
  $("team-tabs").children[editedTeam].querySelector("bdi").textContent = teamName(editedTeam);
};
$("fullscreen").hidden = !document.fullscreenEnabled;
$("fullscreen").onclick = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();

// On Home, the sleeping machine opens one eye when someone touches it.
let peek;
$("machine").onpointerenter = () => {
  if ($("home").hidden) return;
  pose("peeking");
  clearTimeout(peek);
  peek = setTimeout(() => { if (!$("home").hidden) pose("asleep"); }, 1600);
};

/* ---------- Around the game ---------- */

async function keepScreenAwake() {
  try { await navigator.wakeLock?.request("screen"); } catch { /* the screen may turn off */ }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame(); else if (game) keepScreenAwake();
});

function refit() {
  if (!game || $("game").hidden) return;
  if ($("game").dataset.phase === "rule") return openBox();
  for (const id of ["now", "ledger", "options"]) fit($(id));
}
addEventListener("resize", refit);

function playIntro() {
  const end = () => { $("intro").remove(); removeEventListener("pointerdown", end); removeEventListener("keydown", end); };
  if (stillness.matches) return end();
  addEventListener("pointerdown", end);
  addEventListener("keydown", end);
  $("intro").addEventListener("animationend", event => { if (event.target === $("intro")) end(); });
  $("intro").classList.add("play");
}

$("lights").innerHTML = [82.5, 97.5, 112.5, 127.5, 142.5, 157.5]
  .map(x => `<g><circle class="glow" cx="${x}" cy="134" r="7"/><circle cx="${x}" cy="134" r="2.600"/></g>`).join("");
enableSound(saved.sound === "on");
drawMachine();
show("home");
playIntro();
document.fonts.ready.then(refit);
navigator.serviceWorker?.register("sw.js"); // the game also works offline
