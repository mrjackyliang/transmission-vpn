import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  describeProtection,
  displayProtectionState,
} from '../src/web/protection-state.ts';

import type {
  Tests_Web_ProtectionState_Connections,
  Tests_Web_ProtectionState_Snapshot_ProtectionState,
} from '../src/types/tests/web/protection-state.test.d.ts';
import type {
  Web_Api_LiveSnapshot,
  Web_Api_VpnRuntimeState,
} from '../src/types/web/api.d.ts';

const snapshot = (vpnState: Web_Api_VpnRuntimeState, protectionState: Tests_Web_ProtectionState_Snapshot_ProtectionState): Web_Api_LiveSnapshot => ({
  capturedAt: '2026-10-27T12:00:00Z',
  connections: [],
  errors: [],
  organizationRevision: 0,
  protection: {
    enabledCount: 1,
    protectedCount: (protectionState === 'protected') ? 1 : 0,
    state: (protectionState === 'protected') ? 'protected' : 'blocked',
  },
  sequence: 1,
  status: {
    claimed: true,
    connections: [],
    configurationRevision: 1,
    protection: {
      enabledCount: 1,
      protectedCount: (protectionState === 'protected') ? 1 : 0,
      state: (protectionState === 'protected') ? 'protected' : 'blocked',
    },
    protectionState,
    runtime: {
      configurationReady: true,
      firewall: {
        interfaces: [],
        ready: true,
        state: protectionState,
      },
      services: {},
    },
    schemaVersion: 1,
    version: 'test',
  },
  torrents: [],
  vpn: {
    address: '',
    attempt: 1,
    changeRunning: false,
    connectionId: 'vpc-0000000000000000',
    default: true,
    dnsServers: [],
    slot: 0,
    state: vpnState,
    transitionedAt: '2026-10-27T12:00:00Z',
  },
});

describe('protection state display', () => {
  it('uses the VPN controller for connecting and reconnecting transitions', () => {
    expect(displayProtectionState(snapshot('connecting', 'blocked'))).toBe('connecting');

    expect(displayProtectionState(snapshot('reconnecting', 'blocked'))).toBe('reconnecting');

    return;
  });

  it('uses the appliance protection state outside connection transitions', () => {
    expect(displayProtectionState(snapshot('blocked', 'setup-required'))).toBe('setup-required');

    expect(displayProtectionState(snapshot('protected', 'protected'))).toBe('protected');

    expect(displayProtectionState(null)).toBe('blocked');

    return;
  });

  it('summarizes how many vpn connections protect torrent traffic', () => {
    const base: Web_Api_LiveSnapshot = snapshot('protected', 'protected');
    const troubled: Tests_Web_ProtectionState_Connections = [
      {
        enabled: true,
        name: 'Office',
        state: 'protected',
      },
      {
        enabled: false,
        name: 'Spare',
        state: 'blocked',
      },
      {
        enabled: true,
        name: 'Travel',
        state: 'reconnecting',
      },
    ] as Tests_Web_ProtectionState_Connections;

    expect(describeProtection(null)).toEqual({
      detail: 'Waiting for status…',
      label: 'Connecting',
      tone: 'connecting',
    });

    expect(describeProtection(base)).toEqual({
      detail: 'All connections are protected',
      label: '1 VPN protected',
      tone: 'protected',
    });

    expect(describeProtection({
      ...base,
      protection: {
        enabledCount: 3,
        protectedCount: 3,
        state: 'protected',
      },
    })['label']).toBe('3 VPNs protected');

    expect(describeProtection({
      ...base,
      connections: troubled,
      protection: {
        enabledCount: 3,
        protectedCount: 2,
        state: 'blocked',
      },
    })).toEqual({
      detail: 'Travel is reconnecting',
      label: '2 of 3 VPNs protected',
      tone: 'partial',
    });

    expect(describeProtection({
      ...base,
      protection: {
        enabledCount: 3,
        protectedCount: 1,
        state: 'blocked',
      },
    })['detail']).toBe('One or more connections need attention');

    expect(describeProtection({
      ...base,
      protection: {
        enabledCount: 2,
        protectedCount: 0,
        state: 'blocked',
      },
    })).toEqual({
      detail: 'Torrent traffic is blocked',
      label: 'No VPN protected',
      tone: 'blocked',
    });

    expect(describeProtection({
      ...base,
      protection: {
        enabledCount: 0,
        protectedCount: 0,
        state: 'blocked',
      },
    })['tone']).toBe('blocked');

    return;
  });

  return;
});
