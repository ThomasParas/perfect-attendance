export type RoomId = "attendance" | "library" | "dismissal" | "finalExam";
export type Variant = "A" | "B";
export type View = "down" | "up" | "left" | "right";

export type Skill =
  | "condition" // if
  | "exception" // unless, while
  | "sequence" // until
  | "sourceCheck" // speech versus text
  | "evidence" // finding the line that proves it
  | "detail" // exact names and wording
  | "crossText"; // combining clues across rooms

export interface Rule<F> {
  id: string;
  text: string;
  violatedBy: (actionId: string, facts: F) => boolean;
}

export interface Action {
  id: string;
  label: string;
}

export interface Beat<F> {
  id: string;
  facts: F;
  actions: Action[];
  skills: Skill[];
}

export type Speaker = "SUBSTITUTE" | "MINA" | "OSKAR" | "JUNO" | "THEO" | "WREN" | "WHISPER" | "PHONE";

/** A line with no speaker is a caption for a sound or stage direction. *Stars* mark emphasis. */
export interface Line {
  speaker?: Speaker;
  text: string;
  soft?: boolean;
  /** Set as this line appears, and kept until another line changes it. */
  hum?: number; // 0 is silence, 1 is the usual room
  pose?: { who: string; as: Pose };
  /** Played once, as this line appears. */
  sound?: Sound;
}

export type Pose =
  | "smile" // a classmate wearing the Substitute's smile
  | "hands" // both hands over the mouth
  | "open" // the Substitute, trying to speak
  | "closed" // the Substitute, smile shut
  | "delighted"
  | "human" // the Substitute with Wren's face
  | "leaving" // the class, on their way out
  | "lookBack"
  | "ringing" // the phone on the wall
  | "offHook"
  | "quiet";

export type Sound = "hum" | "tone" | "bell" | "chair" | "pencil" | "page" | "laugh" | "intercom" | "phone";

/** Things that can be present in a view. */
export type Prop =
  // down
  | "ruleSheet"
  | "countUsNote"
  | "theoNote"
  | "lampLit"
  | "bookOpen"
  | "lineDarkened"
  | "oskarNote"
  // up
  | "substitute"
  // left
  | "classLeft"
  // right
  | "signInOrder"
  | "doorOpen"
  | "doorGone"
  | "clockMoved";

/**
 * A change to one view. It waits until the player is not looking at that view,
 * unless it is something the player does with their own hands (`now`).
 */
export type Change = { view: View; now?: boolean } & (
  | { show: Prop }
  | { hide: Prop }
  | { misplace: string }
  | { restore: string }
);

/** Where the player is. Looking around is only possible in the room. */
export type Stage = "room" | "bedroom" | "title" | "front";

/** One step of a script. */
export type Cue =
  | { kind: "line"; lines: Line[] } // waits for Continue
  | { kind: "pause"; ms: number; lines: Line[] } // a held moment, never a deadline
  | { kind: "change"; change: Change } // runs at once
  | { kind: "stage"; stage: Stage } // runs at once
  | { kind: "look"; steps: View[]; lines?: Line[]; disabledAction?: string } // waits for the player to look
  | { kind: "beat"; beatId: string; lines: Line[] } // waits for a choice judged by the rules
  | { kind: "evidence"; beatId: string; prompt: string; answer: string } // waits for the right line
  | { kind: "register"; beatId: string } // waits for four names to be placed and read
  | { kind: "lastLine"; beatId: string; lines: Line[] } // waits for a word
  | { kind: "endChoice" }; // read it again, or see results

export interface Room<F> {
  id: RoomId;
  rules: Record<Variant, Rule<F>[]>;
  beats: Record<Variant, Beat<F>[]>;
  /** Beats judged by the page itself instead of the rules. */
  tasks: { id: string; skills: Skill[] }[];
  script: Record<Variant, Cue[]>;
  /** What is in the room when it starts or restarts. */
  scene: Record<Variant, Prop[]>;
  misplaced: string[];
}

export type Phase = "contentNote" | "title" | "playing" | "failure" | "results";

export interface GameState {
  room: RoomId;
  variant: Variant;
  beatIndex: number;
  view: View;
  depth: number;
  smile: number;
  hostSteps: number;
  hintsShown: number;
  misplaced: string[];
  attempts: Record<string, number>; // keyed by beat id; counts replays too

  phase: Phase;
  segment: "opening" | "room" | "trueEnding" | "badEnding"; // which script is running
  cueIndex: number;
  lookIndex: number; // progress through the current look cue
  stage: Stage;
  scene: Prop[];
  pending: Change[]; // waiting for the player to look away
  hostStepsBeat: number | null; // the beat that hostSteps was counted in
  brokenRuleId: string | null;
  missed: string[]; // beats answered wrongly at least once
  feedback: Line[]; // the reply to the player's last move
  register: { name: string; marked: boolean }[];
  faded: string[]; // wrong name tiles already tried
  sheets: Record<RoomId, Variant>; // the variant of each rule sheet last seen
}

export type GameEvent =
  | { type: "CONTINUE" }
  | { type: "PAUSE_OVER" }
  | { type: "LOOK"; view: View }
  | { type: "ACT"; actionId: string }
  | { type: "PICK_LINE"; name: string }
  | { type: "PLACE_NAME"; name: string }
  | { type: "READ_NAME"; name: string }
  | { type: "WRITE_WORD"; word: string }
  | { type: "FIND_NOTE" }
  | { type: "END_CHOICE"; choice: "readAgain" | "results" };
