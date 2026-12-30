# Reference

New here? Start with the [overview](overview.md).

**Fields:** [Dock](#the-fields-dock) · [Types](#field-types) · [Results](#what-happens-to-the-layers) · [Strength](#shaping-the-strength) · [Color](#color) · [Direction](#direction) · [Drift](#drift) · [Stacking](#stacking-fields) · [Bake](#bake) · [3D](#3d-fields) · [Layer types](#layer-types) · [Sound](#sound)

**[Live Animation](#live-animation)** · [Recording](live-animation.md#record-a-take) · [Motion Smooth](live-animation.md#smooth-position-keys) · [Motion Sketch](live-animation.md#import-a-motion-sketch)

**Rigs:** [Dock](#the-rigs-dock) · [With everything else](#rigs-and-everything-else)

**Signals:** [Envelope](#envelope) · [Earlier or later](#earlier-or-later) · [What it moves](#what-an-envelope-moves) · [Beat Grid](#beat-grid) · [Spring](#spring) · [Graph](#graph)

**Cloner:** [Dock](#the-cloner-dock) · [Modes](#modes) · [Fixed and scatter](#fixed-and-scatter) · [Align](#align) · [What is seen in 3D](#what-is-seen-in-3d) · [Every clone](#changing-every-clone) · [Sources](#sources) · [Text](#text-on-each-clone) · [Time](#time) · [Fields and physics](#fields-and-physics-on-clones) · [Bake and release](#bake-and-release)

**Palette, lines and presets:** [Palette](#palette) · [Lines](#lines) · [Presets](#presets)

**Formations and Particles:** [Formations](#formations) · [Particles](#particles) · [Flow](#flow) · [Fill](#fill)

**Bento:** [Dock](#the-bento-dock) · [Your own grid](#from-your-own-grid) · [Edges](#edges) · [Circles](#circles) · [Ring](#ring-1) · [Slide](#slide) · [Focus and grow](#focus-and-grow) · [Content](#content) · [As lines](#as-lines) · [Values](#values-for-other-properties)

**Deform:** [Dock](#the-deform-dock) · [Each layer](#what-it-does-to-each-layer) · [The Deformers](#the-deformers) · [Bake and cache](#bake-and-cache) · [3D](#deformers-in-3d)

**Physics:** [Dock](#the-physics-dock) · [Bodies](#bodies) · [Soft bodies](#soft-bodies) · [Grow](#grow) · [Start](#when-physics-starts) · [Forces](#fields-as-forces) · [Threads](#threads) · [Keys](#keys) · [Impact color](#impact-color) · [3D](#3d-physics)

**Balloon:** [Make one](#balloon) · [3D look](#3d-look)

**Formats:** [Dock](#the-formats-dock) · [What it does](#what-it-does-with-the-layers)

**More:** [How it works](#how-it-works) · [Limits](#limits)

# Fields

A Field is an area with a strength from 0 to 1 and a direction. Layers inside it change according to both.

## The Fields dock

![The Fields dock](img/panel-fields.png)

| Action | What it does |
|---|---|
| A Field type | Adds a Field and links the selected layers to it |
| Add, Remove | Links or unlinks the selected layers. Works at any time |
| The Field name | Selects the Field, to edit it in Effect Controls |
| The layer count | Selects every layer it affects |
| Text reacts per | Character keeps the text editable and moves each letter. Whole layer treats it as one object |
| Update text | Run it after changing the words, font or size |
| Split letters | One shape layer per letter, parented to a null. The original is kept, hidden |
| Bake, Bake drift, Back to live | See [Bake](#bake) and [Drift](#drift) |
| Make audio signal | See [Sound](#sound) |
| Find motion in the map video | See [Drift](#drift) |

A Field is a guide shape layer, so it does not render. You can keyframe its Position, Rotation and Scale, parent it to a null, or trim it to act for part of the timeline. A layer can use up to 24 Fields.

## Field types

### Circle

![Letters pushed by a circle](img/01.gif)

Strongest at the center, zero at **Radius**. Everything inside **Inner Radius** gets full strength.

Letters change order when Push / Pull is larger than about two thirds of the Radius. Raise the Radius to keep them in sequence.

### Ring

![A ring over a grid](img/03.gif)

Strongest halfway between **Inner Radius** and **Radius**, zero at both. Keyframe both for a shock wave.

### Box

![A box over a grid](img/04.gif)

Strongest at the center, zero at the sides. **Width**, **Height**, and **Depth** in 3D. **Inner %** is the part with full strength.

### Linear

![A title entering](img/05.gif)

A ramp along the arrow, 0 at the start and 1 from the tip on. **Width** is its length.

### Noise

![Floating letters](img/06.gif)

A smooth pattern that changes with no keyframes.

| Control | What it does |
|---|---|
| Noise Scale | Size of the pattern. Large values make neighbors move together |
| Speed | How fast it changes |
| Evolution | Manual offset. Set Speed to 0 and keyframe this for full control |

### Random

![Scattered tiles](img/07.gif)

One fixed value per layer or letter. **Seed** changes the arrangement. Its position does not matter.

### Map

![Tiles scaled by an image](img/08.gif)

The brightness of a layer is the strength: white is 1, black is 0.

| Control | What it does |
|---|---|
| Map Layer | An image, video or precomp. It can be hidden. Precompose it if it uses effects, or if it is text or a shape |
| Map Time | Live reads the current frame. First Frame always reads the first one, even if the map moves |
| Width, Height | The area it covers |

### Star

![A star over a grid](img/23.gif)

Strongest at the center, zero at the outline. **Points** is the number of tips, **Radius** their reach, **Inner Radius** the depth of the valleys, **Core %** the part with full strength.

### Spiral

![Arrows on a spiral](img/24.gif)

Strongest along the arms. **Turns** sets how many, **Arm Width %** how thick.

### Path

![An effect along a curve](img/25.gif)

Strongest on a curve, zero at **Radius** pixels from it. Edit the curve in Contents > Path > Curve, or paste a mask path there. It can be animated.

**Reach Start %** and **Reach End %** choose the part of the path that acts. Keyframe them to make the effect travel. **Reach Softness %** fades the ends.

### Audio

![Sound waves over a grid](img/28.gif)

A sound that spreads from a center.

| Control | What it does |
|---|---|
| Audio Signal | The null to listen to. See [Sound](#sound) |
| Shape | Circle, sized by Radius, or Box, sized by Width and Height |
| Emit From | Center, or Edge to send the wave inward |
| Wave Speed | Pixels per second |
| Start Radius | How far from the center the waves start. Use the size of what is in the middle, so they come out of it right on the sound |
| Offset | Frames later, or earlier under 0 |
| Fade % | How much the wave weakens on the way |
| Ripples | Waves per second. Above 0, layers move back and forth, as on water |

### Step

![A Step Field running through clones](img/40.gif)

Strength by order instead of place: the first layer gets 0 and the last gets 1. Clones follow their number, letters their position in the text, and other layers the order in which they were selected.

| Control | What it does |
|---|---|
| Steps | How many layers it takes to go from 0 to 1 |
| Offset | Moves the start. Keyframe it to run through the layers |
| Repeat | Starts again every time Steps is reached |

Where the Field is placed makes no difference.

## What happens to the layers

These are the values at full strength.

| Control | Effect |
|---|---|
| Push / Pull | Pixels along the direction of the Field. Usually away from the center, or toward it if negative |
| Position | Fixed offset in X, Y and Z |
| Rotation | Degrees. 3D layers also get Rotation X and Y |
| Scale %, Opacity % | 100 changes nothing |
| Orient % | Turns layers toward the center, or along the direction of the Field |
| Orient Angle | Added to that aim. Use 90 if the artwork points up |
| Random % | Varies Position and Rotation per layer |
| Seed | Another random arrangement |

Each affected layer also has a **Field Strength** slider, to reduce the effect on that layer only.

## Shaping the strength

| Control | What it does |
|---|---|
| Strength % | Scales everything. The one to keyframe for turning a Field on and off |
| Min %, Mid %, Max % | Output at the edge, in the middle and at the center. They can go below 0 or above 100 |
| Mid Position % | Moves the middle point |
| Smooth | Eases each half |
| Invert | Swaps inside and outside |

For example, Min 0, Mid 100, Max 0 acts only halfway to the center.

## Color

![A gradient following a Field](img/09.gif)

**Color Mix %** turns color on. **Color Mode** decides how strength becomes color.

| Mode | Result |
|---|---|
| Solid | Color 1, more visible where the Field is stronger |
| 2, 3 or 5 Colors | A gradient from Color 1, at zero strength, to the last color, at full strength |

It works on native text, letter by letter. If several Fields give color, the strongest one shows on each layer. On native text it is the last one linked.

## Direction

![Arrows dragged by a Field](img/27.gif)

Push / Pull, Orient %, Drift and most forces follow the direction of the Field.

| Direction | Points |
|---|---|
| Automatic | Whatever suits the type: outward in Circle, along the arrow in Linear, along the curve in Path |
| Outward | Away from the center |
| Around | In circles around the center |
| Along X Axis | Where the Field layer points. Turn the layer to aim it |
| Field Motion | Where the Field itself is moving. Full strength at 1000 px per second |
| Brightness | Map only. Toward the lighter parts |
| Vector Map | Map only. Red is X, green is Y, middle gray is still |

## Drift

![A moving noise carrying arrows](img/31.gif)

Push / Pull moves a layer and brings it back as soon as the Field weakens. Drift adds up: each layer starts at its own position and every frame carries it a little further, wherever it is by then.

| Control, on the Field | What it does |
|---|---|
| Drift Speed | Pixels per second at full strength. 0 turns it off |
| Drift Return % | 0 lets layers keep going. Higher values pull them back to where they started |

Set Drift Speed, select the layers and click **Bake drift**. The result is a few keys on Baked sliders. If you change the Field, click **Back to live** and bake again.

It works with any Field. A Noise Field makes layers wander, a Spiral makes them orbit, a Path carries them along.

### Following a video or a moving noise

1. Add a Map Field and choose the footage in **Map Layer**.
2. With the Field selected, click **Find motion in the map video**. The panel compares each frame with the one before and stores the directions once, next to your project. The first frame has nothing before it, so it is still.
3. Select the layers and click **Bake drift**. Drift Speed is already set so they move as much as the image does.

It needs texture and contrast: where the image is flat there is nothing to follow. It also needs movement from one place to another. A noise that only evolves in place has no clear direction, so for that use a Noise Field.

## Stacking Fields

![Two Fields on the same dots](img/26.gif)

Several Fields on the same layer add up, and each can do a different job: one moves, another colors.

Set **Blend** to **Mask** and that Field stops changing layers. It limits where the others act.

## Bake

Live Fields are calculated on every frame. When a move is approved, select the layers and click **Bake**. Their movement becomes a few keys on sliders named Baked X, Baked Rotation and so on, and the layer name gets **[Baked]**. A Field gets the tag once all its layers are baked.

**Back to live** removes those keys and brings the expressions back.

Bake covers the work area. Native text stays live, letter by letter: use Split letters first to bake it.

## 3D Fields

![Cards flipping](img/12.gif)

Fields work on flat 3D layers. Circle becomes a sphere, Ring a hollow sphere and Box a volume. Push / Pull then moves layers in Z as well. 3D models and After Effects meshes work too, as one piece: the first time, a null named after the model with **Control** is created, and the Field moves that null.

## Layer types

| Layer | With Fields | With physics |
|---|---|---|
| Text | Per character, still editable, or as a whole | One body, or one per letter after Split letters |
| Shape | Whole layer | Its real outline. Open paths collide as thick as their stroke. Repeaters use the bounding box |
| Solid | Whole layer | Rectangle, or its mask |
| Image, video, precomp | Whole layer | Outline from the alpha channel at the current time |
| Masked layer | Whole layer | Its Add masks |

3D text reacts as a whole.

## Sound

1. Select a layer with audio and choose the frequencies: full range, low, mid or high.
2. Click **Make audio signal**. A null appears with a **Level** from 0 to 100.

| Control | What it does |
|---|---|
| Peak | The volume that counts as 100. Set automatically |
| Floor | Anything quieter counts as 0 |
| Mid % | The point of the volume range that lands at 50. Lower it to bring up quiet sounds |
| Attack, Release | Seconds to rise and to fall |

Use it in an [Audio Field](#audio), or link Level to anything with the pick whip. For the hits of a sound instead of its volume, use an [Envelope](#envelope).

For sound inside a precomp, run Convert Audio to Keyframes in After Effects, select the null it makes and click Make audio signal. The level is the volume of the whole file. To separate instruments, use one file for each.

# Live Animation

**Record selected** captures a move at the composition frame rate. Choose **Drawing pad** to draw X and Y offsets or **Viewport (experimental)** to sample layers in the viewer. **Stop** trims idle ends and writes native Position keys from the playhead. Confirming a new recording over existing keys replaces the whole track.

**Load selected keys** reads an existing move. **Motion Smooth** previews the path and key count. **Apply smoothing** writes it. Use **0%** to recover the unsmoothed move, **Delete take** to restore Position from before recording, or **Clear preview** to unload the panel without changing the animation.

See the [Live Animation guide](live-animation.md) for multiple layers, separated dimensions, backups and Motion Sketch import.

# Rigs

![Four poses of the same layers, and everything between them](img/64.gif)

A rig blends saved states of any layer. You pose the layers once per state, and one handle takes them from any state to any other.

## The Rigs dock

![The Rigs dock](img/panel-rigs.png)

1. Select the layers and choose a rig.
2. Click a state in the panel. The layers show that state alone. Change them in After Effects: move, turn, scale, colors, effects, paths.
3. Click the next state and repeat. What you changed is kept. There is no save button.
4. Click **Done**. Drag the handle in the composition, or the dot in the panel. Keyframe the Position of the handle to animate it.

| Rig | States |
|---|---|
| Slider | 2 to 9 in a row. Add state and Remove state change how many |
| XY pad | 4 corners. **Center** adds a fifth |
| XYZ pad | 8 corners: 1 to 4 in front, 5 to 8 at the back. A second handle moves the depth |

| Action | What it does |
|---|---|
| Blend | Linear, or Smooth, which slows down near each state |
| Add layers, Take out | Changes which layers belong to the rig. The ones taken out stay as they look |
| Select handle, Select layers | Selects them in the timeline |
| Follow signal | The first direction follows the Level of the selected [audio signal](#sound) or [Envelope](#envelope) |
| Remove rig | Removes it. The layers stay as they look |

A rig only takes what differs between states. It can drive Transform, effects, colors, masks, the contents of shape layers, cameras and lights.

![Five states in a row](img/65.gif)

- Paths blend point by point when they have the same number of points. Otherwise the nearest state wins.
- Menus and checkboxes do not blend: the nearest state wins.
- Properties with keyframes or with an expression of yours stay out, and the panel says how many.
- An effect added while a state is open belongs to all of them. Change its values in another state to blend them.

![Turn on X, size on Y and distance on Z](img/66.gif)

## Rigs and everything else

A rig can drive Fields, Cloners and Bentos, because their controls are effects like any other: select the Field and choose a rig. It can also drive the handle of another rig.

A Field can act on layers that follow a rig. The Field works on what the rig gives. Bake keeps both.

**X %**, **Y %** and **Z %** in the rig layer hold the values. Keyframe them, or link them to anything with the pick whip: the handle shows where they are. **Pad Width** and **Pad Height** change the size of the pad.

# Signals

![Each word hears one instrument](img/75.gif)

The Signals dock turns a song into movement. An **Envelope** goes up and down with every hit of one instrument, and moves whatever you link to it. A **Beat Grid** knows the tempo, for what has to be even.

![The Signals dock](img/panel-signals.png)

## Envelope

1. Select the layer of the song.
2. Click the instrument to follow. The panel finds its hits and writes them as keys.
3. Link what should move.

| From the sound | It follows |
|---|---|
| Kick | The bass drum |
| Bass | The bass line, also when a kick plays on top |
| Clap | Claps and snares |
| Hats | Hats and shakers |
| Melody | Chords and melodies: piano, guitar, synths |
| All | Everything that starts |

It works on the finished song, so some hits can be missing or extra. They are keys in **Hits**: delete them, move them or add your own. **Sensitivity** finds more or fewer. If you have the instruments in separate files, use those with All.

![One letter on every chord](img/74.gif)

To follow the piano in one part and the bass in another, set the work area, choose **The work area** and pick the instrument. The hits outside it stay as they are.

| From the time | What it does |
|---|---|
| Beats, Bars | Every one, or every few of them |
| Pattern | Steps you turn on and off. Click a step for full, soft or off, or type them: `x` full, `o` soft, `1` to `9` for other strengths, `-` silence |
| Markers | Every marker of a layer. Select the layer before you click. A number from 1 to 99 in the marker is its strength |

### Earlier or later

Something can be exactly on the sound and still look late, because it takes a few frames to be seen. **Offset** moves everything the Envelope does, in frames. Under 0 it goes before the sound. **−1** and **+1** move it one frame.

To move only one thing, set **with offset** before you click Link. It stays on the layer as a control. Audio Fields have their own **Offset**.

### The shape of a hit

![Four envelopes on the same notes](img/76.gif)

| Control | What it does |
|---|---|
| Attack | How long it takes to go up |
| Decay | How long it takes to go down to Sustain |
| Sustain | Where it stays while the hit is held |
| Gate | How long each hit is held. 0 is Attack plus Decay |
| Release | How long it takes to go to zero after that |
| Curve | Over 0 it moves fast first. Under 0, slow first |
| Strength | How much the strength of each hit counts |
| From, To | The values without a hit and at the top. From 100 to 0 makes things duck on every hit |
| Units | Beats of the grid, or seconds |

A new hit starts from where the last one was, so nothing jumps. Hits show on the closest frame.

## What an Envelope moves

Click the names of one or more properties in the timeline, such as Scale, and click **Link**. How much each one moves is a control on the layer, named after the property, such as **Beat - Scale**.

![A quarter turn on every bass note](img/78.gif)

| On each hit | What it does |
|---|---|
| Goes and comes back | The property follows the curve |
| Goes on | The property moves one more time and stays, such as 90° more. The Attack sets how fast, or the Decay when there is no Attack |

Any property works, also the controls of Fields, Cloners, rigs and Bentos. Colors go to the color you choose. Properties that already have an expression stay out.

| Also | What it does |
|---|---|
| Next line on each hit | Each line of a text takes its turn. With one line, each word does |
| Layers take turns | Shows the selected layers one at a time |
| Layers add up | Every hit adds the next layer |
| Use in Audio Field | The Field sends a wave with every hit |
| Follow signal, in Rigs | The first direction of a rig follows the Envelope |

![One text layer](img/77.gif)

**Level**, **Count** and **Smooth Count** are controls of the Envelope, ready for the pick whip.

Linked properties can move bodies too: link the Strength % of a Field with a force, and physics gets a push on every hit.

## Beat Grid

One guide null for the composition. Its markers are the bars, with their number, and the beats.

| To make it | When |
|---|---|
| Find beats | You have the song. Select its layer first. It finds the tempo, the first beat and the bars |
| Tap | You tap along. With a song, it plays in the panel: start on the first beat of a bar |
| Type the BPM | You already know it |

**Listen** plays the song in the panel with a click on every beat, from the current time. Use it to check the grid. If the clicks are twice as fast or half as fast as they should, click **÷2** or **×2**.

| Control | What it does |
|---|---|
| BPM, First Beat | The tempo, and the second where the first bar starts |
| Beats per Bar | 4 in most music, 3 in a waltz. If the bars look wrong, change it or move First Beat |
| Swing % | How late every other step comes, in patterns and when you snap |
| Beat | The number of the current beat, from 0, for your own expressions |

**Tempo** is Fixed, or **Follows the song** when people play it and it speeds up or slows down. Then the grid has one key per beat in **Beat**. Move a key if a beat is not in its place. Find beats chooses one or the other for you.

### Snap to the beat

Select keys and click **Snap keys** to move them to the closest bar, beat, or part of a beat. Their easing and their path stay as they are. A key does not move if another one is already there. With layers and no keys, the layers move so that they start on the beat.

### Delay in beats

Select a Cloner to set its **Delay** and its **Time Offset** in beats. 0 goes back to frames.

## Spring

![It settles on the beat](img/122.gif)

Select two or more keys and click **Spring keys**. The value goes past, comes back and settles, with one key at every peak, so you can edit the result by hand.

| Control | What it does |
|---|---|
| Turns | How many times it changes direction before it stops |
| Size | How far past the end it goes the first time |
| It stops | At the next key, or on the beat: some beats later, exactly on the Beat Grid |

## Graph

![A drawn curve that moves anything](img/121.gif)

A Graph is a curve on a guide layer. Many layers read it at the same time, each one at its own place, so one drawing moves all of them. Edit the curve with the Pen tool.

1. In **Signals**, choose a curve: Hill, Rise, Fall, Valley or Wave.
2. Click the names of one or more properties in the timeline and click them in **Link**. **Size**, **Height**, **Place**, **Turn** and **Opacity** link the selected layers without going to the timeline.
3. How much each one moves is a control on the layer, such as **Graph - Scale**.

| It reads | Where each layer looks at the curve |
|---|---|
| Where each layer is | Its place over the curve, from left to right |
| The order of the layers | The first one at the start, the last one at the end |
| The time | All of them at the same point, which goes through the curve in **Length** seconds |
| Its Position % | All of them at the point you choose. One key moves everything |

**From** and **To** are the values at the bottom and at the top. **Shift** slides the curve, and **Loop** repeats it. With a text selected, **Letters** gives each letter its own size, and the text makes room for them. A Cloner can take the [sizes of its clones](#sizes-from-a-graph) from a Graph.

# Cloner

A Cloner repeats layers in a pattern. The clones are real layers, parented to a guide layer with all the controls. They follow it live: change a control or keyframe it, and the whole arrangement moves.

## The Cloner dock

![The Cloner dock](img/panel-cloner.png)

1. Select the layers to clone, in the order you want them.
2. Choose **2D** or **3D** and click a mode. The clones appear, the timeline hides them, and the originals stay as hidden models.
3. Edit the Cloner in Effect Controls. Move, turn or scale the Cloner layer to move everything.

| Action | What it does |
|---|---|
| Update | Adds or removes clones to match the controls. Changes made by hand on clones stay |
| Rebuild | Makes every clone again from its source. Use it after editing a source. Changes made by hand are lost |
| A mode | Changes the arrangement. Shared controls keep their values |
| Select clones | Selects them all |
| Show clones in timeline | Turns the timeline switch for shy layers on or off |
| Bake, Release, Remove | See [Bake and release](#bake-and-release) |
| Clone this Cloner | Makes a new Cloner that repeats this one |

With nothing selected, **Or start with** makes a Circle, a Square, a Triangle or a Cube to clone.

An expression cannot create layers. Below the number of clones that already exist, Count is live and can be keyframed. Above it, the panel shows how many are missing: click **Update**. If Count has keys, Update makes enough clones for the highest one.

A Cloner can have up to 1,000 layers. See [Limits](#limits) for speed.

## Modes

### Linear

![A word repeated along a line that bends](img/37.gif)

| Control | What it does |
|---|---|
| Count | Number of clones |
| Step Position | Distance to the next clone |
| Spacing | Per Step, or Total: Step Position is then the length of the whole line |
| Bend | Degrees the line turns at every step. Makes arcs, circles and spirals |
| Spacing Growth % | Each step compared with the one before |
| Centered | The middle clone stays on the Cloner |

### Radial

![Words around a circle](img/38.gif)

| Control | What it does |
|---|---|
| Count, Radius | Clones per ring and size of the first ring |
| Start Angle, End Angle | 0 is up. More than 360 gives several turns |
| Offset Angle | Turns the clones around the ring |
| End Radius % | Radius at the end compared with the start. Makes spirals |
| Rings, Ring Spacing | More rings, and the distance between them |
| Plane | 3D only. XY faces the camera, XZ lies flat like a carousel |

With Step Position in Y and XZ, a ring becomes a helix.

### Grid

![A Circle Field over a grid of clones](img/39.gif)

| Control | What it does |
|---|---|
| Count X, Y, Z | Columns, rows and layers in depth. Z is 3D only |
| Spacing X, Y, Z | Distance between clones, or the full size when Spacing is Total |
| Form | Box, Ellipse in 2D. Box, Sphere, Cylinder in 3D |
| Fill % | 100 is solid. Lower values empty the inside and leave a border |

Clones outside the form exist but are transparent.

### Honeycomb

The controls of Grid, and two more. **Row Offset %** moves every other row, and **Offset By** applies it to rows or columns.

### Path

![Leaves that travel along a curve](img/41.gif)

Edit the curve with the Pen tool, inside the Cloner. Or select the Cloner together with a layer that has a path and click **Use selected path**. A mask or a single Bezier path stays linked, and the clones follow its animation. Text, rectangles and ellipses are copied.

| Control | What it does |
|---|---|
| Distribute | Count spreads them evenly. Distance places one every so many pixels. Path Points uses the points of the path. Touching gives them the size to fill the path without a space between them |
| Start %, End % | Part of the path to use |
| Offset % | Moves the clones along the path |
| Loop | Clones that leave one end come back through the other |
| Path Spread | Moves clones away from the path at random |

![Every clone touches the next one](img/115.gif)

**Always touching** counts every clone as a circle. Change its size with Random Scale %, Step Scale % or a Graph, and the others make room: each one touches the next, from the start to the end of the path, also in the corners.

### Shape

![Dots that gather into a word](img/46.gif)

Fills a shape, a mask or a text. Select it together with the Cloner and click **Use selected shape**.

| Control | What it does |
|---|---|
| Shape Distribute | Outline, Fill or Path Points |
| Count | Number of clones |
| Size % | Opens or closes the arrangement from its center |

These places are worked out once. After changing the shape, Count or Shape Distribute, click **Update**.

**Your own arrangement.** Place some layers by hand, select them together with the Cloner and click **Use layers as places**. There is one clone at the middle of each layer. If any of them is rotated, Align turns on and the clones follow the angle. A Bento also works: one clone per cell. The places are copied, so use it again after moving them.

### Primitive

![Dots over a sphere](img/49.gif)

3D only. Clones on a Sphere, Cube, Cylinder, Cone, Torus or Plane.

| Control | What it does |
|---|---|
| Distribute | Surface, Volume, Rows or Edges |
| Radius, Height, Width, Depth | Size. Each form uses the ones that apply |
| Top Radius | Cone |
| Pipe Radius | Torus |
| Rows | How many rows, with Distribute on Rows |

Select an After Effects mesh together with the Cloner and click **Use selected mesh** to take its form, its size and its place. The size stays linked.

### Matrix

![Petals on the points of a moving ring](img/47.gif)

Places clones on the points of another Cloner and follows it. Use it to combine two patterns, or to put different layers on the same one.

## Fixed and scatter

![A grid that scatters and comes back](img/42.gif)

**Fixed** keeps the exact pattern. **Scatter** spreads the clones at random inside the same area: the box of a Grid, the disc of a Radial, the length of a Path. The buttons set **Scatter %** to 0 or 100. In between, and with keys, one turns into the other.

**Scatter Evenness %** at 100 keeps the clones apart. At 0 they can form groups. **Seed** gives another arrangement.

### Push apart

![The same clones, before and after](img/55.gif)

Moves the clones that overlap until none do, with the space you ask for between them. It reads the size of each clone at the current time. Round shapes count as circles, the rest as boxes, and in 3D everything counts as a sphere.

It runs when you click it, not live, and stays as an offset in the Position of each clone. Click it again after changing the arrangement. **Clear** takes it away, and so do changing the mode and Rebuild.

## Align

| Option | Clones turn toward |
|---|---|
| None | Nothing. They keep the rotation of the source |
| Along | The direction of the line, circle or path |
| Outward, Inward | Away from the center, or toward it |
| Target | The layer chosen in Target Layer |
| Camera | 3D only. The camera, always |

**Align Angle** is added to it. In 3D, **Align Axis** chooses which side of the layer points there: its Front, its Top or its Side.

## What is seen in 3D

![Only the clones in front](img/117.gif)

A Primitive has a front and a back. **Of the volume** shows All, only the **Front**, a **Faint back** or only the **Back**. In Effect Controls they are **Front Opacity %** and **Back Opacity %**. For a grid of points over a donut, use a Torus with Distribute on Rows, and join its clones with Lines.

![One layer in front, another one behind](img/118.gif)

A flat layer has two sides. These buttons work on the clones of the Cloner, or on the selected 3D layers.

| Sides | What it does |
|---|---|
| Both sides | The same layer from the front and from behind |
| Front, Back | It is only seen from that side |
| Another back | A second layer appears when the first one turns around. Select the front, and then the back. With a Cloner, select the Cloner and the layer for the back |

**Look at** makes 3D layers face the **Camera**, or **A layer**: the last one you selected. They keep looking at it while it moves. **Nothing** gives them their own angle back.

![3D layers that look at another one](img/119.gif)

**Cut by** hides the clones on one side of a plane: X, Y or Z, at the distance you choose. **The other side** shows the other half.

### Sizes from a Graph

![The curve gives the sizes](img/116.gif)

Select a [Graph](#graph) together with the Cloner and click **From a Graph**. The curve gives the size of every clone, from the first to the last. **Size Graph %** is how much.

A Cloner made before 2.1 shows **Add the controls of 2.1**. It keeps its values.

## Changing every clone

| Control | What it does |
|---|---|
| Clone Rotation, Clone Scale % | Same value for all |
| Step Position, Step Rotation | Added once per clone, so the last one gets the most |
| Step Scale %, Step Opacity % | Multiplied once per clone. 95 makes each one a little smaller |
| Random Position, Random Rotation, Random Scale % | Up to this much, different for each clone |
| Seed | Another random result |
| Delay | Frames each clone takes to follow the one before |

To adjust a single clone, edit it as any layer. Its own Position, Rotation, Scale and Opacity add to what the Cloner does.

### Delay

![A tail of clones that follow the first](img/54.gif)

Every clone sees the Cloner as it was a few frames earlier: its keyframes, its path and the movement of the layer itself. A change in Radius travels like a wave, and a moving Cloner leaves a tail. In 3D, clones follow the position of the Cloner late, but not its rotation. The points drawn by the Cloner do not show the delay.

## Sources

![Four shapes in random order](img/44.gif)

Text, shapes, solids, images, video, compositions, After Effects meshes and other Cloners. Drag the handles to change the order, clear the box to leave one out, or add more with **Add selected**.

| Order | With sources A, B and C |
|---|---|
| In order | A B C A B C |
| Random | Any of them each time. The number next to each source makes it come out more or less often |
| Shuffle | Random, but all of them appear before one repeats |
| Blocks | A A B B C C |

**New mix** deals them again. The order of the sources is independent from the arrangement: a Fixed grid can have random sources.

## Text on each clone

![A list of words in three fonts](img/43.gif)

If a source is text, write one word per line and click **Apply text**. **Numbers** fills the list with 1, 2, 3. To use several fonts, select a text layer that has the font, together with the Cloner, and click **Add font of selection**. The text of each clone stays editable.

## Time

![Compositions that start one after another](img/45.gif)

These controls appear when a source is a composition or a video.

| Control | What it does |
|---|---|
| Time Offset | Frames of delay per clone |
| Time Random | Extra delay, up to this many frames |
| Time Loop | Repeats the source for the whole composition |

## Fields and physics on clones

![Clones that fall and pile up](img/53.gif)

Select the Cloner and add a Field, or load it in Physics: both reach every clone. New clones made with Update get the same Fields.

Physics starts from the arrangement at the start frame. Clones with physics keys stop following the Cloner, and **Clear keys** in Physics brings them back.

## Bake and release

- **Bake** turns the movement into a few keys per clone, for the work area. **Back to live** undoes it, and makes the clones again from their sources.
- **Release** turns the clones into ordinary layers under a null, where they are at the current time, and removes the Cloner.
- **Remove** deletes the Cloner and its clones, and shows the sources again.

## 3D and meshes

![Cards in a ring](img/48.gif)

With **3D**, clones get the 3D switch and the modes work in depth. If any source is 3D, the Cloner is too.

![Spheres and cubes in a ring](img/51.gif)

The sphere, cube, plane, cylinder, cone and torus of After Effects can be sources from version 26.3. They need the Advanced 3D renderer. After Effects does not allow effects on them, so adding a Field creates a null per clone that carries it, and the mesh takes its color and opacity from there.

# Palette, lines and presets

Each one is a dock. Palette and Lines also work on ordinary layers.

![The Palette dock](img/panel-palette.png)

## Palette

A Palette is a null with up to 10 colors. Everything that uses it changes with it.

1. In the **Palette** dock, click a saved palette, paste hex codes, or select some layers and click **From selection**.
2. Select a Cloner, or the layers to color.
3. Click **Color**.

Shapes and text take the color in their real fill or stroke, so they stay clean vectors. Images, video and compositions get a tint, from black to the color. **Images in one color** makes them flat.

In a shape with several colors, the one at the back is the main one. The others take the next colors of the palette. **Only the main color** leaves the rest as they are.

| Colors go | Which color each clone takes |
|---|---|
| In Order | The next one. **Step** skips colors |
| Random | Any of them, with the amounts under each color: 7, 2 and 1 give 70, 20 and 10%. **New mix** deals them again |
| By Row, By Column | One color for each row or column. In a Radial, each ring or each spoke |
| By Source | One for each source |
| By Field | From the first to the last with the strength of the Fields on the clone |
| Gradient | From the first clone to the last |

**Blend one into the next** mixes neighbor colors instead of jumping.

Every color, amount and **Shift** is a control of the null, ready for keys. Shift moves all the colors along. The Cloner has its own **Palette Shift**, **Palette Step** and **Palette Seed**. An ordinary layer has **Palette Color**, the number of its color.

**Next color on** moves the colors with every hit of an [Envelope](#envelope).

**Save** keeps a palette as a file. **Own colors** gives the layers their own colors back.

## Lines

![The Lines dock](img/panel-lines.png)

One dock for everything that draws a new line: behind a layer, out of a layer, between layers, or between two paths. The result is one shape layer that follows live, also with Fields and physics.

### Follow a layer

![Everything leaves a mark](img/82.gif)

Select layers or a Cloner and click one of these. With a line selected and no layers, they change its kind.

| Kind | What it draws |
|---|---|
| Trail | The path that the layer leaves behind |
| Flag | A line held by the layer. Each part arrives a little later than the one before |
| Chain | A line that curls with the rotation of the layer, like a tail or a whip |
| Ribbon | A band that turns with the layer and gets wider with its Scale |

![Lines that arrive late](img/112.gif)

**A layer for each one** gives every line its own color and stroke. Width, color, dashes and taper are in the Stroke of the layer, and you can add Trim Paths. A Ribbon uses its Fill.

| Of a Trail | What it does |
|---|---|
| Length | In frames, or in beats when there is a Beat Grid |
| Whole path | Keeps everything since the start |
| Offset | The trail ends some frames before the layer |
| Smooth, A point every | Softness, and how exact it is |

| Of a Flag, a Chain or a Ribbon | What it does |
|---|---|
| Length | In pixels |
| Delay | How many frames later the far end arrives |
| Direction | Where the line goes. In a Chain and a Ribbon it is added to the rotation of the layer |
| Lines, Spread | Up to 60 lines from each layer, and the angle between the first and the last. 360 goes all around |
| Width | Of a Ribbon. It is multiplied by the size of the layer |

![It turns and changes size with the layer](img/113.gif)

![Draw it with a move, follow it with clones](img/83.gif)

**Keep as path** turns the line of this moment into a fixed path, on another layer. To put clones on it, select it with a Path Cloner and click **Use selected path**.

### Join layers

![Points that find each other](img/80.gif)

This is a Web. Select a Cloner, or two or more layers, and choose how to join them:

| Type | What it joins |
|---|---|
| Near | Every clone with the ones inside **Distance** |
| Nearest | Each clone with its closest ones. **Lines for each** says how many |
| Sequence | Each clone with the next one |
| Origin | Every clone with one point: the Cloner, or the layer you choose with **Use selected layer** |

![Every line goes back to one point](img/81.gif)

**Spider web rings** is an option of Origin. It adds curved rings between the lines.

| Control | What it does |
|---|---|
| Fade | Long lines get thinner until they disappear at the distance, so they come and go softly |
| Sag | The lines hang. With rings, the rings bend to the origin |
| Reveal | Draws the lines. With **One by one**, each line waits for the one before |
| Point size | A dot on each clone |

Its color is an ordinary fill, so a Palette can color it too.

### Between two paths

![One line between two paths](img/114.gif)

**Zigzag** goes from one path to the other and back. Select two layers with a path, and it follows them. With nothing selected, it comes with two paths of its own, in Contents.

| Control | What it does |
|---|---|
| Turns | How many times it goes across |
| Roundness | From points at 0 to waves at 100 |
| Start, End | The part of both paths that it takes |
| Reveal from, Reveal to | Draws the line |

Lines take longer with more clones. If previews are slow, click **Bake**: it writes the path on every frame of the work area. **Back to live** undoes it.

## Presets

![The Presets dock](img/panel-presets.png)

A preset is a whole arrangement, ready for other layers. 16 come with the panel.

- **To use one**, select your layers and click it. Your layers are scaled to fit the arrangement. Turn on **Layers keep their size** to leave them as they are.
- **To save one**, select a Cloner, write a name and click **Save**. The picture is the current frame.

It keeps the controls and keys of the Cloner, and also its Fields, Palette, Envelopes, rigs, Webs and Trails. If the clones had physics, it keeps the settings, and you simulate again in the Physics dock.

Sizes adapt to the composition. In a grid, the numbers of rows and columns change with the format.

Your presets are files, in `Documents/Adobe/Motion Fields/Presets`. Each one is a `.json` and a `.png` with the same name: copy both to share it. The ✕ moves them to a folder named Removed.

A preset does not keep your layers, other expressions, or a Matrix Cloner.

# Formations

![Dots that draw one form after another](img/102.gif)

![The Formations dock](img/panel-formations.png)

The same layers draw one form and then another, like a drone show. A Formation is a Cloner whose clones stand on the drawings you make: the poses.

1. Select what will draw the forms: a dot, a picture, a composition, or several. Choose how many clones, and click **New Formation**.
2. Select the layers with the forms, in order, and click **Add poses**. A pose is a shape layer, a text, a layer with masks, a picture or composition with transparency, a Bento or another Cloner. **As one pose** joins several layers in a single form. **Their places** puts one clone where each selected layer is.
3. Click **Make keys**, or animate **Pose** in Effect Controls. 1 is the first pose, 2 the second, and 1.5 is half way.

The layers of the poses are hidden and stay linked. Move them, turn them, animate their path or put a Deformer on it, and the clones follow live. The inside of a container moves with its outline.

| How a pose is followed | What it does |
|---|---|
| Auto | A form with fill is a container. A form with only a stroke, or an open path, is a line. One pose can have both |
| Lines | Every path is a line |
| Fill | Every closed path is a container |
| Fill and outline | Inside the form, and along its outline |

Clones keep their size, and the space between them is the same on the lines and inside the containers. There is always one on every corner.

| Each clone goes to | Use it for |
|---|---|
| The closest place | The calmest change, without paths that cross |
| The same place in the order | Lines that turn into lines |
| Any place | A mix |

| Control | Meaning |
|---|---|
| Pose | Which form, and how far to the next one |
| Count | How many clones. Click **Update** after changing it |
| Stagger %, Stagger From | Some leave before others: in order, at random, from a side, from the center or from the edges |
| Arc % | They travel along a curve |
| Burst | They open up on the way, in pixels |
| Turns | Full turns from one pose to the next. Use whole numbers |
| Drift, Drift Speed | They float around their place, in pixels |
| Fit Scale % | At 0 the size is fixed. At 100 it grows or shrinks with the space between clones |
| Loop | After the last pose comes the first |
| Pose 1, Pose 2… | The layer of each pose. Choose another one here, then **Update** |

Click **Update** after a big change in a form, to spread the clones again. A path that gets or loses points needs it too. Texts, ellipses, rectangles and stars are read once: they can move and turn, but if their form changes, click **Update**. Convert them to Bezier paths to animate their form.

A Formation is also a Cloner. Fields, Palettes, Lines, Bake and Release work as with any other. Saved as a preset, it keeps the poses as they are at that moment, without their animation. A Formation with a picture as a pose cannot be saved as a preset.

# Particles

![Shapes that fall from the whole edge](img/104.gif)

![The Particles dock](img/panel-particles.png)

Layers that leave from an area, one after another: shapes, pictures, compositions or texts. An emitter is a guide layer, so you can move it, turn it, animate it or parent it.

1. Select what comes out. It can be several layers.
2. Click **Fall**, **Fountain**, **Outward** or **Rise**. They are four starting points, and everything can be changed later.
3. Edit the emitter in the panel or in Effect Controls.

| Control | Meaning |
|---|---|
| From | A line, a box, an ellipse, a path or a point. **Use selected path** takes the path of a layer |
| Per second | How many come out. It cannot have keys. To open and close the flow, animate **Emit %** |
| One by one | Each one waits until the one before has left room, so they do not come out on top of each other. If there is no room for that many, fewer come out |
| Toward | An angle, or outward from the area. **Spread** opens it |
| Speed, Random %, Gravity | In pixels a second. Wind and Drag are in Effect Controls |
| Sway | They float from side to side |
| Scatter % | How irregular their places are |
| Scale %, Angle °, Spin °/s | Each one takes a value between the two |
| Grow in, Shrink out, Fade out | In seconds, at the start and the end of its life |
| Turn toward where they go | They point along their way |

## Flow

Live, without keys. Each particle passes, ends after **Seconds alive**, and its layer comes back as a new one. The panel makes only the layers that are needed at once, and says so when that number changes. **Loop** repeats the whole stream every so many seconds without a seam.

## Fill

![They fall, hit and pile up](img/105.gif)

They hit each other, pile up and fill the frame. **How many** is the total, up to 400.

1. Choose the floor, the walls and the ceiling.
2. To put layers in the way, select them and click **Hit selected layers**. They keep their own animation.
3. Click **Simulate**. It works over the work area and writes keys. **Clear keys** goes back.

**Soft** makes them bend against each other, and leaves fewer gaps. Fill works in 2D.

An emitter is also a Cloner. How much of each source comes out, Fields, Palettes, Webs, Bake, Release and presets work as with any other.

# Bento

A Bento is a layout of cells that share their edges, or of circles that share a container. Its cells are real shape layers, parented to a guide layer with all the controls. Every edge and every circle has a red handle in the composition: move it, or keyframe it, and the rest adapts.

## The Bento dock

![The Bento dock](img/panel-bento.png)

1. Choose **Rectangle**, **Ring** or **Circles**, and a layout under **Start from**. You can also build one: click a cell and split it.
2. Click **Make Bento**.
3. Drag the handles in the composition or the edges in the panel, and edit the rest in Effect Controls.

| Action | What it does |
|---|---|
| Rectangle, Ring, Circles | Changes the form. The cells keep their number and their content |
| Split ⇆, Split ⇅ | Divides the selected cell side by side, or one above the other |
| Remove cell | Removes the selected cells. The ones next to them take the room |
| Slide ← → ↑ ↓ | Adds two keys that slide the row or column of the selected cell |
| Selected layers, Guides | See [From your own grid](#from-your-own-grid) |
| Place, Across all cells, Take out | See [Content](#content) |
| Select all cells | Selects them in the timeline, to add a Field that moves, turns or colors them |
| Grow with Field | See [Focus and grow](#focus-and-grow) |
| Remove | Removes the Bento. The content stays in the composition |

| Control | What it does |
|---|---|
| Gap | Space between cells |
| Margin | Space around the cells. Margin Left, Top, Right and Bottom add to it |
| Corner Radius | Round corners |
| Width, Height | Size of the whole Bento, in pixels |

All of them can be keyframed. Change the form in the panel, not in Effect Controls, so the handles change with it.

## From your own grid

**Selected layers** reads the place, size and color of the layers you select and makes a Bento with the same look. It accepts:

- Shapes and solids. The cell takes the color and the corners, and the original layer is hidden, not deleted.
- Images, videos and compositions that fill their place. They go inside their cell and resize with it.
- Text and smaller layers over a larger one. They keep their size and follow the cell under them. Text over several cells follows the one it covers most.
- One shape layer with several boxes, such as an imported illustration converted to shapes.

A layer behind everything else counts as the background and is left alone. If the grid does not fill the composition, the Bento takes only the space of the grid.

**Guides** does the same with the guides of the composition. Strips much narrower than the others count as margins and gutters.

With a Bento already selected in the panel, both buttons change its layout instead of making another one.

A Bento is made by dividing a rectangle again and again. If your boxes overlap, or are arranged like a pinwheel, there is no exact answer: the panel uses the closest one and says so. Corners take one value for all the cells. Up to 60 cells.

## Edges

![One edge moves and the cells next to it adapt](img/56.gif)

| Edges | What it does |
|---|---|
| Free | Only the cells on both sides of the edge change |
| In Proportion | Everything on each side of the edge scales |

Handles are guide layers, so they do not render. Each one only moves the way its edge can go: left and right, up and down, along an arc or along a radius. Keyframe their Position like any other layer. An edge cannot cross the next one: cells get thin, but never turn inside out. An edge with keys is purple in the panel, and is moved in the composition.

## Circles

![When one grows, the others give it room](img/57.gif)

Circles in a container, live and without physics. Together they fill a part of it, so when one grows the others get smaller and move away. They never overlap and never leave the container.

| Control | What it does |
|---|---|
| Grow %, on each cell | The share of the room that circle takes. Keyframe it |
| Density % | How much of the container the circles fill, 60 by default. Over 70 they start to jump |
| Container | Rectangle or Circle |
| Gap | Smallest space between circles |

Drag the handle of a circle, in the composition or in the panel, to choose the place it wants to be. In the panel, click a circle and drag its white dot to resize it. **Selected layers** also works here: each layer gives a circle with its place and its size.

The answer is worked out from the start in every frame, so it does not depend on the frames before. If many circles change a lot at once, one of them can jump to another place. Lower Density % or move its handle.

## Ring

![Every handle follows its arc or its radius](img/62.gif)

The same layout around a ring. Rows go around, columns go from the outside in. **Hole %** is the empty center. To turn the ring, rotate the Bento layer. Content is cut by the slices but does not bend.

## Slide

![Rows and columns that slide](img/59.gif)

The first handle of each row or column has a **Slide** control. 1 moves every cell one place, and the last one comes back on the other side. Halfway, the cell is cut in two. A group inside a row slides as one piece.

## Focus and grow

![One cell grows and the others make room](img/58.gif)

**Focus** is the number of a cell, and **Focus %** how much larger it gets. Each cell also has its own **Grow %**.

With one or more Fields selected, **Grow with Field** makes the cells inside them larger. **Scale %** of the Field sets how much. Cells never get smaller than their own share this way: the others shrink to make room.

![Cells are larger where the Field goes](img/61.gif)

## Content

![Letters stretch with their cells, up to a limit](img/63.gif)

Select layers in the timeline and click **Place layers**: one per cell, in the order you selected them. Cells selected in the panel go first. The cell cuts the layer with a track matte.

| Content | What it does |
|---|---|
| Fill | Covers the cell and keeps its proportions |
| Fit | Fits inside the cell |
| Stretch | Takes the size of the cell, up to **Stretch Limit %** |
| Own Size | Keeps its size, in the middle |

**Turn** rotates the content with the diagonal of its cell, or against it.

### Adjust by hand

The layer and its cell are two different boxes. Select the layer: the panel shows its real size with a dashed line and gives you these values. All of them can be keyframed.

| Value | What it does |
|---|---|
| Width %, Height % | Over what the cell gives it. It is the Scale of the layer |
| Move X, Move Y | In pixels. It is the Position of the layer, so you can also drag it in the composition |
| Inner margin | Space between the layer and the sides of its cell |
| Limit % | How far Stretch can go from the real proportions, 250 by default. Lower it for narrow letters, such as an I, so they do not fill the cell |

### One picture across all the cells

![Every part of the image follows the corners of its window](img/60.gif)

| Across all cells | What it does |
|---|---|
| Still | The cells are windows to one picture. The edges move the windows, not the picture |
| In pieces | Each cell carries its own part, also when rows and columns slide. When a cell changes, its part only changes its scale, and it is never stretched |
| Fixed corners | Each part stays at the corners of its cell and stretches with it, without a limit |

With Still, Gap at 0 shows the whole picture. Round corners close at the same time. In pieces and Fixed corners show it whole while the cells are where they were when you placed it.

Three controls of the Bento move the picture in all the cells at once: **Picture Scale %**, **Picture X** and **Picture Y**. They can be keyframed. Under 100, the picture stops covering the cells.

Content needs After Effects 2023 or later. Masks are not considered when measuring a layer.

## As lines

![A Bento as lines](img/120.gif)

**Show as Lines** draws the layout in a single shape layer: its lines, and a circle where they meet. The cells hide. **Both** keeps them. The lines go in the middle of the gaps and follow the edges, the slides, Focus and the Fields. It works in a Rectangle and in a Ring. With Circles, it draws their outlines.

| Control | What it does |
|---|---|
| Line | Width of the lines |
| Circles | Size of the circles. 0 for none |
| Draw % | How much of every line is drawn |

Their colors are the Stroke and the Fill of the layer.

## Values for other properties

Each cell writes its real place and size in Effect Controls, in **Place** and **Size**: width, height and area as a percentage of the whole. Use the pick whip to drive anything with them. For the angle of the diagonal:

```js
var s = thisComp.layer("Bento Cell 1").effect("Size")(1);
radiansToDegrees(Math.atan2(s[1], s[0]))
```

# Deform

A Deformer bends the layers inside its area: text, shapes, pictures, clones. It is a guide layer, like a Field, with its own area, its place, its turn and its keys. What it does shows live on its guide in the composition.

## The Deform dock

![The Deform dock](img/panel-deform.png)

1. Select one or more layers. Together they bend as one piece.
2. Click a Deformer. It takes the size of the selection.
3. Edit it in Effect Controls, or move, turn and scale it in the composition.

| Action | What it does |
|---|---|
| Bend, Move and turn | Whether the layers bend, or keep their form and only go where the bend takes them |
| Add, Remove | Puts the selected layers in a Deformer or takes them out |
| Earlier, Later | A layer can have several Deformers. They act in order, and the order changes the result |
| Parent new Deformers to their layer | A new Deformer goes wherever its layer goes: the layer it bends, the Cloner of its clones, or the parent that all its layers share. **Release from** and **Parent to its layer** change it later |
| Limit with a Field | The Deformer only acts where that Field is strong. Up to four Fields |
| Bake, Back to live | See [Bake and cache](#bake-and-cache) |
| Update text | Run it after changing the words, the font or the size |
| Use tiles | See [What it does to each layer](#what-it-does-to-each-layer) |
| Pieces to layers | One layer for each piece of an Explosion or a Shatter, ready for Physics |

| Control | What it does |
|---|---|
| Strength % | From nothing to all of it. The quickest thing to animate |
| Width, Height | Size of its area. Move Scale of the layer for the same with keys |
| Axis | The direction it works along |
| Slide % | Moves the bend along that axis and nowhere else. 100 is the length of the area. The layer of the Deformer stays where it is |
| Mode | **Limited:** what is outside follows the edge of the area. **Within Area:** what is outside stays. **Unlimited:** it goes on forever |
| Turn Layers %, Scale Layers % | For clones and layers that are only placed: how much they turn and change size with the bend |
| Detail % | How closely the curves follow. Lower is faster |

## What it does to each layer

| Layer | What happens |
|---|---|
| Shapes | Every path bends, also rectangles, ellipses and stars with keys. Remove the Deformer and the originals come back |
| Text | It bends as shapes, on a new layer. The text stays hidden: change it and click **Update text** |
| Pictures, video, compositions | They bend by their edges. For a twist, a lens or waves, **Use tiles** divides them so every part follows |
| Clones | Each one is placed and turned. Works with every mode of the Cloner, with Fields and Palettes |
| Nulls, adjustment layers | They are placed and turned |

## The Deformers

![Several Deformers at once](img/88.gif)

### Shape

| Deformer | What it does |
|---|---|
| Bend | Bends along an arc, or an S. Origin: from the center or from one end. Keep Length does not stretch it |
| Twist | Around Axis, it turns like a ribbon. Around Center, like a whirl. Angle is how much |
| Bulge | Swells or gets thin in the middle |
| Shear | Leans to one side |
| Taper | Gets smaller toward one end |
| Squash & Stretch | Longer and thinner, or shorter and thicker. Volume % is how much one makes up for the other |
| Spherify | Disc, Outline, Lens or Dome |
| Wrap | Goes around a ring, or around a cylinder that hides its back |
| Melt | Falls, spreads on the floor and drips |
| Window | Everything stays inside a frame with round corners. What gets close to the edge gets smaller, and nothing is cut. For large grids of clones |

### Points and paths

| Deformer | What it does |
|---|---|
| FFD | A lattice of points to move by hand. Each point is a layer: keyframe it, parent it, link it |
| Mesh | A cage of any form. Edit its path and what is inside follows |
| Spline Wrap | Goes along a path and bends with it. Fit to the whole path, or Keep Length and slide with Offset %. **Sits** puts it over the line, centered on it or under it, and Side Offset is the space between them. **Upside Down** turns it over, and **Reverse** sends it the other way: it hangs from the line and goes back |
| Spline | Follows what one curve does near it |
| Spline Rail | Fits between two curves |
| Shrink Wrap | Sticks to a path |

On a tight curve, the letters of Spline Wrap make room for each other: they get a little smaller where the path turns toward them.

Use **Path from layer** to take the path of a selected layer or of its first mask, or edit the one it comes with.

### Waves

| Deformer | What it does |
|---|---|
| Displacer | Moves the outline with noise, or with the light of a map layer |
| Formula | Sine, Triangle, Square, Saw, Ripple, or Custom with a formula of yours, such as `sin(u*12-t*4)*v` |
| Wind | A flag, held from one side |

### Break

| Deformer | What it does |
|---|---|
| Explosion | Comes apart from its center. Animate Amount % |
| Explosion FX | A blast with a wave, speed, gravity and spin. Animate Time % |
| Shatter | Breaks and spreads |

Cut chooses the pieces: Shards, Blocks, Strips, Triangles, Glass or Whole, which leaves every letter in one piece. After changing Cut, Pieces or Seed, click **Cut again**. The pieces stay in the same layer.

### Outline

| Deformer | What it does |
|---|---|
| Smoothing | Softens the whole outline |
| Bevel | Rounds or cuts the corners |
| Morph | Turns into the form of another layer. Select the Morph and that layer and click **Match forms**, then animate Morph %. **Letter by letter** turns the first letter into the first one, the second into the second and so on, and works out their holes inside each letter. Without it, each form goes to the one it looks like. **Turn on the way** lets each form turn to the angle where it looks most like the next one. In Effect Controls, **Turns** gives each letter whole turns while it changes, and **Letter Delay %** makes them go one after another |

### Motion

| Deformer | What it does |
|---|---|
| Jiggle | Wobbles after every move of the layer, live. A low Damping % makes it last longer, up to ten seconds. Hold keeps one side still. **Update wobble** appears when it was made before 2.0.1 |
| Flag | Each part arrives a little later than the one before when the layer moves or turns. **Delay** is in frames |
| Stretch by Speed | Longer and thinner in the direction it moves, without keys on the form. **Limit %** is how much at most, and **Lean %** how much it tilts. **Point Forward** turns clones to where they go |
| Collision | Pushes the outline away, with its own area or with up to four layers. With Force % under 0 it pulls it in, like gravity |

### Lines

For strokes. They work on shapes and text.

| Deformer | What it does |
|---|---|
| Cut | Takes a part of any path, exactly, and divides it: **Start %**, **End %**, **Offset %**, **Parts** and **Gap**. After changing Parts, click **Update count** |
| Break | Cuts a line in equal parts |
| Dash | Dashes and dots that fit the line and can run |
| Pulse | Light runs along the line |
| Electric | A lightning bolt, with copies |
| Branch | Grows branches with keys on Grow % |
| Catenary | The line hangs between its points |

## Bake and cache

**Bake** writes a few keys and stops the live work, so previews are faster. Three controls then change the time of the result without baking again: **Cache Speed %**, **Cache Offset** in frames and **Cache Loop**. **Back to live** undoes it.

## Deformers in 3D

Turn on the 3D switch of the layers before adding a Deformer. The Deformer is then 3D too, with a Depth, an axis Z and **Toward**: in the plane of the layer or in depth.

| Layers | What it does |
|---|---|
| Whole | Every layer keeps its form, and goes and turns where the bend takes it. For cards, letters and clones |
| Slices | One flat layer really bends in depth, without visible cuts. It goes into a composition of its own, and **Open inside** takes you to it: what you change or animate there shows on the bent layer |
| Flat | Bends in its own plane, as in 2D |

With Slices, a Deformer that bends in both directions, such as a Dome, uses tiles instead. 24 are enough for most bends, and 48 for a full turn. There are two sets of them, one a pixel behind the other, so a layer that is partly transparent can show lines.

# Physics

## The Physics dock

![The Physics dock](img/panel-physics.png)

It reads the selected layers, simulates the work area and writes keys. It has no timeline: animate in After Effects and click **Reload**.

| World | What it does |
|---|---|
| Gravity, Direction | Strength in px/s², and where it pulls |
| Edges | Floor, walls and ceiling at the borders of the composition |
| Starts, Start frame, Stagger | See [When physics starts](#when-physics-starts) |

## Bodies

![Letters falling](img/14.gif)

| Type | Behavior |
|---|---|
| Dynamic | Falls and collides |
| Dormant | Waits until something hits it |
| Kinematic | Follows its After Effects animation and pushes the others. For flippers, paddles or a hand that hits |
| Static | Never moves |
| Container | Hollow. Keeps the others inside. Can be animated |
| Off | Ignored |

![Static bumpers and Kinematic flippers](img/73.gif)

Here the letters and the circles are Static with a lot of Bounciness, and the flippers are Kinematic, with keys in their rotation.

| Property | Meaning |
|---|---|
| Form | Hard keeps its shape. [Soft](#soft-bodies) bends |
| Grow to, Over | [Size it grows or shrinks to](#grow), and in how many seconds |
| Collision shape | Auto uses the real outline. Bounding box, Circle and Convex hull are simpler |
| Bounciness | 0 does not bounce, 1 keeps its speed. Over 1 it throws bodies back faster than they came, like a bumper |
| Friction | Grip against other bodies |
| Density | Heavier bodies push harder |
| Drag, Spin damping | Resistance to moving and turning, from 0 to 125 |
| Return | A spring that takes the body back to its place, or to where its own keys take it. For things that something pushes and then come back |
| Gravity scale | 0 floats, negative rises |
| Start velocity, Random spin | Initial movement |

## Soft bodies

![Soft shapes and hard ones falling together](img/67.gif)

Set **Form** to Soft and the body bends when it lands or when something presses it. Soft and hard bodies collide with each other in the same simulation.

| Property | Meaning |
|---|---|
| Softness | From firm rubber to jelly |
| Volume | How much it widens when it is squashed. At 0 it only gets smaller |
| Recovery | How much of its form it gets back. Under 100, hits leave a mark |

How the bend is written depends on the layer:

| Layer | What gets keys |
|---|---|
| Shape layers | Each path. The original path stays in the layer, hidden, next to the new **Soft Path** |
| Text | A shape copy, parented to the text. The text is hidden but stays editable. Render again after changing it |
| Images, video, compositions, solids | The After Effects effect Bezier Warp, with twelve points |

![Two words that bend where they land](img/68.gif)

![Compositions that bend](img/69.gif)

**Clear keys** gives back the original paths, text and pictures. A lower **Accuracy** follows the simulation more closely, with more keys.

To throw a soft body back, like the bumper of a pinball, give a Static or Kinematic body a **Bounciness** over 0.6. At 1 the soft body leaves with the speed it came with.

Soft bodies are 2D. Threaded bodies, 3D layers and shapes with a Repeater stay hard.

## Grow

![Shapes that grow until they fill the frame](img/70.gif)

**Grow to** changes the size of a body while it collides, starting when its physics starts. Over 100, bodies stop by themselves when there is no more room. To fill the frame, turn on Floor, Walls and Ceiling, set Gravity to 0 and use a high value, such as 900.

- Hard bodies stop when they jam, and leave gaps. They get Scale keys.
- Soft bodies change form and close most of the gaps. Use a Softness over 70.

A layer with its own Scale keys cannot grow. Precompose it first.

## When physics starts

![Letters floating, then falling](img/17.gif)

Until **Start frame**, layers follow their Fields and keyframes. Then physics takes over from their position and speed. **Stagger** releases them one after another.

With **When a Release Field touches it**, each body starts when a Field with the Release force reaches it.

Color and opacity from Fields stay live afterwards. Position and rotation do not.

## Fields as forces

![A Field attracting bodies](img/18.gif)

Choose a force for any Field in the Physics dock. The Field gets two effects, **Force** and **Force Amount**, which you can keyframe. It does not need to be linked to any layer.

| Force | Amount |
|---|---|
| Attract / Repel | px/s². Positive attracts, negative repels. On a Path, toward the nearest point |
| Wind | px/s² along the Field's X axis, or its Direction if you set one. With Noise, turbulence |
| Vortex | px/s² around the center |
| Drag | Resistance |
| Speed | Percent of normal speed: 25 is slow motion |
| Gravity | Percent of world gravity: 0 floats |
| Release | Starts Dynamic bodies, wakes Dormant ones, lets go of a rope |
| Flow | px/s. Carries bodies along the direction, like a current |
| Gravity Direction | Percent. Turns gravity toward the direction |
| Spin | °/s². Turns bodies |
| Align | Percent. Turns bodies to face the direction. 2D only |

World gravity is 1500 by default, so an attraction has to be stronger than that to lift something.

## Threads

Select bodies and click **Thread**. They are joined in timeline order. **Draw it as a shape layer** adds a line you can restyle; rendering again keeps its color and width.

| Setting | What it does |
|---|---|
| Passes through | Top, center or bottom of each body |
| Collision | Whether bodies on the same thread push each other. Off by default |
| Pinned ends | Fixes the first or last end. Pins follow the null the letters are parented to |
| Stiffness | 0 is a loose string, high values a flexible rod. 2D only |
| Breaks at | Chain, Pendulums and Path nodes. How many times its own weight the thread holds. 0 never breaks. 2D only |

### Chain

![A word hanging from a bar](img/32.gif)

The bodies are the thread: each one is a link. **Slack** adds pixels between neighbors.

### Rope and Rail

![Letters on a rope](img/33.gif)

The line exists on its own and carries the bodies. **Rope** hangs, swings and collides. **Rail** keeps its shape. Both follow the text path if there is one: put the text on a mask path, then use Split letters.

| Setting | What it does |
|---|---|
| Bodies | Fixed in place, or Slide along it with gravity and Fields |
| Friction | For sliding |
| At the end | Stop, Fall off, or Wrap under: letters turn around the end and continue along the underside |
| Let go | Never, At frame, or when a Release Field touches them. From then on each letter has its own gravity |

Sliding letters keep their spacing. While they ride, they pass through other bodies.

### Pendulums

![Double pendulums](img/36.gif)

| Setting | What it does |
|---|---|
| Length | From the pivot to the first body |
| Links | How many bodies hang from each other. With 2, every pair of layers makes a double pendulum |
| Start angle | Where the first body starts, measured from straight down. Place the layers in their raised position and set the same angle here |
| Rigid | With one link. The line is a rod and the body turns with it. A layer that starts turned starts raised, on the side it is turned to |

![One letter hits the row and the last one leaves](img/34.gif)

For a row that passes the hit from end to end:

1. Place the layers side by side, 3 pixels apart. Layers that touch at the start go through each other until they separate.
2. Move the first one away and turn it, as if it hung from its line.
3. Use Rigid lines with Collision on, and the Bounding box shape.
4. Set Bounciness to 1, and Friction, Drag and Spin damping to 0. Give narrow layers more Density, so they all weigh the same.

### Path nodes

![A jointed line of text](img/35.gif)

The line only bends where the text path has a point. Letters between two points move as one piece.

## Keys

**Render keys** separates X and Y and writes one key per bounce, with the speed going in and out. Sliding, swinging and strong Fields need more keys.

**Accuracy** is how many pixels the keys may differ from the simulation. Raise it for fewer keys. Right at a bounce the difference can be larger, because the key sits on a whole frame.

Your own keys are kept. **Clear keys**, or rendering again, gives them back.

To bring a title back to its layout, copy the first physics key of each layer, paste it at the end and ease it.

## Impact color

![Tiles flashing on impact](img/20.gif)

**Flash on impact** writes one key per hit. A null named **Impact Controls** sets how all bodies react.

| Control | What it does |
|---|---|
| Attack, Decay | Seconds to full color and back |
| Color Mode | Solid, or a gradient that runs once from the hit to the end of the decay |

The bodies that move flash. In Body properties, **Flash** turns it on for the ones that don't, like a bumper, and off for any body.

Each body also has an **Impact** slider, from 0 to 100, to link anything else.

## 3D physics

![Cards tumbling](img/21.gif)

If any body is a 3D layer, every layer becomes a thin card. **Depth limit** adds a front and a back wall. Cards end up lying flat, as real ones do.

# Balloon

![Inflated letters that bounce](img/71.gif)

Select shape or text layers and click **Balloon** in Fields. The paths swell and fold as if they were full of air, all flat, in one color.

**Every point of the path is a fold.** The balloon adds one more point in the middle of each segment, and that one swells. So you decide how many folds there are and where. With the balloon selected, click **Edit points** and work on them in the viewer: move them, delete them, or add more with the Pen tool. The balloon follows.

| Control | What it does |
|---|---|
| Inflate % | How much it swells. At 0 the path is the original one |
| Cushion % | Pulls in the middle of each segment instead of swelling it, so the points stick out like the corners of a pillow |
| Wrinkles % | How sharp and deep the folds are. At 0 the outline is smooth |
| Folds at Points | On, the folds are at your points. Off, they spread by themselves along the outline |
| Show Folds | Draws each fold as a cut that goes into the shape. Off, only the outline folds |
| Fold Color | Color inside the cuts. Black at first |

- Points that are close together make small folds.
- A balloon can be a [soft body](#soft-bodies). Its folds go with it. After you edit points or sliders, render the physics again.
- The points are in a group of the layer named **Balloon Points**. If the original path has keys or an expression, there is no such group: the balloon follows the original path.
- Text turns into a shape layer. The text stays below, hidden.
- **Remove balloon** gives back the original.

## 3D look

![The same letters with light](img/72.gif)

With a balloon selected, **3D look** adds light, shadow and shine over the same folds. **Flat look** takes them away. There is no 3D layer: it is the After Effects effect CC Plastic, named **Balloon Light**. It reads a hidden layer, named after the balloon with **Relief** at the end. Keep that layer while the light is on.

# Formats

Makes the same composition in other sizes: 16:9 to 9:16, 4:5, 1:1 or your own. Each format is a copy with its layers placed again. The one you started from stays as it is.

## The Formats dock

![The Formats dock](img/panel-formats.png)

1. Open the composition.
2. Choose the formats. Each one has its margins: 9:16 leaves more room at the top.
3. Click **Make formats**.

| Action | What it does |
|---|---|
| Long texts | A text that does not fit in one line goes in two or three, larger |
| Show the safe area as a guide | Adds a guide layer with the margins |
| Make again | Takes the place of the formats made before, with what the original has now. Changes made by hand in them are lost |
| Open | Opens the original or one of its formats |

## What it does with the layers

- Layers that work together move together: a parent with its children, a Cloner with its clones and Fields, a Deformer with what it bends.
- What fills the frame keeps filling it. What is near an edge stays near that edge. What is centered stays centered.
- Nothing that was apart ends up one over the other.
- Position and Scale keys are scaled with the layer. What came in from outside the frame still does.
- Where Position or Scale have an expression, a null named Format carries the layer.
- A Bento is laid out again in the new size. A Grid Cloner changes its columns for its rows when the frame turns, unless a Deformer bends it.
- With a camera, the zoom changes so that the same things are in view.
- Compositions of the same size inside it get their own format too.

It is a first layout, not the last word: open each one and adjust what you want.

# How it works

Each affected layer has a Layer Control per Field and expressions that read them. The movement goes to the **Anchor Point**, so Position stays free for your keyframes. The strength of each Field is worked out once per layer, in an effect named Field Signal, and the other properties read it.

Clones are parented to their Cloner and read its controls directly. Each one works out its own place from its number, so nothing is stored frame by frame. The list of sources is kept in the comment of the Cloner layer, and the number of each clone in its own comment: do not delete them.

The cells of a Bento read the handles of their edges, from the outside in. In Circles, one path in the Bento layer works out all the places, and each cell reads its own. The layout is kept in the comment of the Bento layer, and the number of each cell in its own comment.

A Deformer works in the space of its own layer. Each path of a shape has a copy named Deform Path, with an expression that reads the original and passes its points through every Deformer in order. The originals are hidden, with "(rest)" in their name. Do not delete them, nor the comment of the layer.

The states of a rig are written in the expression of each property it drives. The rig layer works out how much of each state there is, and every property reads that.

A soft body is a net of up to a few dozen points that carries the outline. Each point and its neighbors try to keep their form while the outline collides.

2D physics uses Planck, a Box2D port. Flat 3D layers use Rapier. 100 pixels are one meter.

Keys use 33.33 % influence. With that value the curve between two keys is a cubic in time, which contains free fall exactly.

# Limits

- With more than about 30 clones, a big change opens another composition of the project for a moment, because it is several times faster. Its tab can stay open in the timeline. A project with a single composition takes longer.
- A Deformer on a text is two steps for Undo: one takes the Deformer away, and the other brings the text back.
- Projects need the JavaScript expressions engine, which is the default.
- A few hundred layers with several live Fields are slow to preview. Bake them.
- Up to about 300 live clones stay comfortable. With 1,000, making them takes a while and previews are slow. Bake or Release them when the arrangement is final.
- Clones do not notice changes in their source. Click Rebuild.
- A Bento is comfortable up to about 30 cells. Rename its layers by hand, not with a script: After Effects only updates expressions when you rename by hand. Any change in the panel repairs them.
- A Deformer on a title of six letters takes about 25 ms a frame, and twice that when it breaks in pieces. Lower Detail %, or Bake, for long texts and many layers.
- Pictures bend by their edges, with 12 points. Use tiles for more.
- A Balloon with the 3D look cannot be deformed. Use the flat look.
- A state can only be opened in the panel, but a finished rig works without the extension.
- Physics does not move letters inside a text layer. Use Split letters.
- Rendering physics replaces expressions on Position.
- If a parent is scaled unevenly and rotated, the result is approximate.
- Imported 3D models work with Fields as one piece, but cannot be cloned. Extruded text is not supported.
- CEP, the technology behind the panels, is off by default in After Effects from December 2028. The animation already in your projects does not depend on it.
