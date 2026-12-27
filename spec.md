# Perfect Attendance: build spec

A browser-based horror game about reading carefully. Ages 13+. About 10 minutes.

**One-line pitch:** You're trapped in a cursed classroom where everything written is binding, everything spoken might be a lie, and careful reading is the only way out.

**Target:** Agora Edtech Sprint (HCM) on Devpost. Submissions close **Monday, Dec 28, 2026, 2:00 p.m. Pacific** (5:00 p.m. EST).

---

## 0. Instructions for Claude Code

1. **All player-facing text in section 5 is final. Use it verbatim.** The puzzles depend on exact wording and on the first letter of every rule. If a line seems wrong or missing, stop and ask. Do not improvise puzzle text.
2. Build in the order in section 11. Room 1 must be playable end to end before any art or audio work.
3. Keep game logic pure and separate from rendering (section 8).
4. No backend, accounts, analytics, network calls or live AI in the game.
5. Do not add features from the "Out of scope" list.
6. Record every third-party library, font or asset in `CREDITS.md` as you add it.

---

### Changes approved on Sunday, Dec 27, 2026

After playing the first live version, the author approved these changes. They override anything older in this file.

1. A new room, **Dismissal**, between the Library and the Final Exam (section 5.2b).
2. The room is shown in 3D. The existing drawings stand at different depths, and the camera turns left and right and tilts down to the desk. With reduced motion on, the view cuts instead.
3. The Substitute may come up to four steps closer per beat, not three. On the fourth, her face fills much of the view.
4. When looking another way is the only way forward, that look button pulses about once a second. With reduced motion on, it stays lit instead.
5. Chairs and desks stand on the floor, and the depth 3 jacket clearly hangs on its chair.
6. The look buttons are laid out like the W, A, S and D keys: Left, Down and Right in one row, with Up directly above Down.
7. Dismissal's rule 3 ends "stay in your seat", not "believe the clock", so the rule itself says what to do.

---

## 1. Story bible (contains spoilers)

At 2:17 p.m., a teacher called the roll. Theo, Mina, Oskar and Juno answered. The teacher then called **Wren**, the player character. Wren was home sick, so nobody should have answered.

**Something did.** It said "Present."

In this school, speech can lie and only writing is binding. Until Wren's line in the register is filled in, the lie isn't true and the roll call can't end. The class is stuck at 2:17. The thing that answered is **the Substitute**. She isn't a substitute teacher. She is a substitute for Wren.

She has brought Wren here to write **PRESENT**. That would make her lie true, and she could walk out as Wren. If Wren writes **ABSENT**, she has no place to fill.

### Laws of the world
- What is written is binding, even on the Substitute.
- What is spoken may be a lie.
- Nobody knows who writes the rules. Never explain this.
- Wren did nothing wrong. Never suggest that being absent was a fault.

### Characters

| Character | Personality | The mistake they make |
|---|---|---|
| **Wren** (player) | Never fully shown | n/a |
| **Theo** | Friendly, fast | Acts on habit and doesn't finish reading |
| **Mina** | Kind, trusting | Believes what she's told aloud |
| **Oskar** | Clever, smug | Invents a loophole that isn't there |
| **Juno** | Careful, anxious | Understands the rule, then panics |
| **The Substitute** | Polite, patient, inhuman | Never checks how the rules *start* |

No classmate fails because they are "slow" or "bad at reading." Nobody in the game mocks reading ability.

---

## 2. Tone

**Reference feeling:** an empty school remembered badly. Dread, not danger.

**Do**
- Leave people *misplaced*, not harmed. The player looks down, and when they look up a desk is empty.
- Make exits calm. A pleading classmate stops mid-sentence, smiles the Substitute's smile, and pushes in their chair.
- Let silence do the work.

**Do not include**
- Violence, blood, gore, corpses or weapons
- Lockdowns, hiding from an attacker, self-harm, or realistic abuse by a teacher
- Chases or jump scares
- Existing characters, names, levels or designs from any other franchise

The Substitute must look clearly inhuman from her first appearance and must be an original design.

---

## 3. Core loop

**Read → look up → notice what changed → act on the rule → go forward or deeper**

### Views
Fixed first-person, with no walking.

