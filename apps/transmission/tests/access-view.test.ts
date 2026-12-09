import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  proxyLoginsHintPattern,
  rpcLoginsHintPattern,
} from '../src/web/regex.ts';

import type {
  Tests_Web_AccessView_AccessViewModule,
  Tests_Web_AccessView_BuildProps_Overrides,
  Tests_Web_AccessView_BuildProps_Returns,
  Tests_Web_AccessView_BuildProps_Unavailable,
  Tests_Web_AccessView_Connection_Default,
  Tests_Web_AccessView_Connection_Id,
  Tests_Web_AccessView_Connection_Name,
  Tests_Web_AccessView_Connection_Returns,
  Tests_Web_AccessView_Markup,
  Tests_Web_AccessView_Props,
  Tests_Web_AccessView_RenderAccessView_Module,
  Tests_Web_AccessView_RenderAccessView_Overrides,
  Tests_Web_AccessView_RenderAccessView_Returns,
  Tests_Web_AccessView_Unavailable,
  Tests_Web_AccessView_Unavailable_Returns,
  Tests_Web_AccessView_WebProxy,
} from '../src/types/tests/web/access-view.test.d.ts';

/**
 * Access View - Connection.
 *
 * Builds a VPN connection with only the fields the access view reads: its
 * identifier, name, and whether it is the default.
 *
 * @param {Tests_Web_AccessView_Connection_Id}      id        - Id.
 * @param {Tests_Web_AccessView_Connection_Name}    name      - Name.
 * @param {Tests_Web_AccessView_Connection_Default} isDefault - Is default.
 *
 * @returns {Tests_Web_AccessView_Connection_Returns}
 *
 * @since 2.4.3
 */
function connection(id: Tests_Web_AccessView_Connection_Id, name: Tests_Web_AccessView_Connection_Name, isDefault: Tests_Web_AccessView_Connection_Default): Tests_Web_AccessView_Connection_Returns {
  return {
    default: isDefault,
    id,
    name,
  } as Tests_Web_AccessView_Connection_Returns;
}

/**
 * Access View - Build Props.
 *
 * Builds access view props with nothing set up, with any prop replaced by the
 * overrides. Actions reject because rendering never calls them.
 *
 * @param {Tests_Web_AccessView_BuildProps_Overrides} overrides - Overrides.
 *
 * @returns {Tests_Web_AccessView_BuildProps_Returns}
 *
 * @since 2.4.3
 */
function buildProps(overrides: Tests_Web_AccessView_BuildProps_Overrides): Tests_Web_AccessView_BuildProps_Returns {
  const unavailable: Tests_Web_AccessView_BuildProps_Unavailable = async () => Promise.reject(new Error('Not called while rendering.'));

  return {
    connections: [],
    onCreateRPCLogin: unavailable,
    onCreateToken: unavailable,
    onCreateWebProxyLogin: unavailable,
    onDeleteRPCLogin: unavailable,
    onDeleteWebProxyLogin: unavailable,
    onOpenVPN: () => undefined,
    onRefreshWebProxy: unavailable,
    onRevokeToken: unavailable,
    onToggleRPC: unavailable,
    onToggleWebProxy: unavailable,
    onUpdateRPCLogin: unavailable,
    onUpdateToken: unavailable,
    onUpdateWebProxyLogin: unavailable,
    rpcEnabled: false,
    rpcLogins: [],
    tokens: [],
    webProxy: null,
    ...overrides,
  };
}

/**
 * Access View - Render Access View.
 *
 * Renders the access view to markup with the given prop overrides.
 *
 * @param {Tests_Web_AccessView_RenderAccessView_Overrides} overrides - Overrides.
 *
 * @returns {Tests_Web_AccessView_RenderAccessView_Returns}
 *
 * @since 2.4.3
 */
