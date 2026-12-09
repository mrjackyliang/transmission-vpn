import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  createPasskey,
  getPasskey,
  passkeysSupported,
} from '../src/web/passkeys.ts';

import type {
  Tests_Web_Passkeys_Create,
  Tests_Web_Passkeys_CreateCredential,
  Tests_Web_Passkeys_CreatePublicKey,
  Tests_Web_Passkeys_Get,
  Tests_Web_Passkeys_GetCredential,
  Tests_Web_Passkeys_GetPublicKey,
  Tests_Web_Passkeys_StubBrowser_Hostname,
  Tests_Web_Passkeys_StubBrowser_PublicKeyCredential,
  Tests_Web_Passkeys_StubBrowser_Returns,
  Tests_Web_Passkeys_StubBrowser_Secure,
  Tests_Web_Passkeys_Supported,
} from '../src/types/tests/web/passkeys.test.d.ts';

/**
 * Passkeys - Stub Browser.
 *
 * Replaces the window with one served from the given host, in a secure
 * context or not, with the given passkey support.
 *
 * @param {Tests_Web_Passkeys_StubBrowser_Hostname}            hostname            - Hostname.
 * @param {Tests_Web_Passkeys_StubBrowser_Secure}              secure              - Secure.
 * @param {Tests_Web_Passkeys_StubBrowser_PublicKeyCredential} publicKeyCredential - Public key credential.
 *
 * @returns {Tests_Web_Passkeys_StubBrowser_Returns}
 *
 * @since 2.4.3
 */
function stubBrowser(hostname: Tests_Web_Passkeys_StubBrowser_Hostname, secure: Tests_Web_Passkeys_StubBrowser_Secure, publicKeyCredential: Tests_Web_Passkeys_StubBrowser_PublicKeyCredential): Tests_Web_Passkeys_StubBrowser_Returns {
  vi.stubGlobal('window', {
    isSecureContext: secure,
    location: {
      hostname,
    },
    PublicKeyCredential: publicKeyCredential,
  });

  return;
}

afterEach(() => {
  vi.unstubAllGlobals();

  return;
});

describe('passkey support', () => {
  it('needs a secure named host with passkey support', () => {
    stubBrowser('transmission.example.com', true, () => undefined);

    const supported: Tests_Web_Passkeys_Supported = passkeysSupported();

    expect(supported).toBe(true);

    for (const hostname of [
      '192.168.1.20',
      '[::1]',
      'fe80::1',
    ]) {
      stubBrowser(hostname, true, () => undefined);

      expect(passkeysSupported()).toBe(false);
    }

    stubBrowser('transmission.example.com', false, () => undefined);

    expect(passkeysSupported()).toBe(false);

    stubBrowser('transmission.example.com', true, undefined);

    expect(passkeysSupported()).toBe(false);

    return;
  });

  return;
});

