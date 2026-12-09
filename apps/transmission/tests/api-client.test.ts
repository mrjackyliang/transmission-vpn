/// <reference lib="dom" />

import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  addPasskey,
  ApiError,
  changePassword,
  changeUsername,
  confirmBackupOperation,
  confirmBackupOperationWithPasskey,
  connectionBeingRemovedMessage,
  connectLiveEvents,
  createRPCLogin,
  createToken,
  createWebProxyLogin,
  deleteRPCLogin,
  deleteWebProxyLogin,
  disableTotp,
  disconnectVPNConnection,
  dismissRemovedSecrets,
  dispositionFileName,
  downloadBackupExport,
  downloadFinishedFiles,
  downloadTorrentFiles,
  enableTotp,
  getAccountSecurity,
  getBackupImport,
  getBackupSourceDirectory,
  getCurrentAdministrator,
  getCurrentBackupImport,
  getNotificationEvents,
  getNotifications,
  getProfiles,
  getProviders,
  getRPCLogins,
  getSettings,
  getSetupStatus,
  getTokens,
  getTorrentDetail,
  getTorrentOrganization,
  getTorrentProfiles,
  getTorrents,
  getTransmissionFreeSpace,
  getVPNConnection,
  getWebProxy,
  issueFor,
  isVPNConnectionRequiredError,
  logout,
  messageForAPIError,
  previewAnotherTransmissionImport,
  previewTorrentLinks,
  reconnectVPNConnection,
  refreshVPNCatalog,
  regenerateRecoveryCodes,
  removeNotification,
  removePasskey,
  restartTransmission,
  revokeToken,
  signInWithPasskey,
  startTotpSetup,
  submitSecondFactor,
  summaryFor,
  testNotification,
  updateRPCLogin,
  updateToken,
  updateWebProxy,
  updateWebProxyLogin,
} from '../src/web/api.ts';

import type {
  Tests_Web_ApiClient_Administrator,
  Tests_Web_ApiClient_Bodies,
  Tests_Web_ApiClient_Call,
  Tests_Web_ApiClient_Caught,
  Tests_Web_ApiClient_Close,
  Tests_Web_ApiClient_ContractCases,
  Tests_Web_ApiClient_EventSource,
  Tests_Web_ApiClient_FetchMock,
  Tests_Web_ApiClient_Headers,
  Tests_Web_ApiClient_Init,
  Tests_Web_ApiClient_Kept,
  Tests_Web_ApiClient_LastInit_LastCall,
  Tests_Web_ApiClient_LastInit_Mock,
  Tests_Web_ApiClient_LastInit_Returns,
  Tests_Web_ApiClient_LastListener_LastCall,
  Tests_Web_ApiClient_LastListener_Mock,
  Tests_Web_ApiClient_LastListener_Returns,
  Tests_Web_ApiClient_Link,
  Tests_Web_ApiClient_Listener,
  Tests_Web_ApiClient_OnSnapshot,
  Tests_Web_ApiClient_Outcome,
  Tests_Web_ApiClient_Prepared,
  Tests_Web_ApiClient_RespondWith_Body,
  Tests_Web_ApiClient_RespondWith_Headers,
  Tests_Web_ApiClient_RespondWith_Returns,
  Tests_Web_ApiClient_RespondWith_Status,
  Tests_Web_ApiClient_Sections,
  Tests_Web_ApiClient_Skipped,
  Tests_Web_ApiClient_Source,
  Tests_Web_ApiClient_StubDownloads_Link,
  Tests_Web_ApiClient_StubDownloads_Returns,
  Tests_Web_ApiClient_Wordings,
} from '../src/types/tests/web/api-client.test.d.ts';

/**
 * API Client - Respond With.
 *
 * Replaces fetch with a stub that answers every request with the same
 * reply body, status, and headers.
 *
 * @param {Tests_Web_ApiClient_RespondWith_Body}    body    - Body.
 * @param {Tests_Web_ApiClient_RespondWith_Status}  status  - Status.
 * @param {Tests_Web_ApiClient_RespondWith_Headers} headers - Headers.
 *
 * @returns {Tests_Web_ApiClient_RespondWith_Returns}
 *
 * @since 2.4.3
 */