async function renderAccessView(overrides: Tests_Web_AccessView_RenderAccessView_Overrides): Tests_Web_AccessView_RenderAccessView_Returns {
  const accessViewModule: Tests_Web_AccessView_RenderAccessView_Module = await vi.importActual<Tests_Web_AccessView_RenderAccessView_Module>('../src/web/access-view.tsx');

  return renderToStaticMarkup(createElement(accessViewModule['AccessView'], buildProps(overrides)));
}

afterEach(() => {
  vi.unstubAllGlobals();

  return;
});

describe('Access view', () => {
  it('shows one no-login helper for each enabled proxy', async () => {
    const accessViewModule: Tests_Web_AccessView_AccessViewModule = await vi.importActual<Tests_Web_AccessView_AccessViewModule>('../src/web/access-view.tsx');

    vi.stubGlobal('window', { location: { hostname: 'localhost' } });

    const webProxy: Tests_Web_AccessView_WebProxy = {
      enabled: true,
      logins: [],
      port: 8_088,
      state: 'listening',
    };
    const unavailable: Tests_Web_AccessView_Unavailable = (): Tests_Web_AccessView_Unavailable_Returns => Promise.reject(new Error('Not called while rendering.'));
    const props: Tests_Web_AccessView_Props = {
      connections: [],
      onCreateRPCLogin: unavailable,
      onCreateToken: unavailable,
      onCreateWebProxyLogin: unavailable,
      onDeleteRPCLogin: async () => undefined,
      onDeleteWebProxyLogin: async () => undefined,
      onOpenVPN: () => undefined,
      onRefreshWebProxy: async () => webProxy,
      onRevokeToken: async () => undefined,
      onToggleRPC: async () => undefined,
      onToggleWebProxy: async () => webProxy,
      onUpdateRPCLogin: unavailable,
      onUpdateToken: async () => undefined,
      onUpdateWebProxyLogin: unavailable,
      rpcEnabled: true,
      rpcLogins: [],
      tokens: [],
      webProxy,
    };

    const markup: Tests_Web_AccessView_Markup = renderToStaticMarkup(createElement(accessViewModule['AccessView'], props));

    expect(markup.match(new RegExp(rpcLoginsHintPattern, 'gu'))).toHaveLength(1);

    expect(markup.match(new RegExp(proxyLoginsHintPattern, 'gu'))).toHaveLength(1);

    expect(markup).not.toContain('On, but nobody can sign in until you add a login.');

    expect(markup).not.toContain('On, but nobody can use the proxy until you add a login.');

    return;
  });

  it('explains that logins wait for a vpn connection when nothing is set up', async () => {
    vi.stubGlobal('window', { location: { hostname: '' } });

    const markup: Tests_Web_AccessView_Markup = await renderAccessView({});

    expect(markup.split('Logins can be added once there&#x27;s a VPN connection.')).toHaveLength(3);

    expect(markup).toContain('Not accepting connections.');

    expect(markup).toContain('Add VPN connection');

    expect(markup).toContain('No tokens yet.');

    expect(markup).toContain('http://localhost:9091/transmission/rpc');

    expect(markup).toContain('title="socks5://localhost:22605"');

    expect(markup).not.toContain('<span>Add login</span>');

    return;
  });

  it('lists logins, tokens, and the connection each proxy login uses', async () => {
    vi.stubGlobal('window', { location: { hostname: 'nas.local' } });

    const markup: Tests_Web_AccessView_Markup = await renderAccessView({
      connections: [
        connection('vpn-office', 'Office', true),
        connection('vpn-travel', 'Travel', false),
      ],
      rpcEnabled: true,
      rpcLogins: [
        {
          createdAt: '2026-01-01T00:00:00Z',
          id: 'rpc-1',
          lastUsedAt: null,
          username: 'phone',
        },
        {
          createdAt: '2026-01-01T00:00:00Z',
          id: 'rpc-2',
          lastUsedAt: new Date().toISOString(),
          username: 'laptop',
        },
      ],
      tokens: [
        {
          createdAt: '2026-01-01T00:00:00Z',
          expiresAt: null,
          id: 'tok-1',
          lastUsedAt: null,
          name: 'Backup script',
          scopes: ['torrents:read'],
        },
        {
          createdAt: '2026-01-01T00:00:00Z',
          expiresAt: '2026-02-01T00:00:00Z',
          id: 'tok-2',
          lastUsedAt: new Date().toISOString(),
          name: 'Old script',
          scopes: [
            'vpn:read',
            'vpn:write',
          ],
        },
        {
          createdAt: '2026-01-01T00:00:00Z',
          expiresAt: '2999-01-01T00:00:00Z',
          id: 'tok-3',
          lastUsedAt: null,
          name: 'Future script',
          scopes: ['settings:read'],
        },
      ],
      webProxy: {
        enabled: true,
        error: 'Port 8088 is already in use.',
        logins: [
          {
            connectionId: 'vpn-travel',
            effectiveConnectionId: 'vpn-travel',
            id: 'web-1',
            passwordSet: true,
            username: 'tablet',
          },
          {
            connectionId: null,
            effectiveConnectionId: 'vpn-travel',
            id: 'web-2',
            passwordSet: true,
            username: 'tv',
          },
          {
            connectionId: 'vpn-gone',
            effectiveConnectionId: 'vpn-gone',
            id: 'web-3',
            passwordSet: true,
            username: 'console',
          },
        ],
        port: 8_088,
        state: 'listening',
      },
    });

    const readable: Tests_Web_AccessView_Markup = markup.replaceAll(String.fromCodePoint(160), ' ');

    expect(markup).toContain('Remote apps sign in with RPC logins.');

    expect(markup).toContain('Port 8088 is already in use.');

    expect(markup).toContain('Never used');

    expect(markup).toContain('Last used just now');

    expect(readable).toContain('never used · no expiry');

    expect(readable).toContain('used just now · expired');

    expect(readable).toContain('never used · expires');

    expect(markup).toContain('<span class="tag">vpn:write</span>');

    expect(markup).toContain('VPN · Travel');

    expect(markup).toContain('VPN · Default (Travel)');

    expect(markup).toContain('VPN · Default (Office)');

    expect(markup).toContain('http://nas.local:8088');

    expect(markup.split('<span>Add login</span>')).toHaveLength(3);

    return;
  });

  it('names each web proxy state', async () => {
    vi.stubGlobal('window', { location: { hostname: 'nas.local' } });

    const labels: Tests_Web_AccessView_Markup = [
      await renderAccessView({
        connections: [connection('vpn-office', 'Office', false)],
        rpcEnabled: true,
        webProxy: {
          enabled: true,
          logins: [],
          port: 8_088,
          state: 'waiting-for-vpn',
        },
      }),
      await renderAccessView({
        webProxy: {
          enabled: true,
          logins: [{
            connectionId: null,
            effectiveConnectionId: 'vpn-gone',
            id: 'web-1',
            passwordSet: true,
            username: 'tablet',
          }],
          port: 8_088,
          state: 'error',
        },
      }),
      await renderAccessView({
        connections: [connection('vpn-office', 'Office', false)],
        webProxy: {
          enabled: true,
          logins: [{
            connectionId: 'vpn-office',
            effectiveConnectionId: 'vpn-office',
            id: 'web-1',
            passwordSet: true,
            username: 'tablet',
          }],
          port: 8_088,
          state: 'listening',
        },
      }),
    ].join('\n');

    expect(labels).toContain('Waiting for the VPN');

    expect(labels).toContain('The proxy starts after the VPN is connected.');

    expect(labels).toContain('Add a login before remote apps can sign in.');

    expect(labels).toContain('>Error<');

    expect(labels).toContain('VPN · Default (connection)');

    expect(labels).toContain('Connections leave through the login&#x27;s VPN.');

    return;
  });

  return;
});
