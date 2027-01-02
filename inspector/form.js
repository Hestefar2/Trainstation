// The Ticket Inspector: the numbers of his Form.
//
// The Form itself is a text document with numbered rules (R1, B2, H3 ...). This file holds only the numbers in it:
// the colours and the proportions. Every 3D particular of him reads them from here, so a colour or a proportion
// cannot drift between two particulars. A particular never changes this file. Only a new draft of the Form does.
export const FORM = {
  draft: 1,
  // B1: he is 150% of a traveller, cap included. A traveller is 1.65 metres.
  traveller: 1.65,
  tall: 1.5,
  // the four pieces of him, as shares of his height, from the top
  shares: { cap: 0.10, head: 0.17, trunk: 0.40, legs: 0.33 },
  belly: 0.40,        // B2: the belly, at half his height, is this share of his height across
  shoulders: 0.60,    // B3: his shoulders are this share of the belly's width
  leg: 1 / 9,         // B4: one leg is this share of the belly's width
  colours: {
    navy: '#232f63',      // vest front, cap
    chalk: '#e9e6da',     // pinstripes
    blueGrey: '#4a5578',  // back of the vest
    shirt: '#f3efe2',     // shirt, sleeves, collar
    steam: '#f4f1ea',     // moustache, brows, hair
    red: '#b8432f',       // cap band, tie, sleeve garters: nowhere else
    brass: '#d6a63a',     // badge, buttons, watch chain
    skin: '#e6b288',      // the same as the travellers
    rosy: '#de8468',      // nose
    charcoal: '#33343c',  // trousers
    black: '#17171b',     // peak of the cap, shoes, eyes
    steel: '#aab0b8',     // ticket punch
  },
  // H4: the moustache shows his mood. How far the tips turn, in radians.
  moods: { pleased: 0.3, neutral: 0, stern: -0.34 },
};
export const HEIGHT = FORM.traveller * FORM.tall;
