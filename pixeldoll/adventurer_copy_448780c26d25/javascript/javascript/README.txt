PixelDoll for JavaScript

Serve this export over HTTP from your game's static files and open javascript/example.html.
Keep manifest.json and its sheets together. The server must serve .mjs as JavaScript.


From a module next to example.html:

    import { loadPaperdoll, Paperdoll } from './paperdoll.mjs';
    const asset = await loadPaperdoll(new URL('../manifest.json', import.meta.url));
    const doll = new Paperdoll(asset);
    const move = asset.manifest.rig.animations[0];
    doll.play(move.id, move.directions?.[0] ?? asset.manifest.rig.directions[0].id);
    // Once per game tick, supply elapsed milliseconds.
    doll.update(deltaMs);
    const { data, w, h, x, y } = doll.frame();
    // Canvas 2D example. Clear the previous sprite before painting.
    context.putImageData(new ImageData(data, w, h), feetX - x, feetY - y);

Each doll has its own clock, equipment and colors. Share one loaded asset or in-flight promise
across dolls. Each load fetches and decodes the referenced sheets up front. A failed load stops the
remaining requests. Call loadPaperdoll again to retry. An optional AbortSignal rejects with its
original reason. A successful asset contains decoded sheets keyed by manifest-relative path.
Use a manifest URL relative to the importing module via new URL(path, import.meta.url), and
configure CORS if the browser loads the manifest or sheets from another origin.
The same module works without a DOM in a worker and in modern Node with Fetch and
DecompressionStream. In Node, use an HTTP(S) URL or construct the asset with a manifest and
a Map of decoded sheets from decodePngBytes. The runtime schedules no work or events.
Release a doll and any asset references when finished so JavaScript can reclaim them.

Use equip(slotId, itemIdOrNull), applyPreset(outfitIdOrObject), and setVariants(colorChoices).
An outfit replaces both equipment and colors. Pass the complete selection map to setVariants.
Omit a color key or set it to null to restore its
default. An empty string selects source colors. See manifest.json for the available IDs.
play starts a changed move or direction, or replays a finished once-only clip. Pass true as the
third argument to restart. setDirection keeps playback progress. Once-only clips hold their last
cell. Invalid IDs throw before changing the doll. To render a pose at a known time, call
play(moveId, direction, true) and update(elapsedMs) on a preview doll. The exported sampleTimeline
function also maps a clip's playlist and elapsed time to a cell. The adjacent .d.mts describes
the supported game API.

playAction(moveId, direction) runs a one-shot action over the active move. The move's clock keeps
ticking. setActionLayering(true) enables precut moving attacks when included; canLayerAction checks
eligibility and playAction returns 'layered' or 'full'. Read actionPlaying or call cancelAction().

playRole(role, dir) plays a Play mode action (idle, walk, run, jump, attack, attackUp or attackDown) the way PixelDoll's Play mode does, with the character's Play mode choices and fallbacks (Run uses Walk when there is no run clip, for example). Pass a compass direction or the movement or aim vector itself (screen axes: x right, y down): the doll turns to the nearest facing that has art (a character drawn only facing east and west walks east when asked for north-east), and a stick vector picks exactly what Play mode picks. { x: 0, y: 0 } keeps the facing shown, for idle or an unaimed attack. Turning while walking keeps the walk's frame; starting or stopping on the same clip starts it over. It returns { clip, direction, intended } and throws before changing the doll when the action has nothing to play. Set doll.sideScroller = true for a side-scroller: attacks then show only side profiles, as the Side-scroller does. resolveRole(role, dir) returns the same choice without playing, for example to attack over the walk: const hit = doll.resolveRole('attack', aim); if (hit) doll.playAction(hit.clip, hit.direction);

Use frame() for straight RGBA pixels and a pivot measured from the frame's top left. Read its
size and pivot each time, since layered attack offsets can change them. Treat the
returned data and loaded assets as read-only. The current rendered frame is reused while its pose
and appearance stay the same. Copy frame.data with slice() before transferring its buffer to
another thread or editing it. A worker can paint the frame on OffscreenCanvas and send an
ImageBitmap. Canvas putImageData replaces pixels; composite it through a scratch canvas when
drawing onto a scene. A software renderer or WebAssembly host can copy the same straight RGBA
bytes into its own image or linear memory.

Use layers() to render the pieces yourself, back to front in the returned order. Each command gives
a manifest-relative sheet path, a source rectangle (sx, sy, w, h) and a destination (x, y) relative to
the doll's pivot. Preserve array order when batching. Layers can share a z value. When flipX is true,
draw the rectangle mirrored horizontally at that destination: the sheets store a mirrored facing
(west mirroring east, for example) once, as its source's row. colors maps packed 0xRRGGBB values to
replacements for that item.
For exact recoloring, use applyPalette on decoded straight RGBA or apply the map in a shader
before blending. If your renderer manages textures and recoloring, use new Paperdoll({ manifest })
to get commands without decoded sheets. The supplied applyPalette helper needs CPU pixels from
loadPaperdoll or decodePngBytes. Avoid canvas readback for exact palette matching.
Use whole-pixel placement and nearest-neighbor sampling to keep the artwork crisp.

For WebGL or WebGPU, upload source sheets or palette-adjusted copies once and sample the supplied
rectangle. Use source-over blending. For a premultiplied WebGPU target, multiply sampled RGB by
alpha in the shader and use one / one-minus-src-alpha for blending. WebGPU needs a supported
adapter and a secure browser context. For SVG, DOM or CSS sprites, clip the sheet to each
rectangle, or display a PNG of the composed frame when one element per doll suits the scene.