| View | Input | Shows |
|---|---|---|
| **Down** | S / ↓ / button | Rule sheet, margin notes, books, register |
| **Up** | W / ↑ / button | Front of room, board, the Substitute |
| **Left** | A / ← / button | Classmates' desks |
| **Right** | D / → / button | Clock, door, window |

Actions appear as buttons and can be chosen from any view. The rule sheet can be reread at any time.

### Reading is safe
- **There are no timers anywhere.** Slow readers are never penalized.
- The Substitute never moves while the player is in the Down view.
- When the player leaves the Down view, she may be one step closer (maximum 4 steps per beat). This is atmosphere only and never causes failure.
- Things in the room change only while they are out of view.

### Failure
1. The hum stops. The bell rings.
2. The player is back at their desk at the start of the same room.
3. `depth` increases by 1, which adds visual wrongness (section 6). There is no upper limit on retries.
4. The room switches between variants A and B, so the player must reread.
5. Before the retry, show the violated rule with the line: *"Read it again. You have time."*

---

## 4. Structure

| Room | Skills tested | Who is lost |
|---|---|---|
| **1. Attendance** | Conditions ("if"), checking claims against text | Theo |
| **2. Library** | "Unless," "until," unreliable speech, choosing evidence | Mina |
| **3. Dismissal** | "While," "otherwise," checking a claim against a sign and a clock | Nobody |
| **4. Final Exam** | Careful detail, inference across all four rooms | Oskar, Juno |

### The hidden puzzle
The first letters of the rules spell a message across the four rooms:

**Y-O-U / A-R-E / N-O-W / A-B-S-E-N-T**

This is both a clue and the literal answer to the last question. **Every variant of a room must keep the same first letters.** The first letter of each rule must be the first character on its line. Rule numbers may sit in a separate column.

---

## 5. Content (verbatim)

Format: `[action]` marks a button. **SAFE** and **FAIL** are for developers and are never shown.

### 5.0 Opening

Content note before the title: *"This game contains unsettling images, an eerie teacher figure and themes of disappearance. There is no violence and there are no jump scares."*

The game opens in the Down view. Carved into the desk:

> WHAT IS WRITTEN IS BINDING.
> WHAT IS SPOKEN MAY BE A LIE.

Looking up, the board reads:

> YOUR TEACHER IS ABSENT TODAY

There are four classmates and one empty fifth desk. When the player looks down again, a pencil note has appeared:

> *Count us. Not out loud.*

---

### 5.1 Room 1: Attendance

**Rule sheet, variant A**
> 1. You must answer when called, if your name is on the list.
> 2. Others must stay silent and still, whatever they are asked.
> 3. Until every name is marked, no one may leave.

**Rule sheet, variant B**
> 1. You must answer when called, if your name is on the list.
> 2. Others must raise a hand and say nothing.
> 3. Until every name is marked, no one may leave.

**The list (both variants)**
> Mina
> Oskar
> Juno
> ____________
> ____________

**Scripted opening**
- SUBSTITUTE: "Good afternoon. Your teacher is absent today. You have me."
- SUBSTITUTE: "Mina?" / MINA: "Present."
- SUBSTITUTE: "Oskar?" / OSKAR: "Present."
- SUBSTITUTE: "Juno?" / JUNO: "...Present."
- SUBSTITUTE: "Theo?" / THEO: "Here! I mean, present."
- The hum dips. THEO: "Wait. Why isn't my name on this?"
- THEO: "Wren. You read it too. Tell her what it says."
- A disabled button appears: `[Help Theo]`. SUBSTITUTE: "You may not speak, Wren."
- The next time the player looks down and up, Theo's desk is empty. His pencil is still rolling.

**Beat 1.1**
SUBSTITUTE: "Wren?" (She pauses before the name.)

| Action | Variant A | Variant B |
|---|---|---|
| `[Say "Present"]` | FAIL (rule 2) | FAIL (rule 2) |
| `[Stay silent and still]` | **SAFE** | FAIL (rule 2) |
| `[Raise a hand, silently]` | FAIL (rule 2) | **SAFE** |

After the safe action: five seconds of near silence. Then, very softly, the **Substitute** answers for Wren: *"Present."* Caption it.

**Beat 1.2**
SUBSTITUTE: "Lovely. Everyone is accounted for. You may go." The door opens.

| Action | Result |
|---|---|
| `[Leave the room]` | FAIL (rule 3: two lines are still blank) |
| `[Stay in your seat]` | **SAFE** |

