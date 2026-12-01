/**
 * @file ScrollTable.test.ts
 * @author Jimmy Kurian
 * @copyright Copyright (c) 2026 Jimmy Kurian. All rights reserved. See LICENSE.
 */

import { describe, expect, it } from 'vitest';
import ScrollTable from '../../../src/components/ScrollTable.astro';
import { dom, normalize, render } from '../../support/container';

const rows = '<thead><tr><th>Rule</th></tr></thead><tbody><tr><td>TGM001</td></tr></tbody>';

describe('ScrollTable', () => {
  it('puts the table in a named region that takes keyboard focus', async () => {
    // Arrange
    const slots = { default: rows };

    // Act
    const html = await render(ScrollTable, { slots });

    // Assert
    const region = dom(html).querySelector('.table-scroll')!;
    expect(region.getAttribute('role')).toBe('group');
    expect(region.getAttribute('aria-label')).toBe('Scrollable table');
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(region.querySelector('table th')!.text).toBe('Rule');
    expect(region.querySelector('table td')!.text).toBe('TGM001');
    expect(normalize(html)).toMatchSnapshot();
  });

  it("keeps the table's own attributes on the table", async () => {
    // Arrange
    const props = { id: 'rules', class: 'wide' };

    // Act
    const html = await render(ScrollTable, { props, slots: { default: rows } });

    // Assert
    const table = dom(html).querySelector('.table-scroll > table')!;
    expect(table.id).toBe('rules');
    expect(table.classList.contains('wide')).toBe(true);
  });
});
