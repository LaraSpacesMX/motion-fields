# Motion Fields

Fields, Deformers, rigs, clones, formations, particles, bento layouts and physics for After Effects, in one window. For 2D layers, flat 3D layers and After Effects meshes.

![Letters float, get released by a Field, fall and flash](docs/img/22.gif)

![The window with four docks open](docs/img/window.png)

Everything it creates is native. Fields, Cloners and Bentos are shape layers with Effect Controls, and clones and cells are ordinary layers. Physics is written as a few keys: position and rotation, and paths when a body bends. If you remove the extension, the project keeps working.

## Why

- **Attraction, push and aim without scripts.** The usual route is outlines, one layer per letter, a null and an `atan2` expression. Here it is a text layer and a Field.
- **Clones that stay live.** Repeat layers in grids, circles, paths, shapes or volumes, and keyframe the pattern itself.
- **Deformers.** Bend, twist, wrap, melt, shatter and 31 more, live, on text, shapes, pictures and clones, one after another.
- **Formations.** The same layers draw one form after another, like a drone show. The forms are your own drawings, and they can move.
- **Particles.** Shapes, pictures and compositions that leave from an area, one by one. They pass, or pile up until they fill the frame.
- **Layouts that hold together.** Cells of different sizes share their edges: move one and the rest adapts. Draw the layout in the panel, or start from the layers and guides you already have.
- **One handle for many values.** Pose the same layers in several ways, and a slider or a pad takes them from one to another.
- **Soft bodies.** Shapes, type and pictures squash, bend and get their form back, next to hard ones. They can also grow until they fill the frame.
- **Balloon.** Shapes and letters that swell and fold, all flat. Every point of the path is a fold. Light is optional.
- **One palette for everything.** Up to 10 colors on a null, with an amount for each. Change one and every clone follows.
- **[Live Animation](docs/live-animation.md).** Record a gesture on one or more layers at the composition frame rate. Smooth the take or existing Position keys and recover the original at any time.
- **Lines that follow.** Trails, chains, ribbons, webs between clones, and lines between two paths.
- **A front and a back.** Volumes that hide their back, cards with another side, and layers that look at the camera or at each other.
- **One curve for many layers.** Draw it once, and each layer reads its own point.
- **Every format.** The same composition in 9:16, 4:5 or 1:1, with its layers placed again.
- **Presets.** Save a whole arrangement and use it on other layers, in another format.
- **Everything works together.** A Field can move a whole grid of clones. It can also float a title, release it into physics, slow it down or pull it back.
- **Keys you can edit.** A bounce is one key, not thirty.
- **Sound and video as input.** A beat can travel through a composition as a wave, and the motion in a clip can steer other layers.

## Documentation

1. [Overview](docs/overview.md): what it does, with every example and when to use it
2. [Reference](docs/reference.md): every dock and every control
3. [Live Animation](docs/live-animation.md) covers recording, Motion Smooth, restoring keys and Motion Sketch import.

Also: [roadmap](docs/roadmap.md) and [changelog](CHANGELOG.md).

`demo/Motion Fields Demo.zip`, `demo/Motion Fields Cloner Demo.zip`, `demo/Motion Fields Bento Demo.zip`, `demo/Motion Fields Rigs Demo.zip`, `demo/Motion Fields Soft Demo.zip`, `demo/Motion Fields Signals Demo.zip`, `demo/Motion Fields Lines Demo.zip`, `demo/Motion Fields Deform Demo.zip`, `demo/Motion Fields Formations Demo.zip`, `demo/Motion Fields Particles Demo.zip` and `demo/Motion Fields 2.1 Demo.zip` are After Effects projects with one composition for each example. The sound used in 28 and 29, and the song used in 74 to 79, are not included.

