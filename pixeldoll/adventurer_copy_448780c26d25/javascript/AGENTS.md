# PixelDoll paper-doll export

This folder is a 2D pixel-art character with swappable equipment, already aligned on every frame and direction. Read
this file first, then the doc for your engine in docs/, which names the files to read next.

## Which kind of export this is

- manifest.json and sprites/layers/ present: one PNG grid per item layer and clip, plus one
  manifest that names every path, frame, pivot and draw order. Engines: generic, Godot, Unity, Phaser, Phaser AE,
  GDevelop, Aseprite.
- PNG sheets at the root and no manifest.json: an RPG Maker sheet export. Rows are down, left, right, up and the
  columns are that maker version's steps. See the RPG Maker doc in docs/.

## Read in this order

1. README.txt: what is in this folder and a quick start.
2. docs/<engine>.md: the entry file, the smallest working code, and where the long guide lives.
3. Follow the target guide for the runtime API or native import steps. If it names a separate README, read that too.
4. manifest.json, in a layered export: the source of truth for layer paths, frame counts, pivots and draw order. Each
   engine's README defines the file names that engine's exporter generates next to it.
5. When present, source/project.json and source/cells/ let PixelDoll reopen the ZIP for editing.

## Rules that keep the art aligned

- Every layer shares the body cell: draw it at the same position, pivoted at rig.pivot. The pivot is a pixel-edge
  point: the cell boundary at rig.pivot (usually the feet) sits on the object's x, y. A layer with its own cell and
  pivot in manifest.json overrides both; use the values it declares.
- A sheet's rows follow export.rows when manifest.json lists it, otherwise rig.directions, and its columns are stored
  cells. Play rig.animations[].frames in order, each entry
  for its own milliseconds, repeated cell indices included. Repeat only when that move's loop is true.
- Draw layers by their z (items[].layers[].z). A slot's zOverrides then win in this order: per cell, then per move, then
  per direction, the last matching entry winning. Equal z breaks by slot order in manifest.json, back layer before front
  layer, then item id. Never sort by name instead of z.
- Palette swaps replace exact RGB values using materials[].ramp and materials[].variants. Start from each layer's
  sourceSheets path when present, or sheets otherwise. Resolve linked materials and material defaults before applying
  outfit selections. An empty selection uses original colors.
- An item id containing "~" is a baked tuck variant: an item redrawn to sit under the items named after the ~, joined
  with ~ when several cover it. The runtime swaps it in by itself when those covering items are worn. Never equip it:
  the equipment API refuses variant items (each engine reference says whether that throws or returns an error).
- Nearest-neighbor filtering and whole-pixel positions. No atlas packing, rotation or trimming.
- The base body is always worn. A layer that a move or an item does not provide is simply absent.
- With moving attack layers enabled, turning the gait away during a layered action holds the last gait cell in the
  action's facing. Turning back resumes drawing the current gait cell. Both clocks keep running. An unsupported
  outfit can downgrade the action to full for the rest of that action.
- A rig direction missing from export.rows mirrors its rig.directions[].mirrorOf source: draw the source's row flipped
  horizontally about each layer's pivot (always its cell's center). Never flip a direction that has its own row.
- Resolve the manifest's sheet paths relative to manifest.json. Keep those paths when copying the assets.

## Play mode actions: idle, walk, run, jump, attack

PixelDoll's Play mode lets the person pick which clip the character uses for each action, with fallbacks (Run uses
Walk when there is no run clip; Attack and Jump use a short clip made from Run's or Walk's frames, such as walk-attack). manifest.json carries those choices in export.roles, and every runtime plays them
the way Play mode does. Prefer them over hard-coded clip ids whenever the game has idle, walk, run, jump or attack.

- Ask for the action and where the character goes or aims: one of the eight compass directions (south, south-east,
  east, ...) or the movement or aim vector itself. playRole('walk', 'north-east') or playRole('walk', { x, y }) with
  screen axes, x right and y down (Godot play_role with a Vector2; Unity PlayRole with a Vector2, y up). The runtime
  turns to the nearest facing that has art and returns the clip and facing it chose. A character drawn only facing
  east and west walks east when asked for north-east, and keeps its current side when asked for due north. Pass the
  stick vector itself for analog input: it picks exactly what Play mode picks.
- Call it when the action or the direction changes. Repeating the same choice keeps a looping clip running, but it
  replays a finished one-shot (jump) and cancels an action started with playAction, so do not call it every frame
  while an action plays.
- Standing still: playRole('idle', { x: 0, y: 0 }) (Godot Vector2.ZERO, Unity Vector2.zero) keeps the facing shown, or
  the character's starting facing (south, else east) before anything has played. Moving: 'walk' or 'run' with the
  movement. Turning while walking keeps the walk's frame, and starting or stopping on the same clip starts it over,
  as in Play mode.
- Jump plays in the character's facing nearest the request and only when the jump clip has art there; pass the zero
  vector to jump the way the doll faces now.
- Attack plays the attack clip nearest the aim; a zero aim or a tie keeps the facing shown now. For a side-scroller,
  set doll.sideScroller = true (Godot side_scroller, Unity sideScroller) so attacks show only side profiles, as
  PixelDoll's Side-scroller does, and pick attackUp or attackDown yourself for steep aims. To attack while walking,
  resolve it and play it as an action:
  const hit = doll.resolveRole('attack', aim); if (hit) doll.playAction(hit.clip, hit.direction).
- Calling playRole('attack', aim) again carries on a swing that picks the same clip and facing, and starts it over
  when the facing or clip changes. To steer one that is already playing while keeping its progress, call resolveRole('attack', aim); when the pick's clip is the clip playing now, setDirection(pick.direction)
  keeps the swing's frame. A different clip starts that clip over. An attack started with playAction keeps its starting
  facing until it ends or the action is cancelled. Whether an attack can be steered at all is the game's choice; most
  action games lock the direction for the whole swing.
- canLayerAction(clip, direction) checks only the art: a precut pair for the walk playing now, the facing and that
  attack, and no worn gear blocking it. It does not know the game's state. Decide the rest before calling playAction;
  PixelDoll's Play mode layers only while the character is on the ground, not mounted, moving with its Walk clip, and
  facing the way it attacks. Otherwise play the attack as a full-body action.
- When an equipped item has no art for some frames of a clip in one facing, the runtime hides that item for the whole
  clip in that facing, the way PixelDoll's Play mode does, instead of letting it blink. The item stays equipped and shows
  again in clips and facings where it is complete. A hidden item also stops hiding other slots for those frames, so hair
  can show under an incomplete hood. Export notes name each item and view hidden this way so it can be fixed.
- When the action has nothing to play, the JavaScript-family runtimes throw before changing anything; Godot returns {}
  and Unity returns false, both with a warning. resolveRole (resolve_role, ResolveRole) checks first.
- Not exported: Play mode's run speed, jump timing and mounts.
- An export made without Play mode data has no export.roles: play clips by id with play().

## Do not

- Guess a frame count, path or pivot: read manifest.json.
- Rename exported files or edit the paths in manifest.json; they are already portable for Windows and macOS.
- Reimplement the engine runtime from scratch; the runtime and guide that docs/<engine>.md names are the intended
  integration.