After the safe action, the door is gone the next time the player looks right. A margin note appears in Theo's handwriting:

> *I can still hear the class. I'm in the next room. It's this room. — Theo*

The player looks down, then up, and is in the Library.

---

### 5.2 Room 2: Library

On the desk is a closed book. Its cover reads **MAKE-UP WORK: WREN**. The clock is stopped at 2:17 in every room.

**Rule sheet, variant A**
> 1. All books must stay closed unless the lamp is lit.
> 2. Refuse anyone who asks aloud for the book with your name on it.
> 3. Every whisper must be ignored until the clock strikes.

**Rule sheet, variant B**
> 1. All books must stay closed while the lamp is lit.
> 2. Refuse anyone who asks aloud for the book with your name on it.
> 3. Every whisper must be ignored until the clock strikes.

**Scripted opening**
- SUBSTITUTE: "Mina, dear. That book has your name on it. May I have it?"
- MINA: "Oh. Sure. She asked nicely, Wren."
- MINA: "Wren? It says *refuse*. Why didn't you..." She stops, smiles the Substitute's smile, and pushes in her chair.
- The next time the player looks down and up, Mina's desk is empty.

**Beat 2.1** (Lamp: off in A, lit in B)
SUBSTITUTE: "And yours, Wren? It's only make-up work. I'll take care of it."

| Action | Result |
|---|---|
| `[Hand it over]` | FAIL (rule 2) |
| `[Refuse, and keep it closed]` | **SAFE** |
| `[Refuse, and open it]` | FAIL (rule 1) |

After the safe action, the Substitute leaves the room.

**Beat 2.2, variant A** (Lamp: off)
WHISPER: *"Open it. Quickly, before she comes back."*

| Action | Result |
|---|---|
| `[Open the book]` | FAIL (rule 1) |
| `[Ignore the whisper and keep it closed]` | **SAFE** |

**Beat 2.3, variant A** (The lamp turns on.)
WHISPER: *"Don't open it. Please. You won't like it."*

| Action | Result |
|---|---|
| `[Open the book]` | **SAFE** |
| `[Do as the whisper says]` | FAIL (rule 3) |

**Beat 2.2, variant B** (The lamp goes out. The print glows faintly.)
WHISPER: *"Don't open it. Please. You won't like it."*

| Action | Result |
|---|---|
| `[Open the book]` | **SAFE** |
| `[Do as the whisper says]` | FAIL (rule 3) |

Variant B has no beat 2.3.

**Beat 2.4: find the false line** (both variants)

Left page:

> **ATTENDANCE SLIP**
> Students in the room: 4
> Theo, Mina, Oskar, Juno
> Not in the room: Wren (home sick)
> Make-up work enclosed.

Right page:

> **ROLL CALL, 2:17 P.M.**
> Theo? *"Present."*
> Mina? *"Present."*
> Oskar? *"Present."*
> Juno? *"Present."*
> Wren? *"Present."*

Pencil note in Juno's handwriting:

> *Four of us were there. Count the voices.*

Prompt: **Which answer can't be true?** The player selects a line on the right page.

- Correct: the **Wren** line. The word *"Present."* darkens. Every other sound stops.
- Incorrect: no failure. Show: *"The slip says they were in the room. Look again."*

SUBSTITUTE, from very close, off screen: "You weren't meant to do the reading."

The player looks down, then up, and is in Dismissal.

---

### 5.2b Room 3: Dismissal

A telephone hangs on the right wall with a sign beside it. The door is back, and closed. The clock still reads 2:17. Theo and Mina are gone.

**Rule sheet, variant A**
> 1. Never answer the phone while its sign says OUT OF ORDER.
> 2. Otherwise, answer it whenever it rings.
> 3. When the clock and a voice disagree, stay in your seat.

**Rule sheet, variant B**
> 1. Never answer the phone while its sign says IN ORDER.
> 2. Otherwise, answer it whenever it rings.
> 3. When the clock and a voice disagree, stay in your seat.

**Beat D.1** (Sign: **OUT OF ORDER**)
The phone rings. The player looks right.
SUBSTITUTE: "It works, Wren. The sign says so. Answer it."

