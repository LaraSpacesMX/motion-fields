# Changelog

## 1.2.1

- Installer and instructions for Windows. Not tested in After Effects for Windows yet.
- File paths work the same on Windows and macOS when reading sound and saving vector maps.
- The demo project no longer contains the folders of the computer where it was made.
- Published under GPL-3.0-or-later.

## 1.2.0

- Drift: Fields carry layers from their starting position, adding up frame after frame, with an optional return.
- Video motion compares each frame with the one before, keeps the real speed, and starts still.
- Rope and Rail: a line of its own that carries letters fixed or sliding. At the end they stop, fall off or wrap under.
- Letters can let go of a rope at a frame or when a Release Field touches them.
- Bodies on the same thread no longer push each other unless you turn Collision on.
- Pendulums can have several Links and a Start angle.
- Baking reads only what the Fields change, so it is faster.
- Fixed: baking layers linked to a live Map Field could freeze After Effects.
- Documentation is now one overview and one reference.

## 1.1.0

- New Fields: Star, Spiral, Path and Audio.
- Every Field has a Direction, including the motion of the Field itself.
- Map: Live or First Frame, brightness as direction, and vectors from the motion in a video.
- Color Mode: solid, or gradients of 2, 3 and 5 colors. Native text gets the full gradient.
- Bake and Back to live.
- Audio signals with Peak, Floor, Mid, Attack and Release.
- Threads: chains, pendulums and text paths, drawn as an editable shape layer.
- New forces: Flow, Gravity Direction, Spin and Align.
- Impact colors run through a gradient, controlled from one null.
- Open paths collide.
- Live Fields evaluate in about half the time.
- Fixed: a Map Field with no Map Layer could freeze After Effects.
- Fixed: Orient ignored the rotation the layer already had.
- Fields made with 1.0 are updated the next time you add or remove layers, or click Update text.

## 1.0.0

Redesign. The extension no longer has its own timeline: everything is animated in After Effects.

- Fields are shape layers with Effect Controls, and follow their own transforms, parents and keyframes.
- Fields work on any layer, including native text, which stays editable.
- Layers can be added to or removed from a Field at any time.
- Physics moved to its own panel, with Dynamic, Dormant, Kinematic, Static and Container bodies.
- Physics writes a few keys per bounce instead of one per frame, and gives back your own keys when cleared.
- Fields can act as forces: attract, wind, vortex, drag, speed, gravity, release.
- Impact color, with one key per hit.
- Interface and documentation in English.
- Removed: presets, recipes, the browser version, the automatic return to the layout, and heat maps with decay. Impact color covers part of the last one.

## 0.1 to 0.5

Prototypes with a built-in timeline and keys on every frame.
