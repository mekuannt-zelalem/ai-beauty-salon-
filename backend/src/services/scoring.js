/** Scores one shade or earring for one user (Report Table 3.4, 3.5 and Figure 4.14). */
const PREFERRED_FINISHES = {
  oily: ['matte'],
  dry: ['cream', 'satin', 'gloss'],
  combination: ['satin', 'matte'],
  normal: ['matte', 'satin', 'cream', 'gloss'],
};

const FINISH_REASONS = {
  oily: 'A matte finish helps control shine on oily skin',
  dry: 'A creamy, satin or glossy finish feels more comfortable on dry skin',
  combination: 'A satin or matte finish balances an oily T-zone with drier cheeks',
  normal: 'Normal skin works well with this finish',
};

function scoreProduct(product, { skinTone, skinType, undertone }) {
  let score = 0;
  const reasons = [];
  const add = (points, reason) => {
    score += points;
    if (reason) reasons.push(reason);
  };

  if (undertone && product.undertone) {
    if (product.undertone === undertone) {
      add(3, `Its ${product.undertone} tone matches your ${undertone} undertone`);
    } else if (['neutral', 'any'].includes(product.undertone)) {
      add(1, `A neutral shade that also suits a ${undertone} undertone`);
    } else if (undertone !== 'neutral') {
      add(-2);
    }
  }

  if (skinTone) {
    const tones = product.suits_tones || [];
    if (!tones.length || tones.includes(skinTone)) {
      add(2, `Flatters ${skinTone.replace('_', ' ')} skin tone`);
    } else {
      add(-2);
    }
  }

  if (skinType && product.finish) {
    if (PREFERRED_FINISHES[skinType].includes(product.finish)) add(2, FINISH_REASONS[skinType]);
    else add(-1);
  }

  return { score, reasons };
}

module.exports = { scoreProduct };
