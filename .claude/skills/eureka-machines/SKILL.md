---
name: eureka-machines
description: How to write and check the machines (examples, proofs, rule, fact) of EUREKA in English, French and Arabic. Use before adding or changing anything in data/*.json.
---

# Writing EUREKA machines

`eureka-prompt.md` holds the list of 300 ideas, the 20 finished samples that set the quality, and the special Arabic letter rules. Read its parts "How to make a good machine", "Letter machines in Arabic" and "How to write the texts" before each group.

## A good machine
- One idea, one sentence. No "and" or "except", unless it is a level 3 numbers rule.
- Examples 1 and 2 suggest another rule. Example 3 or 4 breaks it. By example 6 a good team is sure.
- Before writing the proofs, list every other simple rule that fits all 6 examples. If there is one, change an example. At least one proof must be wrong for the most tempting other rule.
- Exactly one option is right, with no discussion. The wrong options are the answers of the rule people wrongly imagine.
- The 9 inputs are all different. Inputs and outputs stay under 24 characters whenever possible. Outputs need no spelling or long reading.
- If there are only two or three possible answers, show each of them in the first 4 examples.
- Level 1 uses only common words.
- Letter rules: no accents, hyphens, spaces or œ, and each language has its own words.
- Nothing that changes with time, no disputed borders or places, no alcohol, violence, politics, religion or jokes about bodies.

## Texts
- `rule`: one short sentence starting with "It…", « Elle… » or a feminine present verb («تعدّ…»).
- `fact`: one surprising and true thing, at most 110 characters. If you aren't sure of it, choose another one.
- Each language sounds natural by itself. If an example only works in one language, use another in the others.
- French: correct accents and œ, and a non-breaking space before ? ! : ;
- Arabic: simple Modern Standard Arabic, correct hamzas and agreement, digits 0 to 9, punctuation ، ؛ ؟. No Darija and no Tamazight words.

## Arabic letters
- Count written letters only. Short vowels, shadda and tanwin don't count. ة and ء count as one letter each.
- Order: ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي. For rules about this order, avoid أ إ آ ء ؤ ئ ى ة.
- Show a single letter isolated. Let a series of letters join normally. Prefer answers that are real words.
- Some ids have their own Arabic version: see the table in `eureka-prompt.md`.

## After each group of 20
1. Add a function to `COMPUTED` in `check.html` for every rule that can be calculated, then open the page and fix every problem.
2. Blind test in each language: a fresh subagent gets only the examples, one at a time, then answers the 3 proofs. Rule found after 1 example: too easy. Failed after 6, or another rule fits: unfair. Fix it.