function respondWith(body: Tests_Web_ApiClient_RespondWith_Body, status: Tests_Web_ApiClient_RespondWith_Status, headers: Tests_Web_ApiClient_RespondWith_Headers): Tests_Web_ApiClient_RespondWith_Returns {
  const fetchMock: Tests_Web_ApiClient_RespondWith_Returns = vi.fn(async () => new Response(body, {
    headers,
    status,
  }));

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

/**
 * API Client - Stub Downloads.
 *
 * Stands in for the page's download link and object URLs, and returns the
 * link so a test can read the file name it was given.
 *
 * @param {Tests_Web_ApiClient_StubDownloads_Link} link - Link.
 *
 * @returns {Tests_Web_ApiClient_StubDownloads_Returns}
 *
 * @since 2.4.3
 */
function stubDownloads(link: Tests_Web_ApiClient_StubDownloads_Link): Tests_Web_ApiClient_StubDownloads_Returns {
  vi.stubGlobal('document', {
    cookie: 'theme=dark; tvpn_csrf=csrf%20token',
    createElement: () => link,
  });

  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:download-1');

  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

  return;
}

/**
 * API Client - Last Init.
 *
 * Returns the request options of the latest fetch call, failing the test
 * when fetch was never called.
 *
 * @param {Tests_Web_ApiClient_LastInit_Mock} mock - Mock.
 *
 * @returns {Tests_Web_ApiClient_LastInit_Returns}
 *
 * @since 2.4.3
 */
function lastInit(mock: Tests_Web_ApiClient_LastInit_Mock): Tests_Web_ApiClient_LastInit_Returns {
  const lastCall: Tests_Web_ApiClient_LastInit_LastCall = mock.mock.lastCall;

  if (lastCall === undefined) {
    throw new Error('Fetch was never called.');
  }

  return lastCall[1] as Tests_Web_ApiClient_LastInit_Returns;
}

/**
 * API Client - Last Listener.
 *
 * Returns the listener the live stream registered most recently, failing
 * the test when none was registered.
 *
 * @param {Tests_Web_ApiClient_LastListener_Mock} mock - Mock.
 *
 * @returns {Tests_Web_ApiClient_LastListener_Returns}
 *
 * @since 2.4.3
 */
function lastListener(mock: Tests_Web_ApiClient_LastListener_Mock): Tests_Web_ApiClient_LastListener_Returns {
  const lastCall: Tests_Web_ApiClient_LastListener_LastCall = mock.mock.lastCall;

  if (lastCall === undefined) {
    throw new Error('No listener was registered.');
  }

  return lastCall[1] as Tests_Web_ApiClient_LastListener_Returns;
}

afterEach(() => {
  vi.unstubAllGlobals();

  vi.restoreAllMocks();

  return;
});

describe('API error wording', () => {
  it('explains each error code in plain words', () => {
    const outcome: Tests_Web_ApiClient_Outcome = messageForAPIError('capacity_reached', 409, 'Limit reached.', { limit: 4 });

    expect(outcome).toBe('This container allows up to 4 VPN connections. Remove one before adding another.');

    expect(messageForAPIError('capacity_reached', 409, 'Limit reached.', { limit: 'many' })).toBe('This container has reached its VPN connection limit. Remove one before adding another.');

    expect(messageForAPIError('anything', 503, 'Transmission is still starting. Try again soon.')).toBe('Transmission is still starting. Try again soon.');

    expect(messageForAPIError('vpn_test_failed', 422, 'The handshake timed out.')).toBe('The handshake timed out.');

    expect(messageForAPIError('unknown_code', 500, 'Something broke.')).toBe('Something broke.');

    const wordings: Tests_Web_ApiClient_Wordings = {
      change_running: 'Wait for the current VPN connection change to finish, then try again.',
      connection_being_removed: 'The selected connection is being removed. Pick another connection.',
      connection_in_use: 'Choose where to move this connection\'s torrents, profiles, and proxy logins before removing it.',
      daemon_unavailable: 'Transmission isn\'t ready for the selected VPN connection. Wait a moment and try again.',
      default_connection: 'Choose a different default VPN connection before removing this one.',
      move_failed: 'One or more torrents couldn\'t be moved. The VPN connection was kept.',
      name_taken: 'Enter a different connection name. That name is already in use.',
      revision_conflict: 'This page is out of date. Reload it, then try again.',
      torrent_not_found: 'One or more selected torrents are no longer available. Refresh the list and try again.',
      vpn_connection_required: 'Add a VPN connection before adding torrents.',
      web_proxy_connection_invalid: 'Choose an existing VPN connection, or set up a default connection first.',
    };

    for (const code of Object.keys(wordings)) {
      expect(messageForAPIError(code, 409, 'Server wording.')).toBe(wordings[code]);
    }

    return;
  });

  it('keeps the server wording only for known torrent move explanations', () => {
    const kept: Tests_Web_ApiClient_Kept = [
      'Downloads\'s torrents must move to its download folder.',
      'Office\'s torrents must move to the new default VPN connection.',
      'The profile\'s torrents must move to Office before it can be deleted.',
      'The profile\'s torrents must move to its selected VPN connection and download folder.',
    ];

    for (const message of kept) {
      expect(messageForAPIError('torrents_must_move', 409, message)).toBe(message);
    }

    expect(messageForAPIError('torrents_must_move', 409, 'Move them.')).toBe('Confirm moving this profile\'s torrents to its selected VPN connection.');

    return;
  });

  it('turns error envelopes into api errors with field messages', async () => {
    vi.stubGlobal('document', { cookie: '' });

    respondWith(JSON.stringify({
      error: {
        code: 'connection_being_removed',
        details: { connectionId: 'vpn-1' },
        issues: [{
          field: 'connectionId',
          message: 'Pick another connection.',
          path: ['connectionId'],
        }],
        message: 'Removing.',
      },
    }), 409, {});

    const caught: Tests_Web_ApiClient_Caught = await logout().catch((error) => error);

    expect(caught).toBeInstanceOf(ApiError);

    expect(caught).toMatchObject({
      code: 'connection_being_removed',
      details: { connectionId: 'vpn-1' },
      message: 'The selected connection is being removed. Pick another connection.',
      status: 409,
    });

    expect(connectionBeingRemovedMessage(caught, 'Office')).toBe('Office is being removed. Pick another connection.');

    expect(connectionBeingRemovedMessage(new Error('Other'), 'Office')).toBeNull();

    expect(isVPNConnectionRequiredError(caught)).toBe(false);

    expect(isVPNConnectionRequiredError(new ApiError('Add one.', 'vpn_connection_required', 409, []))).toBe(true);

    expect(issueFor(caught, 'connectionId')).toBe('Pick another connection.');

    expect(issueFor(caught, 'name')).toBe('');

    expect(issueFor('broken', 'name')).toBe('');

    expect(summaryFor(caught, ['connectionId'], 'Try again.')).toBe('');

    expect(summaryFor(caught, [], 'Try again.')).toBe('The selected connection is being removed. Pick another connection.');

    expect(summaryFor(null, [], 'Try again.')).toBe('');

    expect(summaryFor(new DOMException('Closed', 'NotAllowedError'), [], 'Try again.')).toBe('The passkey prompt was closed before it finished.');

    expect(summaryFor(new DOMException('Exists', 'InvalidStateError'), [], 'Try again.')).toBe('This device already has a passkey for this account.');

    expect(summaryFor('broken', [], 'Try again.')).toBe('Try again.');

    respondWith('upstream exploded', 502, {});

    await expect(logout()).rejects.toMatchObject({
      code: 'request_failed',
      message: 'Request failed with status 502.',
    });

    return;
  });

  return;
});

describe('API request contract', () => {
  it('sends each request to its address with the csrf token on changes', async () => {
    vi.stubGlobal('document', { cookie: 'tvpn_csrf=csrf%20token' });

    const fetchMock: Tests_Web_ApiClient_FetchMock = respondWith('{}', 200, {});
    const cases: Tests_Web_ApiClient_ContractCases = [
      {
        call: getSetupStatus,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/setup/status',
      },
      {
        call: getSettings,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/settings',
      },
      {
        call: getTorrentOrganization,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/torrent-organization',
      },
      {
        call: getTorrentProfiles,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/torrent-profiles',
      },
      {
        call: getProviders,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/vpn/providers',
      },
      {
        call: getTorrents,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/torrents',
      },
      {
        call: getRPCLogins,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/rpc/logins',
      },
      {
        call: getTokens,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/auth/tokens',
      },
      {
        call: getNotifications,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/notifications',
      },
      {
        call: getNotificationEvents,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/notifications/events',
      },
      {
        call: getAccountSecurity,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/auth/security',
      },
      {
        call: getCurrentBackupImport,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/backup/imports/current',
      },
      {
        call: async () => getBackupImport('imp 1'),
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/backup/imports/imp%201',
      },
      {
        call: async () => getBackupSourceDirectory('/data/old library'),
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/backup/imports/source-directories?path=%2Fdata%2Fold%20library',
      },
      {
        call: async () => updateWebProxy(true),
        method: 'PUT',
        outcome: 'invalid',
        path: '/api/v1/web-proxy',
      },
      {
        call: async () => testNotification('ntf-1'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/notifications/ntf-1/test',
      },
      {
        call: async () => startTotpSetup('fixture-password'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/totp/setup',
      },
      {
        call: async () => getVPNConnection('vpc-0123456789abcdef'),
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/vpn/connections/vpc-0123456789abcdef',
      },
      {
        call: async () => getProfiles('mullvad'),
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/vpn/profiles?provider=mullvad',
      },
      {
        call: async () => reconnectVPNConnection('vpc-0123456789abcdef'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/vpn/connections/vpc-0123456789abcdef/reconnect',
      },
      {
        call: async () => disconnectVPNConnection('vpc-0123456789abcdef'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/vpn/connections/vpc-0123456789abcdef/disconnect',
      },
      {
        call: async () => refreshVPNCatalog('mullvad', 'wireguard'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/vpn/providers/mullvad/tunnels/wireguard/catalog/refresh',
      },
      {
        call: async () => getTransmissionFreeSpace('/data/downloads'),
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/transmission/free-space?path=%2Fdata%2Fdownloads',
      },
      {
        call: async () => getTorrentDetail(5),
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/torrents/5',
      },
      {
        call: getWebProxy,
        method: 'GET',
        outcome: 'invalid',
        path: '/api/v1/web-proxy',
      },
      {
        call: async () => createRPCLogin({ username: 'phone' }),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/rpc/logins',
      },
      {
        call: async () => updateRPCLogin('rpc-1', { regeneratePassword: true }),
        method: 'PUT',
        outcome: 'invalid',
        path: '/api/v1/rpc/logins/rpc-1',
      },
      {
        call: async () => createWebProxyLogin({
          connectionId: null,
          username: 'tablet',
        }),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/web-proxy/logins',
      },
      {
        call: async () => updateWebProxyLogin('web-1', { username: 'tablet' }),
        method: 'PUT',
        outcome: 'invalid',
        path: '/api/v1/web-proxy/logins/web-1',
      },
      {
        call: async () => deleteRPCLogin('rpc-1'),
        method: 'DELETE',
        outcome: 'resolves',
        path: '/api/v1/rpc/logins/rpc-1',
      },
      {
        call: async () => deleteWebProxyLogin('web-1'),
        method: 'DELETE',
        outcome: 'resolves',
        path: '/api/v1/web-proxy/logins/web-1',
      },
      {
        call: async () => revokeToken('tok-1'),
        method: 'DELETE',
        outcome: 'resolves',
        path: '/api/v1/auth/tokens/tok-1',
      },
      {
        call: async () => submitSecondFactor('challenge-1', ' 123456 '),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/login/second-factor',
      },
      {
        call: async () => changeUsername(' admin ', 'fixture-password'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/username',
      },
      {
        call: async () => enableTotp(' 123456 '),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/totp/enable',
      },
      {
        call: async () => regenerateRecoveryCodes('fixture-password'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/recovery-codes',
      },
      {
        call: async () => addPasskey(' Laptop ', 'fixture-password'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/passkeys/register/options',
      },
      {
        call: signInWithPasskey,
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/auth/passkeys/login/options',
      },
      {
        call: restartTransmission,
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/transmission/restart',
      },
      {
        call: async () => previewTorrentLinks([`magnet:?xt=urn:btih:${'a'.repeat(40)}`]),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/torrents/preview',
      },
      {
        call: async () => confirmBackupOperationWithPasskey('export'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/backup/confirmation/passkey/options',
      },
      {
        call: async () => previewAnotherTransmissionImport('/data/old-transmission'),
        method: 'POST',
        outcome: 'invalid',
        path: '/api/v1/backup/imports/preview',
      },
      {
        call: async () => changePassword('old-password', 'new-password'),
        method: 'POST',
        outcome: 'resolves',
        path: '/api/v1/auth/password',
      },
      {
        call: async () => disableTotp('fixture-password'),
        method: 'POST',
        outcome: 'resolves',
        path: '/api/v1/auth/totp/disable',
      },
      {
        call: async () => removePasskey('pk 1', 'fixture-password'),
        method: 'DELETE',
        outcome: 'resolves',
        path: '/api/v1/auth/passkeys/pk%201',
      },
      {
        call: logout,
        method: 'POST',
        outcome: 'resolves',
        path: '/api/v1/auth/logout',
      },
      {
        call: dismissRemovedSecrets,
        method: 'DELETE',
        outcome: 'resolves',
        path: '/api/v1/auth/removed-secrets',
      },
      {
        call: async () => removeNotification('ntf-1'),
        method: 'DELETE',
        outcome: 'resolves',
        path: '/api/v1/notifications/ntf-1',
      },
    ];

    for (const contractCase of cases) {
      fetchMock.mockClear();

      const call: Tests_Web_ApiClient_Call = contractCase.call();

      if (contractCase['outcome'] === 'invalid') {
        await expect(call).rejects.toMatchObject({
          code: 'invalid_response',
          message: 'The server\'s reply couldn\'t be read. Reload the page to see the latest state.',
        });
      } else {
        await expect(call).resolves.toBeUndefined();
      }

      expect(fetchMock).toHaveBeenCalledWith(contractCase['path'], expect.objectContaining({ credentials: 'same-origin' }));

      const init: Tests_Web_ApiClient_Init = lastInit(fetchMock);
      const headers: Tests_Web_ApiClient_Headers = new Headers(init['headers']);

      expect(init['method'] ?? 'GET').toBe(contractCase['method']);

      expect(headers.get('X-CSRF-Token')).toBe((contractCase['method'] === 'GET') ? null : 'csrf token');
    }

    fetchMock.mockClear();

    await expect(getVPNConnection('../etc')).rejects.toThrow('The identifier contains unsupported characters.');

    await expect(revokeToken('tok 1')).rejects.toThrow('The credential identifier is invalid.');

    expect(fetchMock).not.toHaveBeenCalled();

    return;
  });

  it('sends token changes with a trimmed name and an expiry only when set', async () => {
    vi.stubGlobal('document', { cookie: '' });

    const fetchMock: Tests_Web_ApiClient_FetchMock = respondWith('{}', 200, {});
    const bodies: Tests_Web_ApiClient_Bodies = [];

    for (const call of [
      async () => createToken({
        name: '  Backup script  ',
        scopes: ['torrents:read'],
      }),
      async () => createToken({
        expiresAt: '2027-01-01T00:00:00.000Z',
        name: 'Backup script',
        scopes: ['torrents:read'],
      }),
      async () => updateToken('tok-1', {
        expiresAt: null,
        name: ' Renamed ',
        scopes: ['vpn:read'],
      }),
      async () => updateToken('tok-1', {
        name: 'Renamed',
        scopes: ['vpn:read'],
      }),
    ]) {
      await expect(call()).rejects.toMatchObject({ code: 'invalid_response' });

      bodies.push(JSON.parse(String(Reflect.get(lastInit(fetchMock), 'body'))));
    }

    expect(bodies).toStrictEqual([
      {
        name: 'Backup script',
        scopes: ['torrents:read'],
      },
      {
        expiresAt: '2027-01-01T00:00:00.000Z',
        name: 'Backup script',
        scopes: ['torrents:read'],
      },
      {
        expiresAt: null,
        name: 'Renamed',
        scopes: ['vpn:read'],
      },
      {
        name: 'Renamed',
        scopes: ['vpn:read'],
      },
    ]);

    expect(fetchMock).toHaveBeenLastCalledWith('/api/v1/auth/tokens/tok-1', expect.objectContaining({ method: 'PUT' }));

    return;
  });

  it('confirms a backup with a password and sends a code only when typed', async () => {
    vi.stubGlobal('document', { cookie: '' });

    const fetchMock: Tests_Web_ApiClient_FetchMock = respondWith(JSON.stringify({
      expiresAt: '2026-06-01T12:05:00.000Z',
      grant: 'grant-1',
    }), 200, {});
    const grant: Tests_Web_ApiClient_Outcome = await confirmBackupOperation('export', 'fixture-password', '  ');

    expect(grant).toBe('grant-1');

    expect(JSON.parse(String(Reflect.get(lastInit(fetchMock), 'body')))).toStrictEqual({
      password: 'fixture-password',
      purpose: 'export',
    });

    await confirmBackupOperation('import', 'fixture-password', ' 123456 ');

    expect(JSON.parse(String(Reflect.get(lastInit(fetchMock), 'body')))).toStrictEqual({
      code: '123456',
      password: 'fixture-password',
      purpose: 'import',
    });

    expect(fetchMock).toHaveBeenLastCalledWith('/api/v1/backup/confirmation', expect.objectContaining({
      cache: 'no-store',
      method: 'POST',
    }));

    return;
  });

  it('reads the signed in administrator or nobody', async () => {
    respondWith('{}', 401, {});

    expect(await getCurrentAdministrator()).toBeNull();

    respondWith(JSON.stringify({
      authenticationType: 'session',
      id: 'adm-1',
      username: 'admin',
    }), 200, {});

    const administrator: Tests_Web_ApiClient_Administrator = await getCurrentAdministrator();

    expect(administrator).toStrictEqual({
      authenticationType: 'session',
      id: 'adm-1',
      username: 'admin',
    });

    respondWith('{}', 500, {});

    await expect(getCurrentAdministrator()).rejects.toThrow('Request failed with status 500.');

    return;
  });

  return;
});

describe('API downloads', () => {
  it('reads the file name a download should be saved under', () => {
    const outcome: Tests_Web_ApiClient_Outcome = dispositionFileName('attachment; filename*=utf-8\'\'na%C3%AFve%20show.zip', 'fallback.zip');

    expect(outcome).toBe('naïve show.zip');

    expect(dispositionFileName('attachment; filename*=utf-8\'\'%E0%A4%A; filename="plain \\"name\\".zip"', 'fallback.zip')).toBe('plain "name".zip');

    expect(dispositionFileName('attachment; filename= bare-name.torrent ', 'fallback.zip')).toBe('bare-name.torrent');

    expect(dispositionFileName('inline', 'fallback.zip')).toBe('fallback.zip');

    return;
  });

  it('saves torrent files and counts the ones the server skipped', async () => {
    const link: Tests_Web_ApiClient_Link = {
      click: vi.fn(),
      download: '',
      href: '',
    };

    stubDownloads(link);

    const fetchMock: Tests_Web_ApiClient_FetchMock = respondWith('torrent bytes', 200, {
      'Content-Disposition': 'attachment; filename="two-torrents.zip"',
      'X-Torrent-Files-Skipped': '2',
    });
    const skipped: Tests_Web_ApiClient_Skipped = await downloadTorrentFiles([
      'a'.repeat(40),
      'b'.repeat(40),
    ]);

    expect(skipped).toBe(2);

    expect(link).toMatchObject({
      download: 'two-torrents.zip',
      href: 'blob:download-1',
    });

    expect(link['click']).toHaveBeenCalledOnce();

    expect(new Headers(lastInit(fetchMock)['headers']).get('X-CSRF-Token')).toBe('csrf token');

    respondWith('torrent bytes', 200, {});

    expect(await downloadTorrentFiles(['c'.repeat(40)])).toBe(0);

    expect(link['download']).toBe(`${'c'.repeat(40)}.torrent`);

    await downloadTorrentFiles([
      'c'.repeat(40),
      'd'.repeat(40),
    ]);

    expect(link['download']).toBe('transmission-vpn-torrents.zip');

    respondWith('{}', 404, {});

    await expect(downloadTorrentFiles(['c'.repeat(40)])).rejects.toThrow('Request failed with status 404.');

    return;
  });

  it('saves backup exports and finished files', async () => {
    const link: Tests_Web_ApiClient_Link = {
      click: vi.fn(),
      download: '',
      href: '',
    };

    stubDownloads(link);

    respondWith('{"format":"transmission-vpn-export"}', 200, { 'Content-Disposition': 'attachment; filename="tvpn-backup.json"' });

    const sections: Tests_Web_ApiClient_Sections = {
      labels: true,
      notifications: false,
      remoteAccess: false,
      settingsAndProfiles: true,
      torrents: false,
      vpnConnections: true,
    };

    await downloadBackupExport(sections, 'grant-1');

    expect(link['download']).toBe('tvpn-backup.json');

    respondWith('{"format":"transmission-vpn-export"}', 200, {});

    await downloadBackupExport(sections, 'grant-1');

    expect(link['download']).toBe(`transmission-vpn-export-${new Date().toISOString().slice(0, 10)}.json`);

    respondWith('{}', 403, {});

    await expect(downloadBackupExport(sections, 'grant-1')).rejects.toThrow('Request failed with status 403.');

    respondWith(JSON.stringify({
      fileName: 'Show.zip',
      path: '/api/v1/torrents/contents/abc',
      size: 1024,
      unavailable: 0,
      unfinished: 1,
    }), 200, {});

    const prepared: Tests_Web_ApiClient_Prepared = await downloadFinishedFiles(['a'.repeat(40)]);

    expect(prepared).toMatchObject({
      fileName: 'Show.zip',
      unfinished: 1,
    });

    expect(link).toMatchObject({
      download: 'Show.zip',
      href: '/api/v1/torrents/contents/abc',
    });

    return;
  });

  return;
});

describe('API live events', () => {
  it('passes on readable snapshots and closes the stream', () => {
    const source: Tests_Web_ApiClient_Source = {
      addEventListener: vi.fn(),
      close: vi.fn(),
    };
    const eventSource: Tests_Web_ApiClient_EventSource = vi.fn(function createEventSource() {
      return source;
    });
    const onSnapshot: Tests_Web_ApiClient_OnSnapshot = vi.fn();

    vi.stubGlobal('EventSource', eventSource);

    const close: Tests_Web_ApiClient_Close = connectLiveEvents(onSnapshot);

    expect(eventSource).toHaveBeenCalledWith('/api/v1/events');

    const listener: Tests_Web_ApiClient_Listener = lastListener(source['addEventListener']);

    expect(source['addEventListener']).toHaveBeenCalledWith('snapshot', expect.any(Function));

    listener({ data: '{"unexpected":true}' });

    expect(onSnapshot).not.toHaveBeenCalled();

    close();

    expect(source['close']).toHaveBeenCalledOnce();

    return;
  });

  return;
});
