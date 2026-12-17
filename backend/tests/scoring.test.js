const { scoreProduct } = require('../src/services/scoring');

const lipstick = { undertone: 'warm', finish: 'matte', suits_tones: ['brown'] };

describe('scoreProduct (Report Table 3.4)', () => {
  it('adds points and reasons for a full match', () => {
    const r = scoreProduct(lipstick, { skinTone: 'brown', skinType: 'oily', undertone: 'warm' });
    expect(r.score).toBe(7);
    expect(r.reasons).toHaveLength(3);
  });

  it('lowers the score for mismatches and gives no reason', () => {
    const r = scoreProduct(lipstick, { skinTone: 'light', skinType: 'dry', undertone: 'cool' });
    expect(r.score).toBe(-5);
    expect(r.reasons).toHaveLength(0);
  });
});