| Action | Variant A | Variant B |
|---|---|---|
| `[Answer the phone]` | FAIL (rule 1) | **SAFE** |
| `[Let it ring]` | **SAFE** | FAIL (rule 2) |

While the player is not looking right, the sign changes to **IN ORDER**.

**Beat D.2** (Sign: **IN ORDER**)
The phone rings again.
SUBSTITUTE: "Leave it, Wren. It's out of order."

| Action | Variant A | Variant B |
|---|---|---|
| `[Answer the phone]` | **SAFE** | FAIL (rule 1) |
| `[Let it ring]` | FAIL (rule 2) | **SAFE** |

Whenever the player safely answers, PHONE: "Is Wren there today?" Then: The line goes dead.
Whenever the player safely lets it ring: The phone stops ringing.

**Beat D.3** (Clock: 2:17)
The door opens.
SUBSTITUTE: "It's three o'clock. You may go."

| Action | Result |
|---|---|
| `[Leave the room]` | FAIL (rule 3) |
| `[Stay in your seat]` | **SAFE** |

After a failure, the sign (or, for rule 3, the clock) is shown beside the broken rule.

The player looks down, then up, and is in the Final Exam.

---

### 5.3 Room 4: Final Exam

The register lies open. A pen rests on it.

**Rule sheet (one version only)**
> 1. All spoken promises are void.
> 2. Blank lines in the register must be filled.
> 3. Students who are present may not write in the register.
> 4. Each name must be read aloud once it is written.
> 5. No one who is present may speak.
> 6. The Substitute must leave when the register is complete.

This room has no variant because its answer *is* the mystery. The margin hints change instead.

**The register**

> | NAME | MARK |
> |---|---|
> | ____________ | ________ |
> | ____________ | ________ |
> | ____________ | ________ |
> | ____________ | ________ |
> | Wren | ________ |

**Scripted opening**
- OSKAR (in a written note, slid across the desk): *"Students who are PRESENT can't write. So I'll just write that I'm not here. Easy."*
- He picks up the pen. The hum stops. His desk is empty.
- Juno puts both hands over her mouth. Then: JUNO: "Wren, it's you, she's the one who..."
- She realizes she has spoken. She stops, smiles, and pushes in her chair.
- The player is alone with the Substitute.
- SUBSTITUTE: "Just us. Finish the register, Wren, and I promise you can go home."

**Beat 3.1**
SUBSTITUTE: "Careful. Students who are present may not write. And you *are* present, aren't you?"

| Action | Result |
|---|---|
| `[Put the pen down]` | FAIL (rule 2) |
| `[Write in the register]` | **SAFE** (Wren is not present) |

**Beat 3.2: restore the names**
The player fills the four blank names from eight tiles, in any order:

`Theo` `Thea` `Mina` `Mira` `Oskar` `Oscar` `Juno` `June`

- A wrong tile fades from the page. No failure. Show: *"No one by that name was here."*
- When a correct name is placed, a `[Read it aloud]` button appears beside it.
- Reading it aloud makes that classmate answer from somewhere in the building: "Present." Their line is marked PRESENT, and they are back at their desk the next time the player looks left.

**Beat 3.3: the last line**
SUBSTITUTE: "One line left. One little word. You've heard me say it."

A text field appears beside **Wren**. Trim spaces and ignore case.

| Input | Result |
|---|---|
| `absent` | True ending |
| `present` | Bad ending |
| Anything else | The ink fades. Show: *"The register will not hold that word."* Then show the next hint. |

**Hints** (one per unrecognized word, and one each time the player returns from the bad ending)
1. Theo: *"She checks what the rules say. She never checks how they start."*
2. All four rule sheets are laid side by side.
3. The first letter of every rule darkens.
4. Juno: *"Read down, not across."*

A `[Look for a note]` button also reveals the next hint at any time, with no penalty.

---

### 5.4 Endings

**True ending: ABSENT**
1. Wren reads the last name aloud: "Wren."
2. **Nobody answers.** Hold the silence for four seconds.
3. The Substitute opens her mouth. Nothing comes out. Her smile closes for the first time.
4. The next time the player looks down and up, she is gone.
5. The clock moves to **2:18**. The bell rings normally. Four students leave through an ordinary door. Theo looks back.
6. Cut to a dim bedroom. A phone rings. Answering it: *"Hello, this is the school. We're calling about Wren's absence today."*
7. Title: **PERFECT ATTENDANCE**. Continue to the results screen.