describe('passkey creation', () => {
  it('builds the request and serializes the new passkey', async () => {
    const credential: Tests_Web_Passkeys_CreateCredential = {
      authenticatorAttachment: 'platform',
      getClientExtensionResults: () => ({}),
      id: 'credential-1',
      rawId: new Uint8Array([
        251,
        255,
      ]).buffer,
      response: {
        attestationObject: new Uint8Array([
          1,
          2,
          3,
        ]).buffer,
        clientDataJSON: new Uint8Array([4]).buffer,
        getTransports: () => ['internal'],
      },
      type: 'public-key',
    };
    const create: Tests_Web_Passkeys_Create = vi.fn().mockResolvedValueOnce(credential).mockResolvedValueOnce({
      ...credential,
      response: {
        attestationObject: new Uint8Array([1]).buffer,
        clientDataJSON: new Uint8Array([2]).buffer,
      },
    }).mockResolvedValueOnce({
      toJSON: () => ({ id: 'from-browser' }),
    }).mockResolvedValueOnce(null);

    stubBrowser('transmission.example.com', true, () => undefined);

    vi.stubGlobal('navigator', {
      credentials: {
        create,
      },
    });

    expect(await createPasskey({
      challenge: 'AQID',
      excludeCredentials: [{ id: 'BAU' }],
      rp: { name: 'Transmission' },
      user: {
        displayName: 'admin',
        id: 'Bg',
        name: 'admin',
      },
    })).toStrictEqual({
      authenticatorAttachment: 'platform',
      clientExtensionResults: {},
      id: 'credential-1',
      rawId: '-_8',
      response: {
        attestationObject: 'AQID',
        clientDataJSON: 'BA',
        transports: ['internal'],
      },
      type: 'public-key',
    });

    const publicKey: Tests_Web_Passkeys_CreatePublicKey = create.mock.calls[0]![0]['publicKey'];

    expect([...new Uint8Array(publicKey['challenge'])]).toStrictEqual([
      1,
      2,
      3,
    ]);

    expect(publicKey['excludeCredentials'].map((descriptor) => [
      [...new Uint8Array(descriptor['id'])],
      descriptor['type'],
    ])).toStrictEqual([[
      [
        4,
        5,
      ],
      'public-key',
    ]]);

    expect([...new Uint8Array(publicKey['user']['id'])]).toStrictEqual([6]);

    expect(await createPasskey({
      challenge: 'AQID',
      user: { id: 'Bg' },
    })).toMatchObject({
      response: {
        transports: [],
      },
    });

    expect(create.mock.calls[1]![0]['publicKey']['excludeCredentials']).toStrictEqual([]);

    stubBrowser('transmission.example.com', true, Object.assign(() => undefined, {
      parseCreationOptionsFromJSON: () => ({ parsed: true }),
    }));

    expect(await createPasskey({
      challenge: 'AQID',
      user: { id: 'Bg' },
    })).toStrictEqual({ id: 'from-browser' });

    expect(create.mock.calls[2]![0]).toStrictEqual({ publicKey: { parsed: true } });

    await expect(createPasskey({
      challenge: 'AQID',
      user: { id: 'Bg' },
    })).rejects.toThrow('No passkey was created.');

    return;
  });

  return;
});

describe('passkey sign-in', () => {
  it('builds the request and serializes the chosen passkey', async () => {
    const credential: Tests_Web_Passkeys_GetCredential = {
      authenticatorAttachment: null,
      getClientExtensionResults: () => ({}),
      id: 'credential-2',
      rawId: new Uint8Array([7]).buffer,
      response: {
        authenticatorData: new Uint8Array([8]).buffer,
        clientDataJSON: new Uint8Array([9]).buffer,
        signature: new Uint8Array([10]).buffer,
        userHandle: new Uint8Array([11]).buffer,
      },
      type: 'public-key',
    };
    const get: Tests_Web_Passkeys_Get = vi.fn().mockResolvedValueOnce(credential).mockResolvedValueOnce({
      ...credential,
      response: {
        ...credential['response'],
        userHandle: null,
      },
    }).mockResolvedValueOnce({
      toJSON: () => ({ id: 'from-browser' }),
    }).mockResolvedValueOnce(null);

    stubBrowser('transmission.example.com', true, () => undefined);

    vi.stubGlobal('navigator', {
      credentials: {
        get,
      },
    });

    expect(await getPasskey({
      allowCredentials: [{ id: 'BAU' }],
      challenge: 'AQID',
    })).toStrictEqual({
      authenticatorAttachment: null,
      clientExtensionResults: {},
      id: 'credential-2',
      rawId: 'Bw',
      response: {
        authenticatorData: 'CA',
        clientDataJSON: 'CQ',
        signature: 'Cg',
        userHandle: 'Cw',
      },
      type: 'public-key',
    });

    const publicKey: Tests_Web_Passkeys_GetPublicKey = get.mock.calls[0]![0]['publicKey'];

    expect(publicKey['allowCredentials'].map((descriptor) => [...new Uint8Array(descriptor['id'])])).toStrictEqual([[
      4,
      5,
    ]]);

    expect(await getPasskey({
      challenge: 'AQID',
    })).not.toHaveProperty('response.userHandle');

    expect(get.mock.calls[1]![0]['publicKey']).not.toHaveProperty('allowCredentials');

    stubBrowser('transmission.example.com', true, Object.assign(() => undefined, {
      parseRequestOptionsFromJSON: () => ({ parsed: true }),
    }));

    expect(await getPasskey({
      challenge: 'AQID',
    })).toStrictEqual({ id: 'from-browser' });

    expect(get.mock.calls[2]![0]).toStrictEqual({ publicKey: { parsed: true } });

    await expect(getPasskey({
      challenge: 'AQID',
    })).rejects.toThrow('No passkey was chosen.');

    return;
  });

  return;
});
