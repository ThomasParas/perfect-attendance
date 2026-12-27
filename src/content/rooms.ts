import type { Room, RoomId } from "../engine/types";
import { attendance } from "./attendance";
import { dismissal } from "./dismissal";
import { finalExam } from "./finalExam";
import { library } from "./library";

// Each room has its own facts type. A room only ever passes its own facts to its
// own rules, so the shared table can drop that detail.
export const ROOMS: Record<RoomId, Room<any>> = { attendance, library, dismissal, finalExam };

export const ROOM_ORDER: RoomId[] = ["attendance", "library", "dismissal", "finalExam"];
