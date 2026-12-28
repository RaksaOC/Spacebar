/* A class battle as the page sees it: what /api/battle sends after every change. */
import type { Shooter } from "@/view-models/battle3d.ts";
export interface BattleShot { from: string; to: string; d?: number }
export interface BattlePlayer { id: string; name: string; color: string; state: "in" | "out" | "watch"; on: boolean; hp: number; hpWas: number; pts: number; place: number; last: number; shots: BattleShot[]; host?: boolean ; streak?: number }
export interface BattleQuestion { q: string; opts: string[]; a: number; why: string; src: string; href: string; pick: number; counts: number[]; id?: string ; next?: number; mode?: string; look?: any; nerve?: number; tap?: number; track?: Shooter; kick?: number; pose?: any; m?: any; lives?: number; cards?: any[]; alive?: any; set?: boolean; did?: string; best?: boolean; open?: boolean }
/** A seat at the table of the card game. */
export interface CardSeat { id: string; name: string; n: number; alive: boolean; shells: number; pulls: number; cards: string[]; on: boolean; face: string; color: string; me?: boolean; hand?: string[] ; lives?: number; fate?: {}; act?: string; set?: any }
export interface CardQuestion { q: string; opts: string[]; a: number; id: string ; pick?: number; wrong?: boolean }
export interface CardView { seats: CardSeat[]; gun: string; hits: string[]; q: CardQuestion | null; turn: string; at: number; ends: number; phase: string; pile: number; table: string; want: string; hand: string[]; log: string[] ; stage?: string; round?: number; total?: number; sid?: number; tables?: number; rounds?: unknown; past?: number; me?: string; aim?: number; stare?: number; pair?: unknown[]; tell?: number; left?: number }
export interface BattleGame {
  code: string;
  mode: "duel" | "multi" | "cards";
  phase: "lobby" | "count" | "ask" | "reveal" | "play" | "end";
  me: string;
  host: string;
  players: BattlePlayer[];
  round: { kind: "shot" | "even" | "miss"; best: string[] } | null;
  q: BattleQuestion | null;
  game: CardView | null;
  at: number;
  n: number;
  of: number;
  in: number;
  need: number;
  times: number;
  full: number;
  total: number;
  secs: number;
  seats: number;
  over: boolean;
  win: string;
  line: number;
  subjects: string[];
}

/** When the sounds of one round are heard, in seconds. */
export interface RoundSounds { fire?: number; impact?: number; me?: number | boolean; knees?: number; thud?: number; blow?: number; spin?: number; shots?: number[]; hits?: number[]; whine?: number[]; clash?: number; falls?: number[]; show?: number }
