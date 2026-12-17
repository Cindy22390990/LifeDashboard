import { describe, expect, it } from 'vitest';
import { flattenTransactionPages } from '../utils/dashboardTransactionCalculations';

describe('flattenTransactionPages', () => {
  it('flattens pages without changing their item order', () => {
    const flattened = flattenTransactionPages([
      { items: ['first', 'second'] },
      { items: ['third'] },
    ]);

    expect(flattened).toEqual(['first', 'second', 'third']);
  });

  it('handles pages with missing or null items', () => {
    expect(flattenTransactionPages([
      { items: ['first'] },
      { items: null },
      {},
      { items: ['last'] },
    ])).toEqual(['first', 'last']);
  });
});
