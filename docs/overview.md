# Overview

Motion Fields is one window with 14 docks. Choose one on the left, or type what you want to do in the search box. Pin a dock to keep it open next to others.

Use the sliders icon near the version number to set each dock’s color. Choose a swatch or enter a six-digit hex value. The panel selects black or white text and icons for contrast. **Spacing** adjusts the gap between buttons and panels from 0 to 10 px. **Reset defaults** restores the original colors and the 3 px gap.

- **Fields** are areas that move, turn, scale, fade or color the layers inside them. They stay live, and you animate them in After Effects.
- **Rigs** blend saved states of any layer with a slider or a pad.
- **Signals** follow one instrument of a song and move anything with it.
- **Cloner** repeats layers in lines, circles, grids, paths, shapes and volumes, and keeps them live.
- **Formations** make the same layers draw one form after another.
- **Particles** makes layers leave from an area, one by one, until they pass or fill the frame.
- **Lines** draws trails, webs, chains, ribbons and lines between two paths.
- **[Live Animation](live-animation.md)** records motion on selected layers and smooths new or existing Position keys.
- **Palette and Presets** color the clones and keep whole arrangements for later.
- **Bento** makes layouts of cells that share their edges, or circles that share a container. Move one and the others adapt.
- **Deform** bends layers: arcs, ribbons, waves, lattices, paths, explosions, and 36 Deformers in all.
- **Physics** simulates gravity, collisions, soft bodies and threads, and writes the result as a few keys.
- **Formats** makes the same composition in other sizes.

They work together. A Field can move a whole grid of clones, carry letters gently, then let physics take over, or push bodies as a force.

## Which one do I need?

