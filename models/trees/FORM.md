# The Form of the trees, draft 5

The Form is the fixed definition. A model is one copy of it and is judged against it. Measures are shares of a
traveller, who is 1.65 m tall. The numbers are in `trees.js`.

## All trees

- A1. A tree is known by its outline alone: the fir is a point, the linden is a cloud, the birch is a tall feather.
- A2. The crown is built from skirts: closed rings of a few planes with a ragged hem. The hem is painted, not modelled.
- A3. Every skirt throws a shadow on the one below it. This is what gives the crown its depth.
- A4. Nothing is level or upright. Each skirt tips its own way, and no two skirts of a tree are the same.
- A5. The trunk stands on a foot that spreads over the ground. It never goes into the ground like a pole.
- A6. You never see through a crown. Behind every hem there is something dark.
- A7. Bright at the top, darker further down. No black.
- A8. A tree stays under 300 triangles, about what a traveller has.

## Fit for gameplay (these come before every other rule)

- G1. The tree stands straight on the ground, with no bed or base under it. Its shadow is the border: in the shadow nobody can stand, outside it everybody can.
- G2. The shadow is round and exactly as large as the circle the game blocks. Its size comes with the model: `solid`.
- G3. No leaf hangs out over ground you can stand on. The crown is never wider than the shadow.
- G4. The roots reach out over the shadow, so the ground there is plainly taken.
- G5. Nothing else dark lies on the grass beside the tree.
- G6. A tree is at most 1.9 travellers tall. While someone is behind it, the tree (not its shadow) turns into a net of pixels, so nobody is ever lost behind a tree.
- G7. Every kind has at least two variations, and both follow G1 to G6.

## The fir

- F1. 1.8 travellers tall, 1.3 wide. Four skirts, the lowest is the widest.
- F2. Signature: the top leans over a little, like the tip of a cap.
- F3. Short trunk, with roots like a crooked star.
- F4. Hems hang in points.

## The linden

- L1. 1.7 travellers tall, 1.5 wide. The tree of the station square.
- L2. Signature: the trunk forks, and each limb carries its own cloud. One cloud is large, the others sit lower around it.
- L3. Hems are rounded leaves, never points.

## The young fir (a second fir)

- F5. 1.4 travellers tall, 1.2 wide: short and stout. Three skirts, and the tip leans the other way, further than on the big one.
- F6. The same needles, wood and roots as the fir, so the two read as one family.

## The bent linden (a second linden)

- L4. 1.5 travellers tall, 1.4 wide. The trunk bends like an elbow, and one big cloud hangs out over the bend.
- L5. One small cloud sits low on the other side, to hold the balance. A third one sits in front.

## The birch

- B1. 1.7 travellers tall, 1.4 wide. It is top-heavy: the crown is more than half the height and hangs like a mop of hair.
- B2. Signature: a fat white trunk that swells at the foot, with a small second trunk beside it that has its own tuft.
- B3. Few and large shapes: one big skirt, one cap, one tuft. Long hems that hang low, to about a third of the tree's height from the ground or lower. The trunk shows under them.

## The swept birch (a second birch)

- B4. 1.5 travellers tall, 1.3 wide. One fat trunk that leans, and the whole crown is swept to one side like hair in the wind.
- B5. Two skirts only, and no second trunk. The same bark and leaves as the birch.

## What a copy may change

Turn, size up to 10 % down (never up, because of G6), and the season's leaves. Not the outline.

## Drafts

| Draft | What changed | Why |
| --- | --- | --- |
| 1 | The fir, the linden and the birch | Jonas asked for three trees |
| 2 | The birch is shorter, fatter and top-heavy, from five small tufts to three big shapes. A young fir and a bent linden are new | Jonas: the birch "Is not "nintendoy" enough in the proportions". The fir and the linden: approved, "Make one more" |
| 3 | The rules G1 to G7. All trees are smaller, stand on a bed of earth, and lost the big shadow. A swept birch is new | Jonas: "Their model shoul make it visually clear where the player can stand and where they cannot", "2 of each" |
| 4 | The bed of earth is gone and the shadow is the border. The leaves of both birches hang lower | Jonas: "The leafes of the birch should hang a little lower. The dirt underneath is not nessecery remove it" |
| 5 | The hitbox is the smallest circle round the crown (`../HITBOX.md`). The crown of the bent linden is rounder | Jonas: the hitbox "should be standerdized", players should "predict" it |
