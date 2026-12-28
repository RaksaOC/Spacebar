/* Who and what stands in the 3D scenes of a class battle. */
import type { Object3DEventMap } from "three";
import type { Object3D, Vector3 } from "three";
import type { Man } from "/battle3d/man.ts";

/** How a body stands: for each bone where it is, turns or points to. */
export type Pose = Record<string, number[]>;
/** A playing card: its number or letter, and its suit. */
export type PlayingCard = [string, string];

/** Someone at the table of the card game. */
export interface Shooter {
  i: number;
  m: any;
  a: number;
  id: string | null;
  name: string;
  lives: number;
  alive: boolean;
  cards: Object3D[];
  mode: string;
  next: number;
  tap: number;
  nerve: number;
  look: Vector3;
  pose: Pose;
  track?: Shooter | null;
  kick?: number;
  side?: number;
  lost?: Object3D | null;
  state?: string;
  hp?: number;
  did?: string;
  tag?: Element;
  open?: boolean;
  best?: boolean;
  set?: any;
  g?: Object3D;
  up?: any;
}

/** Someone in the ring, in a battle of three or more. L and R: where each gun points to. */
export interface RingSeat {
  i: number;
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  look: Record<string, string>;
  man: Man | null;
  up: boolean;
  hurt: number;
  L: number;
  R: number;
  near: boolean;
  turn: number;
}

/** A shot in the ring: who fires, at whom, when it goes off and when it lands. */
export interface RingShot { from: RingSeat; to?: RingSeat; t: number; land: number; a: number; gun: string; fall?: boolean }
/** What is played in the ring now. */
export interface RingScene { len: number; kind: string; shots?: RingShot[]; act?: Map<string, any>; win?: RingSeat; last?: any; F?: unknown; face?: string }
/** The clothes and colours of someone in the ring. */
export interface RingLook { coat: string; mark: string; hat: string; legs: string; glow: string }