| I want to | Use |
|---|---|
| Record a hand-drawn move | [Live Animation](live-animation.md), Drawing pad |
| Reduce jitter in Position keys | [Live Animation](live-animation.md#smooth-position-keys), Load selected keys, Motion Smooth |
| Push or attract letters around a point | Circle Field, Push / Pull |
| Bring a title in letter by letter | Linear Field over the title |
| Make layers aim at something | Any Field, Orient % |
| Make things float with no keyframes | Noise Field |
| Drive layers with an image | Map Field |
| Carry layers with the motion of a noise or a video | Map Field, Find motion, Bake drift |
| React to sound | Audio signal, Audio Field |
| Follow the kick, the bass, the claps or the piano of a song | Signals |
| Put keys on the beat | Signals, Snap keys |
| Repeat layers in a pattern | Cloner |
| Fill a word or a shape with small pieces | Cloner, Shape |
| Color many layers from one place | Palette |
| Join points with lines | Lines, Near |
| Draw the path of something that moves | Lines, Trail |
| Give something a tail, a whip or a ribbon | Lines, Chain or Ribbon |
| Fill the space between two curves with a line | Lines, Zigzag |
| Move many layers with one drawn curve | Signals, Graph |
| Make a move go past and settle on the beat | Signals, Spring |
| Make circles that touch along a path | Cloner, Path, Always touching |
| Show only the front of a sphere or a donut | Cloner, Primitive, Front |
| Give cards a different back | Cloner, Another back |
| Make 3D layers face the camera | Cloner, Look at |
| Use an arrangement again with other layers | Presets |
| Go between several poses or designs with one handle | Rigs |
| Control many values with one slider | Rigs, Slider |
| Clone onto places I arranged by hand | Cloner, Shape, several layers selected |
| Draw one form and then another with many layers | Formations |
| Make shapes or pictures rain, burst or fill the frame | Particles |
| Make a layout whose cells move and resize together | Bento |
| Turn a grid I already have into a live one | Bento, Selected layers or Guides |
| Circles that push each other to make room | Bento, Circles |
| Draw a grid with lines and circles | Bento, Show as Lines |
| Show one picture through all the cells | Bento, Across all cells |
| Run an effect through layers one after another | Step Field |
| Bend a title in an arc, a ring or an S | Deform, Bend or Wrap |
| Turn a word like a ribbon | Deform, Twist |
| Send a title along a path | Deform, Spline Wrap |
| Stretch something with its own speed | Deform, Stretch by Speed |
| Break a word in pieces | Deform, Shatter or Explosion FX |
| Turn one form into another | Deform, Morph |
| Draw lightning, or a line with running light | Deform, Electric or Pulse |
| Have the same piece in 9:16, 4:5 and 1:1 | Formats |
| Make a word fall and bounce | Split letters, Physics |
| Make shapes squash like rubber or jelly | Physics, Form: Soft |
| Fill the frame with shapes that grow | Physics, Grow to |
| Make flat letters look inflated | Balloon |
| Hang a word from a line | Physics, Threads |
| Preview faster once a move is approved | Bake |

## How a project usually goes

1. **Prepare.** Fields work on text, shapes, solids, images, video and precomps as they are. Physics needs one layer per body, so use **Split letters** on text.
2. **Clone, if you need many.** Select the layers and choose a mode in Cloner.
3. **Add Fields.** Select the layers, click a type, adjust it in Effect Controls. Stack as many as you need.
4. **Animate.** Keyframe the Field or the Cloner, not the layers.
5. **Add physics, if needed.** Load the layers, set bodies and threads, then **Render keys**.
6. **Finish.** Edit the keys by hand, or **Bake** the Fields.

Every example below is a composition with the same number: 01 to 36 and 73 in the demo project, 37 to 55 in the Cloner demo project, 56 to 63 in the Bento demo project, 64 to 66 in the Rigs demo project, 67 to 72 in the Soft demo project, 74 to 79 in the Signals demo project, 80 to 83 in the Lines demo project, 84 to 101 in the Deform demo project, 102 and 103 in the Formations demo project, 104 to 107 in the Particles demo project, 108 to 122 in the 2.1 demo project.

## Shapes of influence

Each type decides where a Field acts.

| | |
|---|---|
| ![01 Circle, push](img/01.gif)<br>**01 Circle, push**<br>Letters move away from a point. The text stays editable. <br>[Circle](reference.md#circle) | ![02 Circle, pull](img/02.gif)<br>**02 Circle, pull**<br>Negative values attract. <br>[Circle](reference.md#circle) |
| ![03 Ring](img/03.gif)<br>**03 Ring**<br>A shock wave over a grid. <br>[Ring](reference.md#ring) | ![04 Box](img/04.gif)<br>**04 Box**<br>A window that shrinks what it covers. <br>[Box](reference.md#box) |
| ![05 Linear](img/05.gif)<br>**05 Linear**<br>A title that enters letter by letter. <br>[Linear](reference.md#linear) | ![06 Noise](img/06.gif)<br>**06 Noise**<br>Letters that float on their own. <br>[Noise](reference.md#noise) |
| ![07 Random](img/07.gif)<br>**07 Random**<br>Scattered pieces that gather into a layout. <br>[Random](reference.md#random) | ![08 Map](img/08.gif)<br>**08 Map**<br>An image or video controls each layer. <br>[Map](reference.md#map) |
| ![23 Star](img/23.gif)<br>**23 Star**<br>Graphic shapes with any number of points. <br>[Star](reference.md#star) | ![24 Spiral](img/24.gif)<br>**24 Spiral**<br>Layers that follow a spiral. <br>[Spiral](reference.md#spiral) |
| ![25 Path](img/25.gif)<br>**25 Path**<br>An effect that travels along a curve. <br>[Path](reference.md#path) | ![28 Audio](img/28.gif)<br>**28 Audio**<br>A sound that spreads like a wave. <br>[Audio](reference.md#audio) |

## What a Field can do

| | |
|---|---|
| ![09 Gradients](img/09.gif)<br>**09 Gradients**<br>Strength turned into color, one color per layer. <br>[Color](reference.md#color) | ![10 Mask](img/10.gif)<br>**10 Mask**<br>One Field limits where another acts. <br>[Stacking Fields](reference.md#stacking-fields) |
| ![26 Stacking](img/26.gif)<br>**26 Stacking**<br>A Ring moves the dots, a Map colors them. <br>[Stacking Fields](reference.md#stacking-fields) | ![11 Orient](img/11.gif)<br>**11 Orient**<br>Every layer aims at a point. <br>[Orient](reference.md#what-happens-to-the-layers) |
| ![27 Field Motion](img/27.gif)<br>**27 Field Motion**<br>The Field drags layers the way it moves. <br>[Direction](reference.md#direction) | ![31 Video Vectors](img/31.gif)<br>**31 Video Vectors**<br>A moving noise carries the arrows away from their starting points. <br>[Drift](reference.md#drift) |
| ![12 3D Layers](img/12.gif)<br>**12 3D Layers**<br>Cards that flip in space. <br>[3D](reference.md#3d-fields) | ![13 Any Layer](img/13.gif)<br>**13 Any Layer**<br>One Field over five kinds of layer. <br>[Layer types](reference.md#layer-types) |

## Rigs

One handle that blends saved states of any layer.

| | |
|---|---|
| ![64 One pad, four posters](img/64.gif)<br>**64 One pad, four posters**<br>Four poses of the same layers, and everything between them. <br>[Reference](reference.md#rigs) | ![65 Shapes on a slider](img/65.gif)<br>**65 Shapes on a slider**<br>Five states in a row, with a stop at each one. <br>[Reference](reference.md#the-rigs-dock) |
| ![66 Three directions](img/66.gif)<br>**66 Three directions**<br>Turn on X, size on Y and distance on Z. <br>[Reference](reference.md#the-rigs-dock) | |

## Signals

Six moments of one song, each one following an instrument. Then a curve and a spring, without sound.

| | |
|---|---|
| ![74 Piano](img/74.gif)<br>**74 Piano**<br>One letter on every chord. <br>[Reference](reference.md#envelope) | ![75 Bass and claps](img/75.gif)<br>**75 Bass and claps**<br>Two instruments of the same song, apart. <br>[Reference](reference.md#envelope) |
| ![76 Envelope](img/76.gif)<br>**76 Envelope**<br>The same notes with four shapes. <br>[Reference](reference.md#the-shape-of-a-hit) | ![77 Next word](img/77.gif)<br>**77 Next word**<br>A new word on every bass note, a new color on every clap. <br>[Reference](reference.md#what-an-envelope-moves) |
| ![78 Goes on](img/78.gif)<br>**78 Goes on**<br>The clones turn with the bass and shrink with the claps. <br>[Reference](reference.md#what-an-envelope-moves) | ![79 Waves](img/79.gif)<br>**79 Waves**<br>The bass sends waves from the center, the claps from the edge. <br>[Reference](reference.md#audio) |
| ![121 Graph](img/121.gif)<br>**121 Graph**<br>A drawn curve that moves fifteen bars. <br>[Reference](reference.md#graph) | ![122 Spring on the beat](img/122.gif)<br>**122 Spring on the beat**<br>Every ball settles on a beat. <br>[Reference](reference.md#spring) |

Music: Kaytranada Type Beat "Posh", by [Wonderlust Beats](https://www.youtube.com/@WonderlustBeats). [Listen to it](https://www.youtube.com/watch?v=Q4AYzBhttOk).

## Lines

| | |
|---|---|
| ![80 Web](img/80.gif)<br>**80 Web**<br>Points that find each other. <br>[Reference](reference.md#join-layers) | ![81 Origin](img/81.gif)<br>**81 Origin**<br>Every line goes back to one point. <br>[Reference](reference.md#join-layers) |
| ![82 Trails](img/82.gif)<br>**82 Trails**<br>Everything leaves a mark. <br>[Reference](reference.md#follow-a-layer) | ![83 Keep as path](img/83.gif)<br>**83 Keep as path**<br>A move becomes a path for clones. <br>[Reference](reference.md#follow-a-layer) |
| ![112 Chain](img/112.gif)<br>**112 Chain**<br>Lines that arrive late. <br>[Reference](reference.md#follow-a-layer) | ![113 Ribbon](img/113.gif)<br>**113 Ribbon**<br>It turns and changes size with the layer. <br>[Reference](reference.md#follow-a-layer) |
| ![114 Between two paths](img/114.gif)<br>**114 Between two paths**<br>One line that goes across and back. <br>[Reference](reference.md#between-two-paths) |  |

[Palette](reference.md#palette) and [presets](reference.md#presets) have no example of their own.

## Clones

A Cloner repeats layers and keeps the arrangement live.

| | |
|---|---|
| ![37 Linear](img/37.gif)<br>**37 Linear**<br>Two words in turns, along a line that bends. <br>[Reference](reference.md#linear-1) | ![38 Radial](img/38.gif)<br>**38 Radial**<br>Words around a circle that turns. <br>[Reference](reference.md#radial) |
| ![39 Grid and a Field](img/39.gif)<br>**39 Grid and a Field**<br>A Field that reaches every clone. <br>[Reference](reference.md#grid) | ![40 Honeycomb](img/40.gif)<br>**40 Honeycomb**<br>A Step Field that runs through the clones in order. <br>[Reference](reference.md#step) |
| ![41 Path](img/41.gif)<br>**41 Path**<br>Leaves that travel along a curve. <br>[Reference](reference.md#path-1) | ![42 Fixed and scatter](img/42.gif)<br>**42 Fixed and scatter**<br>The same grid, exact and at random. <br>[Reference](reference.md#fixed-and-scatter) |
| ![43 Words and fonts](img/43.gif)<br>**43 Words and fonts**<br>One source, fifteen words, three fonts. <br>[Reference](reference.md#text-on-each-clone) | ![44 Sources at random](img/44.gif)<br>**44 Sources at random**<br>Four layers, some more often than others. <br>[Reference](reference.md#sources) |
| ![45 Compositions in time](img/45.gif)<br>**45 Compositions in time**<br>Each clone starts a little later. <br>[Reference](reference.md#time) | ![46 Shape](img/46.gif)<br>**46 Shape**<br>Dots that gather into a word. <br>[Reference](reference.md#shape) |
| ![47 Matrix](img/47.gif)<br>**47 Matrix**<br>Petals on the points of another Cloner. <br>[Reference](reference.md#matrix) | ![52 Cloner of Cloners](img/52.gif)<br>**52 Cloner of Cloners**<br>A ring, repeated as a whole. <br>[Reference](reference.md#sources) |
| ![54 Delay](img/54.gif)<br>**54 Delay**<br>Each clone follows the one before. <br>[Reference](reference.md#delay) | ![55 Push apart](img/55.gif)<br>**55 Push apart**<br>The same clones, before and after. <br>[Reference](reference.md#push-apart) |
| ![48 Ring in 3D](img/48.gif)<br>**48 Ring in 3D**<br>Cards that face out of a carousel. <br>[Reference](reference.md#3d-and-meshes) | ![49 Sphere](img/49.gif)<br>**49 Sphere**<br>Dots spread evenly over a sphere. <br>[Reference](reference.md#primitive) |
| ![50 Grid in 3D](img/50.gif)<br>**50 Grid in 3D**<br>A block of tiles in the form of a sphere. <br>[Reference](reference.md#grid) | ![51 After Effects meshes](img/51.gif)<br>**51 After Effects meshes**<br>Spheres and cubes as sources. <br>[Reference](reference.md#3d-and-meshes) |
| ![53 Physics on clones](img/53.gif)<br>**53 Physics on clones**<br>A pattern that falls and piles up. <br>[Reference](reference.md#fields-and-physics-on-clones) |  |
| ![115 Always touching](img/115.gif)<br>**115 Always touching**<br>Each clone makes room for the next one. <br>[Reference](reference.md#path-1) | ![116 Sizes from a Graph](img/116.gif)<br>**116 Sizes from a Graph**<br>One curve gives the size of every clone. <br>[Reference](reference.md#sizes-from-a-graph) |
| ![117 Front of a volume](img/117.gif)<br>**117 Front of a volume**<br>A donut without its back. <br>[Reference](reference.md#what-is-seen-in-3d) | ![118 Another back](img/118.gif)<br>**118 Another back**<br>Cards that turn into something else. <br>[Reference](reference.md#what-is-seen-in-3d) |
| ![119 Look at a layer](img/119.gif)<br>**119 Look at a layer**<br>They follow it, wherever it goes. <br>[Reference](reference.md#what-is-seen-in-3d) |  |

## Bento

Cells and circles that share their room, live.

| | |
|---|---|
| ![56 Move the edges](img/56.gif)<br>**56 Move the edges**<br>One edge moves and the cells next to it adapt. <br>[Reference](reference.md#edges) | ![57 Circles that make room](img/57.gif)<br>**57 Circles that make room**<br>When one grows, the others give it room. <br>[Reference](reference.md#circles) |
| ![58 Focus](img/58.gif)<br>**58 Focus**<br>One cell grows and the others make room. <br>[Reference](reference.md#focus-and-grow) | ![59 Rows and columns that slide](img/59.gif)<br>**59 Rows and columns that slide**<br>What leaves one side comes back on the other. <br>[Reference](reference.md#slide) |
| ![60 One picture, many windows](img/60.gif)<br>**60 One picture, many windows**<br>Every part of the image follows the corners of its window. <br>[Reference](reference.md#one-picture-across-all-the-cells) | ![61 Cells that grow with a Field](img/61.gif)<br>**61 Cells that grow with a Field**<br>Cells are larger where the Field goes. <br>[Reference](reference.md#focus-and-grow) |
| ![62 Around a ring](img/62.gif)<br>**62 Around a ring**<br>Every handle follows its arc or its radius. <br>[Reference](reference.md#ring-1) | ![63 Type that fits](img/63.gif)<br>**63 Type that fits**<br>Letters stretch with their cells, up to a limit. <br>[Reference](reference.md#content) |
| ![120 Bento as lines](img/120.gif)<br>**120 Bento as lines**<br>The layout in one layer, with a circle where the lines meet. <br>[Reference](reference.md#as-lines) |  |

## Formations and particles

Many layers that draw something, or that keep coming.

| | |
|---|---|
| ![102 Formations](img/102.gif)<br>**102 Formations**<br>One form, then another. <br>[Reference](reference.md#formations) | ![103 Filled by layers](img/103.gif)<br>**103 Filled by layers**<br>A form filled with anything. <br>[Reference](reference.md#formations) |
| ![104 Fall](img/104.gif)<br>**104 Fall**<br>From the whole edge, one by one. <br>[Reference](reference.md#flow) | ![105 Until it is full](img/105.gif)<br>**105 Until it is full**<br>They fall, hit and pile up. <br>[Reference](reference.md#fill) |
| ![106 Fountain](img/106.gif)<br>**106 Fountain**<br>Letters and records, up and back down. <br>[Reference](reference.md#flow) | ![107 Outward](img/107.gif)<br>**107 Outward**<br>They leave in every direction. <br>[Reference](reference.md#flow) |

## Deformers and formats

Text, shapes and clones that bend, break and change form.

| | |
|---|---|
| ![84 Bend](img/84.gif)<br>**84 Bend**<br>A title that bends and keeps its curves. <br>[Reference](reference.md#the-deformers) | ![85 Twist](img/85.gif)<br>**85 Twist**<br>A word that turns like a ribbon. <br>[Reference](reference.md#the-deformers) |
| ![86 Wrap](img/86.gif)<br>**86 Wrap**<br>A line that becomes a ring. <br>[Reference](reference.md#the-deformers) | ![87 Spline Wrap](img/87.gif)<br>**87 Spline Wrap**<br>Over the line, and back under it. <br>[Reference](reference.md#the-deformers) |
| ![88 Several at once](img/88.gif)<br>**88 Several at once**<br>A wave, then a bend, on every line together. <br>[Reference](reference.md#the-deformers) | ![89 Melt](img/89.gif)<br>**89 Melt**<br>It falls, spreads and drips. <br>[Reference](reference.md#the-deformers) |
| ![90 Explosion FX](img/90.gif)<br>**90 Explosion FX**<br>A blast with weight. <br>[Reference](reference.md#the-deformers) | ![91 Morph](img/91.gif)<br>**91 Morph**<br>One word turns into another. <br>[Reference](reference.md#the-deformers) |
| ![101 Morph with a turn](img/101.gif)<br>**101 Morph with a turn**<br>Every letter turns over on its way. <br>[Reference](reference.md#the-deformers) | ![92 Lines](img/92.gif)<br>**92 Lines**<br>Dash, pulse, lightning and branches. <br>[Reference](reference.md#lines-1) |
| ![93 Only where the Field is](img/93.gif)<br>**93 Only where the Field is**<br>A Field limits the twist. <br>[Reference](reference.md#what-it-does-to-each-layer) | ![94 Gravity](img/94.gif)<br>**94 Gravity**<br>One pulls the lines, the other one pushes them. <br>[Reference](reference.md#the-deformers) |
| ![98 Push](img/98.gif)<br>**98 Push**<br>Something pushes the letters, and they come back. <br>[Reference](reference.md#the-deformers) | ![100 Push, hard](img/100.gif)<br>**100 Push, hard**<br>The same, without bending. <br>[Reference](reference.md#the-deformers) |
| ![99 Slide](img/99.gif)<br>**99 Slide**<br>The bend moves along its axis. <br>[Reference](reference.md#the-deformers) | ![95 In depth](img/95.gif)<br>**95 In depth**<br>A flat title that bends in depth. <br>[Reference](reference.md#deformers-in-3d) |
| ![96 Ripple of clones](img/96.gif)<br>**96 Ripple of clones**<br>The same Deformers, on clones in 3D. <br>[Reference](reference.md#deformers-in-3d) | ![97 Formats](img/97.gif)<br>**97 Formats**<br>One composition, every format. <br>[Reference](reference.md#formats) |
| ![108 Cut](img/108.gif)<br>**108 Cut**<br>Equal parts of any path, that travel along it. <br>[Reference](reference.md#lines-1) | ![109 Flag](img/109.gif)<br>**109 Flag**<br>Each part arrives a little later. <br>[Reference](reference.md#motion) |
| ![110 Window](img/110.gif)<br>**110 Window**<br>Nothing leaves the frame. <br>[Reference](reference.md#the-deformers) | ![111 Stretch by Speed](img/111.gif)<br>**111 Stretch by Speed**<br>The move stretches the word. <br>[Reference](reference.md#motion) |

## Soft bodies and balloons

| | |
|---|---|
| ![67 Soft and hard](img/67.gif)<br>**67 Soft and hard**<br>Twenty soft shapes and twenty hard ones in the same fall. <br>[Reference](reference.md#soft-bodies) | ![68 Type that squashes](img/68.gif)<br>**68 Type that squashes**<br>Words that bend where they land. <br>[Reference](reference.md#soft-bodies) |
| ![69 Pictures bend too](img/69.gif)<br>**69 Pictures bend too**<br>Compositions, images and video take a warp. <br>[Reference](reference.md#soft-bodies) | ![70 Until it is full](img/70.gif)<br>**70 Until it is full**<br>Shapes that grow and close the gaps. <br>[Reference](reference.md#grow) |
| ![71 Balloons](img/71.gif)<br>**71 Balloons**<br>Letters that swell and fold, all flat. <br>[Reference](reference.md#balloon) | ![72 Balloons, 3D look](img/72.gif)<br>**72 Balloons, 3D look**<br>The same folds with light. <br>[Reference](reference.md#3d-look) |

## Physics

| | |
|---|---|
| ![14 Fall and Bounce](img/14.gif)<br>**14 Fall and Bounce**<br>Letters collide with their real outlines. <br>[Bodies](reference.md#bodies) | ![15 Dormant](img/15.gif)<br>**15 Dormant**<br>Pieces that wait until something hits them. <br>[Bodies](reference.md#bodies) |
| ![16 Container](img/16.gif)<br>**16 Container**<br>Everything stays inside an animated shape. <br>[Bodies](reference.md#bodies) | ![17 Float then Fall](img/17.gif)<br>**17 Float then Fall**<br>A Field holds the title until physics starts. <br>[When physics starts](reference.md#when-physics-starts) |
| ![18 Field Force](img/18.gif)<br>**18 Field Force**<br>A Field attracts bodies as it passes. <br>[Fields as forces](reference.md#fields-as-forces) | ![19 Slow Motion Field](img/19.gif)<br>**19 Slow Motion Field**<br>Time slows down inside a box. <br>[Fields as forces](reference.md#fields-as-forces) |
| ![30 Flow Along a Path](img/30.gif)<br>**30 Flow Along a Path**<br>Bodies follow a drawn curve. <br>[Fields as forces](reference.md#fields-as-forces) | ![29 Zero Gravity Orchestra](img/29.gif)<br>**29 Zero Gravity Orchestra**<br>Three sounds push bodies in space. <br>[Sound](reference.md#sound) |
| ![20 Impact Color](img/20.gif)<br>**20 Impact Color**<br>Every hit runs through a gradient. <br>[Impact color](reference.md#impact-color) | ![21 3D Cards](img/21.gif)<br>**21 3D Cards**<br>Flat layers that tumble in 3D. <br>[3D physics](reference.md#3d-physics) |
| ![73 Pinball](img/73.gif)<br>**73 Pinball**<br>Bumpers that throw the balls back, and flippers that follow their keys. <br>[Bodies](reference.md#bodies) |  |

## Threads

| | |
|---|---|
| ![32 Chain](img/32.gif)<br>**32 Chain**<br>A word lands on a bar and hangs as one piece. <br>[Chain](reference.md#chain) | ![33 Text on a Path](img/33.gif)<br>**33 Text on a Path**<br>Letters ride on a hanging rope. <br>[Rope and Rail](reference.md#rope-and-rail) |
| ![34 Pendulums](img/34.gif)<br>**34 Pendulums**<br>One letter hits the row and the last one leaves, again and again. <br>[Pendulums](reference.md#pendulums) | ![36 Double Pendulum](img/36.gif)<br>**36 Double Pendulum**<br>Two links per pendulum, and motion that never repeats. <br>[Pendulums](reference.md#pendulums) |
| ![35 Path Nodes](img/35.gif)<br>**35 Path Nodes**<br>A line that only bends at the points of its path. <br>[Path nodes](reference.md#path-nodes) |  |

## All together

![Letters float, get released by a Field, fall and flash](img/22.gif)

**22 All Together.** A Noise Field makes the letters float, a Field with the Release force lets them go one by one, and each impact runs through the gradient.
