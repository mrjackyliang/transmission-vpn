import type { Mock } from 'vitest';

/**
 * Passkeys.
 *
 * @since 2.4.3
 */
export type Tests_Web_Passkeys_StubBrowser_Hostname = string;

export type Tests_Web_Passkeys_StubBrowser_Secure = boolean;

export type Tests_Web_Passkeys_StubBrowser_PublicKeyCredential = (() => undefined) | undefined;

export type Tests_Web_Passkeys_StubBrowser_Returns = void;

export type Tests_Web_Passkeys_Supported = boolean;

export type Tests_Web_Passkeys_CreateCredential = Record<string, unknown>;

export type Tests_Web_Passkeys_Create = Mock;

export type Tests_Web_Passkeys_CreatePublicKey = {
  challenge: ArrayBuffer;
  excludeCredentials: {
    id: ArrayBuffer;
    type: string;
  }[];
  user: {
    id: ArrayBuffer;
  };
};

export type Tests_Web_Passkeys_GetCredential = Record<string, unknown> & {
  response: Record<string, unknown>;
};

export type Tests_Web_Passkeys_Get = Mock;

export type Tests_Web_Passkeys_GetPublicKey = {
  allowCredentials: {
    id: ArrayBuffer;
  }[];
};
