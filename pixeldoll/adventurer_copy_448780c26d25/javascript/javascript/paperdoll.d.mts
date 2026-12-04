import type { DirectionName, Img, Manifest, PlayRole, Preset, RigAnimation } from './types.d.ts';
export type Outfit = string | { items: Preset['items']; variants: Record<string, string | null> };
/** The clip a Play mode action plays and the facing it plays in; `intended` is the character's facing nearest the ask. */
export interface RolePick { clip: string; direction: DirectionName; intended: DirectionName | null }
/** A movement or aim vector in screen space: x right, y down. A zero vector keeps the facing shown now. */
export interface RoleVector { x: number; y: number }
export interface PaperdollAssets {
  readonly manifest: Manifest;
  readonly sheets: ReadonlyMap<string, Img>;
}
export interface LayerDraw {
  sheet: string;
  sx: number; sy: number; w: number; h: number;
  /** Draw the source rectangle mirrored horizontally (a direction stored as its mirror's row). */
  flipX: boolean;
  x: number; y: number; z: number;
  item: string; layer: string;
  colors: ReadonlyMap<number, number>;
}
export interface PaperdollFrame extends Img { x: number; y: number }
export function sampleTimeline(frames: Readonly<RigAnimation['frames']>, elapsedMs: number, loop?: boolean): number;
export function decodePngBytes(bytes: Uint8Array, limit?: number): Promise<Img>;
export function applyPalette(image: Img, colors: ReadonlyMap<number, number>): Img;
export function loadPaperdoll(url: URL | string, options?: { signal?: AbortSignal }): Promise<PaperdollAssets>;
export class Paperdoll {
  constructor(asset: PaperdollAssets | { readonly manifest: Manifest }, preset?: Outfit);
  get manifest(): Manifest;
  get completed(): boolean;
  get cell(): number | null;
  get direction(): DirectionName | null;
  get actionPlaying(): boolean;
  play(id: string, direction: DirectionName, restart?: boolean): void;
  /** True plays attacks only in side profiles, as PixelDoll's Side-scroller does. */
  sideScroller: boolean;
  /** direction: a compass id, or a movement or aim vector in screen space (x right, y down). */
  resolveRole(role: PlayRole, direction: DirectionName | RoleVector): RolePick | null;
  playRole(role: PlayRole, direction: DirectionName | RoleVector, restart?: boolean): RolePick;
  setDirection(direction: DirectionName): void;
  update(deltaMs: number): void;
  equip(slot: string, item: string | null): void;
  applyPreset(preset: Outfit): void;
  setVariants(variants: Record<string, string | null>): void;
  setActionLayering(enabled: boolean): void;
  canLayerAction(id: string, direction: DirectionName): boolean;
  playAction(id: string, direction: DirectionName): 'layered' | 'full';
  cancelAction(): void;
  layers(): LayerDraw[];
  frame(): PaperdollFrame;
}
