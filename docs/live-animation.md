# Live Animation

Use **Live Animation** to record a gesture as native Position keys or smooth a move you already animated. The keys stay editable in After Effects.

## Record a take

1. Put the playhead where the move should start, inside the visible span of every target. Select 1 to 24 unlocked layers. To work on a separate controller, click **New null** instead.
2. Choose **Drawing pad** for a two-dimensional gesture. Click **Record selected**, then drag in the preview. Each layer moves by the same X and Y offset in its own Position coordinates. Z stays fixed.
3. Click **Stop**. The dock samples the move at the composition frame rate and trims the still frames before and after the gesture. It keeps pauses inside the move. With several layers, trimming starts when the first one moves and ends when the last one stops.

**If the layers already have Position keys**, the panel asks before recording. Choosing **Record over keys** and finishing the take replaces the entire Position track, including keys outside the gesture. **Cancel** discards the recording.

**Viewport (experimental)** reads Position as you drag the layers in the Composition viewer. Keep the playhead and frame rate fixed. After Effects can pause reads during a drag. If the path skips or the panel reports no movement, switch to **Drawing pad**.

If the trimmed take runs past a layer or the composition, choose **Extend & write** to extend the necessary out points and duration, or **Cancel** to discard it. Extending a layer cannot add frames to its source footage. A recording can contain up to 60,000 frame samples across all selected layers.

## Smooth Position keys

After recording, the take is already loaded. For existing animation, select layers with at least two distinct Position key times and click **Load selected keys**. Loading leaves the timeline unchanged. Joined Position and separated dimensions both work. Disable or bake active Position expressions first.

Drag **Motion Smooth** to compare the original path in gray with the preview in the dock color. The count shows how many key times the result would use. Keys on separate axes at the same time count once per layer. Click **Apply smoothing** to write the result, then play it in After Effects to judge the timing. Spatial interpolation can make the motion between keys differ slightly from the preview.

Each adjustment starts from the original move. For example, after applying 70%, try 25% to bring back more detail. The second pass starts from the same source. If you edit Position by hand, reload the keys before applying again. The edited track becomes the new starting point.

| To do this | Use |
|---|---|
| Remove smoothing and keep the take | Set **Motion Smooth** to **0%** and click **Apply smoothing**. For existing animation this restores the original keys, timing, easing and spatial handles. |
| Recover Position from before a recording or import | Click **Delete take** and confirm. This option is unavailable for ordinary keys loaded for smoothing. |
| Close the preview without changing any keys | Click **Clear preview**. Select the layers and click **Load selected keys** to return. |

The layer comment holds the backup. Keep the `MF-LA3<…>` section intact when editing comments so the original motion can be restored after reopening the project.

## Import a Motion Sketch

Record in After Effects Motion Sketch at **100% speed** with **Smoothing 0**. Select the resulting layers and click **Import Motion Sketch keys**. Import expects joined Position with one key per frame. It trims the still ends and places the first movement at the original first key time. For irregular timing, separated dimensions or deliberate holds at the ends, use **Load selected keys**.

To turn the move into a path, select the animated layer and choose **Lines > Trail > Whole path > Keep as path**.
