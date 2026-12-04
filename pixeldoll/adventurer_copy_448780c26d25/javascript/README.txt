Adventurer copy | Exported by PixelDoll

Quick start
Serve the export over HTTP and open javascript/example.html. See docs/javascript.md.

Package contents
manifest.json describes the rig, clips, layers, colors and outfits. Read sheet paths relative to this file.
sprites/layers/ has one PNG grid per layer and clip. Rows follow export.rows. Draw a direction missing there from its mirrorOf source row, flipped horizontally.
Columns are stored cells, including transparent cells. The playlist controls playback order, timing and looping.
Use each layer’s cell size and pivot. Use nearest-neighbor filtering and whole-pixel positions.
