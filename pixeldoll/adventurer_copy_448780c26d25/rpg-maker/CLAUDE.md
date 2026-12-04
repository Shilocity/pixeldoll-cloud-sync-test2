# Agent entry point

Read AGENTS.md in this folder before writing integration code, then docs/<engine>.md for your engine and the full
guide it names.

This is a paper-doll character exported by PixelDoll: one PNG layer per item, frame-aligned on every direction and move.
In a layered export, manifest.json is the source of truth for layer paths, frame counts, pivots and draw order; never
guess them. An RPG Maker sheet export has no manifest.json: see AGENTS.md.