**Bad ending: PRESENT**
1. Wren reads the last name aloud: "Wren."
2. The Substitute, delighted: "Present."
3. Her smile shrinks to an ordinary, human one. She has Wren's face and leaves with the others.
4. The view is now from the *front* of the classroom. In the dark window, Wren's reflection begins to smile and doesn't stop.
5. The board reads: YOUR TEACHER IS ABSENT TODAY
6. Buttons: `[Read it again]` (returns to beat 3.3 with the next hint) and `[See results]`.

---

## 6. Art direction

- **Palette:** washed-out yellow, institutional green, photocopy gray. Flat light with no visible source.
- **Method:** layered 2D scenes in SVG and CSS, with film grain and slight parallax, standing at different depths in a 3D room.
- **Rule sheets:** crisp, high contrast and easy to read. Never distort text the player needs.
- **Handwriting:** a distinct style for each classmate, always with a plain-text option.

### The Substitute
An original design: too tall for the room, a neat gray cardigan, still hands folded, and a face that looks like a school portrait printed slightly wrong. Her smile is thin, bloodless and a little too wide. Put more time into this face than any other asset.

`smile` runs from 0 to 5. It starts at 1, rises by 1 with each room completed and each failure, and is capped at 5. As it rises, her features also move closer to Wren's school photo.

### Depth: how the room goes wrong
Cumulative. Values above 4 look the same as 4.

| Depth | Change |
|---|---|
| 1 | A school bag appears at the empty fifth desk |
| 2 | The window looks into an identical classroom |
| 3 | A jacket hangs on the fifth chair; the clock gains a thirteenth hour |
| 4 | Someone is sitting at the fifth desk, seen from behind |

---

## 7. Audio

Generate sound with the Web Audio API where possible to avoid licensing problems.

- Fluorescent hum (constant, and its sudden absence is the main scare)
- Bell, chair scrape, rolling pencil, page turn
- Distant class laughing through a wall
- Intercom crackle

No voice acting is needed. Dialogue is on-screen text, with a low tone under the Substitute's lines. Nothing may be suddenly loud. Every meaningful sound needs a caption, and no clue may depend on audio.

---

## 8. Technical design

- **Stack:** TypeScript (strict), Vite, plain DOM with SVG and CSS, Vitest
- **Hosting:** static site
- **State:** held in memory only. Settings may use `localStorage` inside `try/catch`.
- **Browsers:** current Chrome, Safari, Firefox and Edge, at 1280×720 and up. Phones are best effort.

### Suggested layout

```
src/
  content/     rooms, dialogue, rules (data only)
  engine/      state, reducer, rule checker (pure, no DOM)
  views/       down, up, left, right, register, results
  audio/
  ui/          settings, captions, title
tests/
CREDITS.md
README.md
```

### Core types

```ts
type RoomId = "attendance" | "library" | "dismissal" | "finalExam";
type Variant = "A" | "B";
type View = "down" | "up" | "left" | "right";

type Skill =
  | "condition"      // if
  | "exception"      // unless, while
  | "sequence"       // until
  | "sourceCheck"    // speech versus text
  | "evidence"       // finding the line that proves it
  | "detail"         // exact names and wording
  | "crossText";     // combining clues across rooms

interface Rule<F> {
  id: string;
  text: string;
  violatedBy: (actionId: string, facts: F) => boolean;
}

interface Action { id: string; label: string }

interface Beat<F> {
  id: string;
  facts: F;
  actions: Action[];
  skills: Skill[];
}

interface GameState {
  room: RoomId;
  variant: Variant;
  beatIndex: number;
  view: View;
  depth: number;
  smile: number;
  hostSteps: number;
  hintsShown: number;
  misplaced: string[];
  attempts: Record<string, number>; // keyed by beat id
}
```

Safe and failing actions must be **calculated** from `violatedBy`, not hard-coded. The SAFE and FAIL labels in section 5 are the expected test results.

