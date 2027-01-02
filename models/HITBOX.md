# The hitbox standard, approved by Jonas on 2 January 2027

Jonas, 2 January 2027: "the guidelines of where the hitbox should be in relation to the size of the model should be standerdized. The players should be able to "predict" the hitbox in gameplay by looking at the model."

A player learns one thing: **you can walk until you touch the foot of it.** This holds for every model.

1. The hitbox follows the foot: everything of the model lower than 35 cm, about a traveller's knee.
2. The edge is 5 cm outside the foot, the same on all sides of all models. That is about 3 game pixels on an iPhone 15.
3. There are two shapes only. A round foot has a circle, a square foot has a box. A model is never given a foot that fits neither.
4. The foot fills its hitbox. Measured all the way round, the model is 5 to 13 cm from the edge. Corners between parts are filled with something that belongs to the thing (a crate, a flat case), not with a bare base.
5. The foot is the widest part. Nothing higher up reaches past the hitbox.
6. The shadow is the hitbox, exactly. So the 5 cm can be seen as a thin dark line round the foot.
7. Trees are the one exception, because a crown hangs over its foot. Their hitbox is the smallest circle round the crown, and the longest leaf tips touch it. A crown should be as round as it can be.
8. A traveller's own hitbox is a circle of 20 cm, and so is their shadow. They stop where the two shadows touch.
9. Nobody types a hitbox by hand. `hitbox.js` makes it from the model (`fit`, `around`), and `lobby/check.mjs` measures it and marks what breaks the standard with <<<.
