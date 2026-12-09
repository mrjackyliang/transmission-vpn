import type { ComponentType } from 'react';

import type { Web_Components_TokenDialog_Props } from '@/types/web/components.d.ts';

/**
 * Token Dialog.
 *
 * @since 2.4.3
 */
export type Tests_Web_TokenDialog_TokenDialogModule_TokenDialog = ComponentType<Web_Components_TokenDialog_Props>;

export type Tests_Web_TokenDialog_TokenDialogModule = {
  TokenDialog: Tests_Web_TokenDialog_TokenDialogModule_TokenDialog;
};

export type Tests_Web_TokenDialog_RenderTokenDialog_Overrides = Partial<Web_Components_TokenDialog_Props>;

export type Tests_Web_TokenDialog_RenderTokenDialog_Returns = Promise<string>;

export type Tests_Web_TokenDialog_Markup = string;
