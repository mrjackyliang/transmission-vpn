import type { Mock } from 'vitest';

import type {
  Web_Api_Administrator,
  Web_Api_TorrentContentsDownload,
} from '@/types/web/api.d.ts';
import type { Web_Backup_ExportSections } from '@/types/web/backup.d.ts';

/**
 * API Client.
 *
 * @since 2.4.3
 */
export type Tests_Web_ApiClient_RespondWith_Body = string;

export type Tests_Web_ApiClient_RespondWith_Status = number;

export type Tests_Web_ApiClient_RespondWith_Headers = Record<string, string>;

export type Tests_Web_ApiClient_RespondWith_Returns = Mock;

export type Tests_Web_ApiClient_StubDownloads_Link = Tests_Web_ApiClient_Link;

export type Tests_Web_ApiClient_StubDownloads_Returns = void;

export type Tests_Web_ApiClient_LastInit_Mock = Mock;

export type Tests_Web_ApiClient_LastInit_Returns = Tests_Web_ApiClient_Init;

export type Tests_Web_ApiClient_LastInit_LastCall = unknown[] | undefined;

export type Tests_Web_ApiClient_LastListener_Mock = Mock;

export type Tests_Web_ApiClient_LastListener_Returns = Tests_Web_ApiClient_Listener;

export type Tests_Web_ApiClient_LastListener_LastCall = unknown[] | undefined;

export type Tests_Web_ApiClient_Outcome = string;

export type Tests_Web_ApiClient_Wordings = Record<string, string>;

export type Tests_Web_ApiClient_Kept = string[];

export type Tests_Web_ApiClient_Caught = unknown;

export type Tests_Web_ApiClient_FetchMock = Mock;

export type Tests_Web_ApiClient_ContractCase = {
  call: () => Promise<unknown>;
  method: string;
  outcome: 'invalid' | 'resolves';
  path: string;
};

export type Tests_Web_ApiClient_ContractCases = Tests_Web_ApiClient_ContractCase[];

export type Tests_Web_ApiClient_Call = Promise<unknown>;

export type Tests_Web_ApiClient_Init = {
  headers?: HeadersInit;
  method?: string;
};

export type Tests_Web_ApiClient_Headers = Headers;

export type Tests_Web_ApiClient_Bodies = unknown[];

export type Tests_Web_ApiClient_Administrator = Web_Api_Administrator | null;

export type Tests_Web_ApiClient_Link = {
  click: Mock;
  download: string;
  href: string;
};

export type Tests_Web_ApiClient_Skipped = number;

export type Tests_Web_ApiClient_Sections = Web_Backup_ExportSections;

export type Tests_Web_ApiClient_Prepared = Web_Api_TorrentContentsDownload;

export type Tests_Web_ApiClient_Source = {
  addEventListener: Mock;
  close: Mock;
};

export type Tests_Web_ApiClient_EventSource = Mock;

export type Tests_Web_ApiClient_OnSnapshot = Mock;

export type Tests_Web_ApiClient_Close = () => void;

export type Tests_Web_ApiClient_ListenerEvent = {
  data: string;
};

export type Tests_Web_ApiClient_Listener = (event: Tests_Web_ApiClient_ListenerEvent) => void;
