import type {
  Web_Api_LiveVpnConnection,
  Web_Api_VpnProtection,
} from '@/types/web/api.d.ts';

/**
 * Protection State.
 *
 * @since 2.4.1
 */
export type Tests_Web_ProtectionState_Snapshot_ProtectionState = Web_Api_VpnProtection['state'];

/**
 * Protection State.
 *
 * @since 2.4.3
 */
export type Tests_Web_ProtectionState_Connections = Web_Api_LiveVpnConnection[];