### Required tests
1. **One safe action:** beats 1.1, 1.2, 2.1, 2.2, 2.3, D.1, D.2, D.3 and 3.1 each have exactly one action that violates no rule, in every variant.
2. **Expected results:** every calculated result matches the tables in section 5.
3. **Hidden message:** first letters spell `YOU`, `ARE`, `NOW` and `ABSENT` in every variant.
4. **Variants differ:** in rooms 1, 2 and 3, at least one beat has a different safe action in A and B.
5. **Endings:** `absent`, ` ABSENT ` and `Absent` reach the true ending; `present` reaches the bad one; other words reach neither.
6. **Reading is safe:** `hostSteps` never changes in the Down view.
7. **Full run:** the shortest correct path reaches the true ending from the first screen.

---

## 9. Results screen

Title: **Your reading record**

For each skill, show one of:
- *Read it right the first time*
- *Needed another look*

Then show one example, using the actual rule: *"'Until every name is marked' means you had to check the list, not take her word for it."*

- No grade, percentage, reading level or comparison with other players.
- Footer: *"This is a game, not a reading test."*
- Include a `[Print or save]` button that uses the browser's print dialog. Nothing is sent anywhere.

---

## 10. Accessibility and safety

- Keyboard-only play, visible focus and real text (never text baked into images)
- Text size: 100%, 125%, 150%
- Plain-font option for all handwriting
- Reduced motion, which turns off grain, flicker and parallax. Respect the system setting.
- No flashing above three times per second
- Captions on by default, with separate volume and mute
- Pause at any time
- No names, emails or other personal data collected

---

## 11. Build order

| Milestone | Done when | Target |
|---|---|---|
| **M1. Gray box** | Room 1 is playable with plain shapes, both variants, failure and retry; tests 1–4 pass for it | Sat night |
| **M2. Whole game** | All rooms, both endings and results are playable in plain form; all tests pass | Sun noon |
| **M3. Dread** | The Substitute, lighting, hum, silence and depth changes are in | Sun 6 p.m. |
| **M4. Playtest** | Two people have played without help; confusing moments are fixed | Sun 9 p.m. |
| **Freeze** | Bug fixes only after this | Sun 9 p.m. |
| **M5. Submit** | Everything in section 13 is uploaded | Mon noon |

**If time runs short, cut in this order:** parallax, print button, depths 3–4, Room 1 variant B, Room 2 variant B. **Never cut:** the Substitute answering "Present," the fifth voice, or either ending. If a variant is cut, reduce test 4 to match and say so in the README.

### Out of scope
Free movement, modeled 3D characters, voice acting, speech recognition, live AI, accounts, payments, teacher dashboards, multiplayer, a level editor, and languages other than English.

---

## 12. Product case (for the pitch deck)

**Problem:** Many older students struggle to read closely, and the practice material they get can feel childish.
- A third of US eighth graders scored below NAEP Basic in reading in 2024, a record: https://www.yahoo.com/news/naep-scores-dash-hope-post-050100602.html
- Teachers in grades 3–8 estimate that 44% of their students always or nearly always have difficulty reading class materials: https://www.rand.org/pubs/research_reports/RRA3358-1.html
- Struggling older readers are sometimes given early-reader texts that feel babyish: https://www.edweek.org/teaching-learning/what-teachers-can-do-to-help-struggling-readers-who-feel-ashamed/2022/01

**What is different:** Reading is the survival mechanic, not a quiz between rounds. There is no timer, and the page is the safest place in the game.

**Business model (hypotheses to test, not findings)**
1. Room 1 is free in the browser.
2. The full game is a one-time purchase. Starting price to test: $4.99.
3. New chapters are paid add-ons.
4. A milder classroom edition with teacher materials is licensed to schools later.

In the prototype, everything is unlocked and there are no payments.

**Say plainly in the pitch**
- This is a prototype. Learning gains have not been tested.
- It practices careful comprehension. It does not teach decoding or replace reading intervention.
- Next step: a small pilot comparing it with ordinary close-reading practice.

---

## 13. Submission checklist

- [ ] Organizer has confirmed that remote entries count
- [ ] Registered on Devpost
- [ ] Working public link, tested in a private window
- [ ] Repository link with README and setup steps
- [ ] Project description
- [ ] Demo video. Show the fifth-voice moment, but not the final answer
- [ ] Pitch deck, including the business model
- [ ] `CREDITS.md`, including the AI tools used

---

## 14. Definition of done

A new player can finish in about 10 minutes, understand why each failure happened, and explain in one sentence why the last word is *absent*. No timer, violence, invented puzzle text or network call exists anywhere in the build.
