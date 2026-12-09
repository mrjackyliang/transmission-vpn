import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type {
  Tests_Web_TokenDialog_Markup,
  Tests_Web_TokenDialog_RenderTokenDialog_Overrides,
  Tests_Web_TokenDialog_RenderTokenDialog_Returns,
  Tests_Web_TokenDialog_TokenDialogModule,
} from '../src/types/tests/web/token-dialog.test.d.ts';

/**
 * Token Dialog - Render Token Dialog.
 *
 * Renders the open token dialog to markup, with any prop replaced by the
 * overrides. Its actions reject because rendering never calls them.
 *
 * @param {Tests_Web_TokenDialog_RenderTokenDialog_Overrides} overrides - Overrides.
 *
 * @returns {Tests_Web_TokenDialog_RenderTokenDialog_Returns}
 *
 * @since 2.4.3
 */
async function renderTokenDialog(overrides: Tests_Web_TokenDialog_RenderTokenDialog_Overrides): Tests_Web_TokenDialog_RenderTokenDialog_Returns {
  const tokenDialogModule: Tests_Web_TokenDialog_TokenDialogModule = await vi.importActual<Tests_Web_TokenDialog_TokenDialogModule>('../src/web/token-dialog.tsx');

  return renderToStaticMarkup(createElement(tokenDialogModule['TokenDialog'], {
    onClose: () => undefined,
    onCreate: async () => Promise.reject(new Error('Not called while rendering.')),
    onUpdate: async () => Promise.reject(new Error('Not called while rendering.')),
    open: true,
    token: null,
    ...overrides,
  }));
}

describe('token dialog', () => {
  it('renders nothing while closed', async () => {
    const markup: Tests_Web_TokenDialog_Markup = await renderTokenDialog({ open: false });

    expect(markup).toBe('');

    return;
  });

  it('offers every scope when creating a token', async () => {
    const markup: Tests_Web_TokenDialog_Markup = await renderTokenDialog({});

    expect(markup).toContain('Create token</h2>');

    expect(markup).toContain('The token is shown once, right after it&#x27;s created.');

    expect(markup).toContain('Includes torrents:read.');

    expect(markup).toContain('<label aria-label="torrents:read" class="check-row"><input disabled="" type="checkbox" checked=""/>');

    expect(markup).toContain('<label aria-label="torrents:write" class="check-row"><input type="checkbox" checked=""/>');

    expect(markup).toContain('<label aria-label="vpn:read" class="check-row"><input type="checkbox"/>');

    expect(markup).not.toContain('Your role can&#x27;t grant this scope.');

    expect(markup).not.toContain('value="keep"');

    expect(markup).toContain('<option value="never" selected="">Never</option>');

    expect(markup).toContain('A name you&#x27;ll recognize, like the app that uses it.');

    return;
  });

  it('keeps the saved expiry and flags scopes the role cannot grant when editing', async () => {
    const markup: Tests_Web_TokenDialog_Markup = await renderTokenDialog({
      allowedScopes: [
        'torrents:read',
        'torrents:write',
      ],
      token: {
        createdAt: '2026-01-01T00:00:00Z',
        expiresAt: '2026-12-31T00:00:00Z',
        id: 'tok-1',
        lastUsedAt: null,
        name: 'Backup script',
        scopes: ['torrents:read'],
      },
    });

    expect(markup).toContain('Edit Backup script</h2>');

    expect(markup).toContain('Change its name, what it can do, or when it expires.');

    expect(markup).toContain('<option value="keep">Keep ');

    expect(markup.split('Your role can&#x27;t grant this scope.')).toHaveLength(5);

    expect(markup).toContain('>Save</span>');

    return;
  });

  return;
});
