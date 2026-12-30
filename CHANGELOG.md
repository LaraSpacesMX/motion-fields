# Changelog

## 2.3.0

- **Live Animation** records gestures on up to 24 layers at the composition frame rate. Draw in the pad or try the experimental viewport capture. Stop trims idle frames at both ends and writes native Position keys.
- **Motion Smooth** previews and simplifies recordings, Motion Sketch imports and existing Position keys. Apply 0% to recover the original move. Delete take restores Position from before recording.
- The sliders button next to the version lets you customize all 14 dock colors and their spacing. Labels and icons adjust for contrast.

[Read the Live Animation guide](https://github.com/LaraSpacesMX/motion-fields/blob/v2.3.0/docs/live-animation.md)

## 2.2.0

- Each dock now has its own color. Labels and icons switch between black and white for contrast.
- The sliders button next to the version opens saved color and spacing settings. The sidebar and open panels start with a uniform 3 px gap.

## 2.1.1

- The panel tells you when there is a new version, once a day. Click the version number at the top right to check, or to turn it off. It sends nothing about you or your project.

## 2.1.0

- Lines: one dock for everything that draws a line. It takes the place of Web and Trails, and what you made with them keeps working. New: Flag, Chain, Ribbon, several lines from each layer, and Zigzag, a line between two paths.
- Deform: four new Deformers. Cut takes equal parts of any path, exactly. Flag makes each part arrive later. Window keeps everything inside a frame. Stretch by Speed changes the form with the move.
- Deform: letters on a tight curve of Spline Wrap no longer pile up.
- Cloner: clones that always touch each other along a path, and sizes from a Graph.
- Cloner: in 3D, show only the front of a volume or a faint back, give layers another back, make them look at the camera or at another layer, and cut the arrangement by an axis.
- Cloner: with nothing selected, start with a circle, a square, a triangle or a cube.
- Signals: Graph, a drawn curve that moves many layers, letters or clones, each one at its own point.
- Signals: Spring, for keys that go past and settle, on the beat if you want.
- Bento: show the layout as lines, in a single layer, with a circle where they meet.

## 2.0.1

- Fixed: Jiggle cut the wobble short, or drew it with the wrong size, when Damping was low. Now it lasts until it really ends, up to ten seconds, and any Damping and Frequency follows a real spring.
- Jiggle takes about a third less time with its first values. With a very low Damping it takes longer than before, because it follows the whole wobble.
- For a Jiggle made before, select it and click **Update wobble** in the Deform dock.

## 2.0.0

- One window with every panel as a dock, and a new interface.
- Formations: the same clones draw one form after another. The poses are your own shapes, texts, masks or Cloners. A clone follows a line or fills a container, with a fixed size, and the poses can move.
- Formations: a picture or a composition with transparency can be a pose, and a Formation can be saved as a preset.
- Particles: shapes, pictures, compositions and texts that leave from a line, a box, an ellipse, a path or a point, one by one so they do not overlap. Flow is live. Fill simulates them until they fill the frame.
- Actions on many clones take less time: Fields, Deformers, presets, Bake, simulations and Remove.
- Fixed: in a duplicated composition, or in an imported project, Cloners lost their sources and Update removed their clones. Deformers, Balloons and physics settings also keep their layers now.
- Fixed: locked layers stopped Update, Remove and other actions halfway. They are unlocked while the panel works, and locked again.
- Fixed: Deform read the whole composition again and again with many clones selected, and After Effects felt slow.
- Bento: in Ring, the preview and the starting layouts are drawn as rings, and their edges can be dragged there.

## 1.12.0

- Formats: a new panel. The same composition in 9:16, 4:5, 3:4, 1:1, 4:3, 16:9 or your own size, with its layers placed again: groups, Cloners, Bentos, Deformers, keys and cameras.
- Long texts go in two or three lines. Safe area as a guide, and margins for each format.

## 1.11.0

- Deformers for 3D layers, with depth and a third axis. Layers can stay whole, bend in their own plane, or really bend in depth, without visible cuts, from a composition that can be changed and animated inside.

## 1.10.0

- Deform: a new panel with 32 Deformers for text, shapes, pictures and clones. Bend, Twist, Bulge, Shear, Taper, Squash & Stretch, Spherify, Wrap, Melt, FFD, Mesh, Spline Wrap, Spline, Spline Rail, Shrink Wrap, Displacer, Formula, Wind, Explosion, Explosion FX, Shatter, Smoothing, Bevel, Morph, Jiggle, Collision, and six for lines: Break, Dash, Pulse, Electric, Branch and Catenary.
- A layer can have several, in order. Fields can limit where a Deformer acts.
- A Deformer goes with its layer, and Slide moves the bend along its axis.
- Morph turns a word into another one letter by letter, with turns and a delay between letters if you want.
- Spline Wrap goes over the line, on it or under it, upside down or the other way.
- Bake with a cache that can change its speed, its offset and its loop.
- Physics: Return takes a body back to its place after something pushes it.
- Fixed: Balloon, and Bento from selected layers, did not work in 1.9.0.

## 1.9.0

- Trails: the path that a layer or a clone leaves behind, as an ordinary stroke, in frames, in beats or since the start. Keep as path turns it into a fixed path that a Cloner can follow.
- Presets: a Cloner with its Fields, Palette, Envelopes, rigs, Webs and trails, saved as a file and ready for other layers and other formats. 16 are included.
- Two examples of trails.

## 1.8.0

- Palette: up to 10 colors on a null, for clones and for ordinary layers. In order, at random with exact amounts, by row, column, source or Field, or as a gradient. The colors can move with an Envelope.
- Web: lines between clones or layers, near, nearest, in sequence or back to one point, with fade, sag and reveal. Spider web rings are an option.
- The Cloner panel has tabs.
- Changing the mode of a Cloner keeps the controls made by an Envelope and the delay in beats.
- Two examples of lines.

## 1.7.0

- Signals: a new tab in the Motion Fields panel.
- Envelope: Attack, Decay, Sustain and Release, started by one instrument of a song: kick, bass, claps, hats, melody or all. The hits are keys, and the work area can follow another instrument.
- It can also start on beats, bars, a pattern or markers.
- Offset in frames, for an Envelope, for one link or for an Audio Field, to go before or after the sound.
- Link any property to an Envelope: it goes and comes back, or goes on with every hit. Also the next line of a text, layers that take turns or add up, Audio Fields and rigs.
- Beat Grid: finds, taps or takes the tempo of a song, also when it changes. Listen plays it with a click on every beat.
- Snap keys, or layers, to the closest bar, beat or part of a beat. Delay and Time Offset of a Cloner in beats.
- Audio Field: Start Radius, so waves come out of what is in the middle.
- Six new examples with music by Wonderlust Beats.

## 1.6.1

- Pendulums: with a rigid line each body turns with it. A row of them can pass a hit from end to end.
- Impact color: bodies that don't move can flash too, and any body can be left out.
- Bento: Fixed corners, a third way to put one picture across all the cells. Each part stretches with its cell, without a limit.
- Bounciness goes up to 2, to throw bodies back like a bumper.
- Demos: Pinball is new. Pendulums, Chain and One picture, many windows changed.

## 1.6.0

- Soft bodies in Physics: each body is Hard or Soft, and both collide with each other. Softness, Volume and Recovery for each one. Shapes and text get keys in their paths. Images, video and compositions get a Bezier Warp.
- Grow to: bodies grow or shrink while they collide. Hard ones stop when they jam, soft ones close the gaps.
- Balloon: a button that inflates shapes and text. Every point of the path is a fold, so you place them, and each segment swells between two. It is flat, with a 3D look as an option, and it works with soft bodies.
- Physics reads the real outline of star and polygon shapes.
- Physics settings take less room in the composition, so more bodies fit.
- Demos and documentation: every example has new colors, type and words.

## 1.5.0

- Rigs: a new tab in the Motion Fields panel. A slider, an XY pad or an XYZ pad blends saved states of any layer. Click a state, change the layers, click the next one.
- They drive Transform, effects, colors, masks, shape contents, cameras and lights, and also Fields, Cloners and Bentos.
- The handle can be keyframed, or follow an audio signal.
- Removed: several layouts in one Bento. The ones made in 1.4 keep working. If you change one in the panel, the layout in use stays.

## 1.4.2

- Bento: a fourth panel that makes layouts of cells that share their edges. Move one handle and the rest adapts, free or in proportion. Every handle only moves along its axis, its arc or its radius.
- Circles in a container: when one grows, the others give it room. Live and without physics.
- A ring version of the same layouts.
- Gap, margins and corners, rows and columns that slide, a focus that makes one cell grow, and several layouts.
- Start from your own grid: the selected layers, one shape layer with several boxes, or the guides of the composition.
- Content: images, video, text and compositions inside the cells, with size, place, inner margin and stretch limit by hand.
- One picture across all the cells, never stretched. It is whole when the gap closes, and its scale and place can be animated for all of them at once.
- Fields can make cells grow, and move, turn or color them.
- Cloner: in Shape mode, several layers or a Bento can be used as places, with one clone on each.

## 1.3.2

- Physics no longer shows "null" before layers are loaded.

## 1.3.1

- Panels no longer open black. Their code is now in separate files, so After Effects has time to show them.

## 1.3.0

- Cloner: a third panel that repeats layers in eight modes: Linear, Radial, Grid, Honeycomb, Path, Shape, Primitive and Matrix. In 2D and 3D.
- Clones are real layers that follow the Cloner live. They can be fixed or scattered, aligned, changed step by step or at random, baked and released.
- Several sources in order, at random, shuffled or in blocks. A different word, number or font on each clone. Compositions and video with a delay per clone.
- Delay: each clone follows the one before. Push apart: moves the clones that overlap.
- Fields and Physics accept a Cloner and reach every clone.
- Step Field: strength by order, for clones, letters and layers.
- After Effects meshes: they can be cloned, used as a guide, and moved by Fields.
- 3D models: Fields and physics move a 3D null that is created the first time. After Effects does not allow effects on the model itself.
- Baked keys follow the original movement more closely. Smoothing a key could move it up to 7 pixels away in fast curves.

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
