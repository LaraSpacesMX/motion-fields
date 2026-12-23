# Overview

Motion Fields has two panels.

- **Motion Fields** adds Fields: areas that move, turn, scale, fade or color the layers inside them. They stay live, and you animate them in After Effects.
- **Motion Fields Physics** simulates gravity, collisions and threads, and writes the result as a few keys.

They work together. A Field can carry letters gently, then let physics take over, or push bodies as a force.

## Which one do I need?

| I want to | Use |
|---|---|
| Push or attract letters around a point | Circle Field, Push / Pull |
| Bring a title in letter by letter | Linear Field over the title |
| Make layers aim at something | Any Field, Orient % |
| Make things float with no keyframes | Noise Field |
| Drive layers with an image | Map Field |
| Carry layers with the motion of a noise or a video | Map Field, Find motion, Bake drift |
| React to sound | Audio signal, Audio Field |
| Make a word fall and bounce | Split letters, Physics |
| Hang a word from a line | Physics, Threads |
| Preview faster once a move is approved | Bake |

## How a project usually goes

1. **Prepare.** Fields work on text, shapes, solids, images, video and precomps as they are. Physics needs one layer per body, so use **Split letters** on text.
2. **Add Fields.** Select the layers, click a type, adjust it in Effect Controls. Stack as many as you need.
3. **Animate.** Keyframe the Field, not the layers.
4. **Add physics, if needed.** Load the layers, set bodies and threads, then **Render keys**.
5. **Finish.** Edit the keys by hand, or **Bake** the Fields.

Every example below is a composition in the demo project, with the same number.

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

## Physics

| | |
|---|---|
| ![14 Fall and Bounce](img/14.gif)<br>**14 Fall and Bounce**<br>Letters collide with their real outlines. <br>[Bodies](reference.md#bodies) | ![15 Dormant](img/15.gif)<br>**15 Dormant**<br>Pieces that wait until something hits them. <br>[Bodies](reference.md#bodies) |
| ![16 Container](img/16.gif)<br>**16 Container**<br>Everything stays inside an animated shape. <br>[Bodies](reference.md#bodies) | ![17 Float then Fall](img/17.gif)<br>**17 Float then Fall**<br>A Field holds the title until physics starts. <br>[When physics starts](reference.md#when-physics-starts) |
| ![18 Field Force](img/18.gif)<br>**18 Field Force**<br>A Field attracts bodies as it passes. <br>[Fields as forces](reference.md#fields-as-forces) | ![19 Slow Motion Field](img/19.gif)<br>**19 Slow Motion Field**<br>Time slows down inside a box. <br>[Fields as forces](reference.md#fields-as-forces) |
| ![30 Flow Along a Path](img/30.gif)<br>**30 Flow Along a Path**<br>Bodies follow a drawn curve. <br>[Fields as forces](reference.md#fields-as-forces) | ![29 Zero Gravity Orchestra](img/29.gif)<br>**29 Zero Gravity Orchestra**<br>Three sounds push bodies in space. <br>[Sound](reference.md#sound) |
| ![20 Impact Color](img/20.gif)<br>**20 Impact Color**<br>Every hit runs through a gradient. <br>[Impact color](reference.md#impact-color) | ![21 3D Cards](img/21.gif)<br>**21 3D Cards**<br>Flat layers that tumble in 3D. <br>[3D physics](reference.md#3d-physics) |

## Threads

| | |
|---|---|
| ![32 Chain](img/32.gif)<br>**32 Chain**<br>A word lands on a bar and hangs as one piece. <br>[Chain](reference.md#chain) | ![33 Text on a Path](img/33.gif)<br>**33 Text on a Path**<br>Letters ride on a hanging rope. <br>[Rope and Rail](reference.md#rope-and-rail) |
| ![34 Pendulums](img/34.gif)<br>**34 Pendulums**<br>Each letter swings from its own point. <br>[Pendulums](reference.md#pendulums) | ![36 Double Pendulum](img/36.gif)<br>**36 Double Pendulum**<br>Two links per pendulum, and motion that never repeats. <br>[Pendulums](reference.md#pendulums) |
| ![35 Path Nodes](img/35.gif)<br>**35 Path Nodes**<br>A line that only bends at the points of its path. <br>[Path nodes](reference.md#path-nodes) |  |

## All together

![Letters float, get released by a Field, fall and flash](img/22.gif)

**22 All Together.** A Noise Field makes the letters float, a Field with the Release force lets them go one by one, and each impact runs through the gradient.
