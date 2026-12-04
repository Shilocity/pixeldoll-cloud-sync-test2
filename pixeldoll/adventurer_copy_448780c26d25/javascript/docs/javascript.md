# JavaScript

Serve the character over HTTP and open javascript/example.html for a working example.
Import loadPaperdoll and Paperdoll from javascript/paperdoll.mjs.
Keep manifest.json and the referenced PNG sheets together. See javascript/README.txt for the API.
Load the asset once, create one Paperdoll per actor, and call update(deltaMs) from the game's loop.
Use layers() for ordered sheet draws or frame() for straight RGBA pixels and the pivot.
doll.playRole('walk', 'north-east') walks as PixelDoll's Play mode does; see AGENTS.md.
The ES module has no dependencies and does not require a DOM or a particular renderer.