Music in 74 to 79: Kaytranada Type Beat "Posh", by [Wonderlust Beats](https://www.youtube.com/@WonderlustBeats), free for non-profit use. [Listen to it](https://www.youtube.com/watch?v=Q4AYzBhttOk).

## Install

Requires After Effects 2024 or later. Developed and tested on After Effects 2027, macOS. The Windows installation is new and has not been tested in After Effects for Windows yet: if something fails, please [open an issue](https://github.com/LaraSpacesMX/motion-fields/issues).

[Download MotionFields.zip](https://github.com/LaraSpacesMX/motion-fields/raw/main/download/MotionFields.zip), version 2.3.0, and extract all of it. Quit After Effects before you install. It takes the place of version 1, and your projects keep working.

The installation turns on `PlayerDebugMode`, which lets After Effects load panels that are not signed. It applies to every CEP panel in your user account.

### Windows

1. Double-click `Install on Windows.bat`. It does not need administrator rights.
2. If Windows shows a warning because the file comes from the internet, choose **More info**, then **Run anyway**. You can open the file in Notepad first to read what it does.
3. Open After Effects.

To install by hand, copy the `MotionFields` folder into `%APPDATA%\Adobe\CEP\extensions` (create it if it does not exist) and run this in Command Prompt:

```bat
reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
reg add "HKCU\Software\Adobe\CSXS.12" /v PlayerDebugMode /t REG_SZ /d 1 /f
```

### macOS

1. Paste this in Terminal, from the folder that contains `MotionFields`:

   ```sh
   mkdir -p ~/Library/Application\ Support/Adobe/CEP/extensions
   rm -rf ~/Library/Application\ Support/Adobe/CEP/extensions/MotionFields
   cp -R MotionFields ~/Library/Application\ Support/Adobe/CEP/extensions/
   defaults write com.adobe.CSXS.11 PlayerDebugMode 1
   defaults write com.adobe.CSXS.12 PlayerDebugMode 1
   ```

2. Open After Effects.

### Open the window

In the Window menu, under Extensions, choose **Motion Fields**. The rail on the left has 14 docks: Fields, Physics, Rigs, Cloner, Deform, Bento, Formations, Particles, Lines, Live Animation, Palette, Signals, Formats and Presets. If you do not know which one you need, type what you want to do in the search box.

Use the sliders button next to the version to change dock colors and spacing. Each dock keeps its own color when pinned, moved or reopened. The appearance settings are saved on this computer.

### Updates

The panel asks GitHub once a day if there is a newer version, and shows a line at the top when there is one. It downloads one small file and sends nothing about you or your project. Click the version number at the top right to look for updates, or to turn this off.

To get an email with each version, open this repository on GitHub and choose **Watch**, **Custom**, **Releases**. GitHub does not tell the owners of a fork: use **Sync fork** to bring it up to date.

### Uninstall

Quit After Effects and delete the `MotionFields` folder from `%APPDATA%\Adobe\CEP\extensions` on Windows, or from `~/Library/Application Support/Adobe/CEP/extensions` on macOS. Projects made with it keep working.

## Quick start

**Push a title away from a point**

1. Select a text layer. Leave it as text.
2. In **Fields**, click **Circle**. A Field appears, already linked to the text.
3. Move the Field, or keyframe its Position. The letters react.
4. Change Radius, Push / Pull or Scale % in Effect Controls.

**Repeat a layer**

1. Select one or more layers, in the order you want them.
2. In **Cloner**, click **Grid**.
3. Change Count and Spacing in Effect Controls. If you ask for more clones than there are, click **Update** in the panel.
4. With the Cloner selected, click **Circle** in Fields. The Field reaches every clone.

**Move something with a song**

1. Select the layer of the song and click an instrument in **Signals**, such as **Bass**.
2. An Envelope appears: it goes up and down on every note.
3. Click the name of a property in the timeline, such as Scale, and click **Link**.
4. Change how much it moves in Effect Controls, in **Beat - Scale**. If it looks late, lower **Offset** a frame or two.

**Make a bento**

1. In **Bento**, choose a layout under **Start from**, or select the layers of your own grid and click **Selected layers**.
2. Click **Make Bento** if you chose a layout. Drag the red handles in the composition, or the edges in the panel.
3. Select your images or texts and click **Place layers**.
4. Keyframe the handles.

**Bend a title**

1. Select a text layer.
2. In **Deform**, click **Bend**. The text turns into shapes that bend, and the text stays hidden behind.
3. Keyframe Angle or Strength % in Effect Controls.
4. Click **Twist** too. The two act in order.

**Draw forms with many layers**

1. Select a dot, a picture or several layers. In **Formations**, click **New Formation**.
2. Select the layers with the forms, in order, and click **Add poses**.
3. Click **Make keys**.

**Fill the frame**

1. Select the layers that will come out. In **Particles**, click **Fall**.
2. Choose **Fill** and click **Simulate**. They fall, hit each other and pile up.

**Make letters fall**

1. Select the text and click **Split letters** in Fields. Physics needs one layer per body.
2. Open **Physics** and click **Load selected layers**. The simulation plays.
3. Click **Render keys**. Each letter gets a handful of keys you can edit in the graph editor.

## Build from source

```sh
npm install
npm test        # every test outside After Effects; also builds
npm run build   # writes dist/MotionFields
```

Requires Node 22 or later.

## Contributing

Ideas and pull requests are welcome. Anyone can propose, and @LaraSpacesMX decides what gets merged. See [CONTRIBUTING](CONTRIBUTING.md).

## License

Copyright (C) 2026 LaraSpacesMX

[GPL-3.0-or-later](LICENSE). You can use Motion Fields for anything, including paid work, and change it. If you distribute a version of it, share its source under the same license. What you animate with it is yours.

It includes [third-party libraries](THIRD_PARTY_LICENSES.md) under their own licenses.

Not affiliated with Adobe. After Effects is a trademark of Adobe.
