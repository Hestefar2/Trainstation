// The Ticket Inspector: the numbers of his Form.
//
// The Form itself is a text document with numbered rules (R1, B2, H3 ...). This file holds only the numbers in it:
// the colours and the proportions. Every 3D particular of him reads them from here, so a colour or a proportion
// cannot drift between two particulars. A particular never changes this file. Only a new draft of the Form does.
export const FORM = {
  draft: 13,
  // B1: he is 150% of a traveller, cap included. A traveller is 1.65 metres.
  traveller: 1.65,
  tall: 1.5,
  wide: 0.48,         // B1: from elbow to elbow he is this share of his height
  // the four pieces of him, as shares of his height, from the top
  shares: { cap: 0.13, head: 0.22, trunk: 0.37, legs: 0.28 },
  colours: {
    navy: '#232f63',      // vest front, cap
    chalk: '#e9e6da',     // pinstripes
    blueGrey: '#4a5578',  // back of the vest
    shirt: '#f3efe2',     // shirt, sleeves, collar
    steam: '#f1efe9',     // brows, whiskers, hair
    red: '#b8432f',       // cap band, tie, sleeve garters: nowhere else
    brass: '#d6a63a',     // badge, buttons, watch chain, the rivet of the punch
    skin: '#e6b288',      // the same as the travellers
    rosy: '#de8468',      // nose
    charcoal: '#33343c',  // trousers
    black: '#17171b',     // peak of the cap, shoes, pupils, the rims of his glasses
    steel: '#aab0b8', horn: '#4a2a17',     // ticket punch
    card: '#EACD8E', cardShade: '#D0A95F', ink: '#3A2418', ticketRed: '#A92E26',   // the ticket to the east, from its own Form
  },
  // B2, H1: his stance, which Jonas fixed. `line` is how far forward of his ankles each part of him sits, in metres
  // (behind is negative). His head is tipped back and tilted to one side, in radians (16 and 7 degrees).
  stance: { line: { hips: -0.03, waist: -0.01, chest: 0.03, shoulders: -0.01, collar: -0.04 }, headBack: 0.28, headTilt: 0.13 },
  // N1: the six animations he has as the host. The list is the animation chat's proposal until Jonas has seen them.
  animations: ['idle', 'walk', 'talk', 'punch', 'handOut', 'point'],
  // H5: his brows show his mood. How far each one turns, in radians.
  moods: { pleased: 0.15, neutral: 0, stern: -0.42 },
};
export const HEIGHT = FORM.traveller * FORM.tall;
