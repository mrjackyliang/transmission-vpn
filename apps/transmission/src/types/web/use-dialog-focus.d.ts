import type { RefObject } from 'react';

/**
 * Use Dialog Focus - Action Selector.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_ActionSelector = string;

/**
 * Use Dialog Focus - Field Selector.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_FieldSelector = string;

/**
 * Use Dialog Focus - Focusable Selector.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_FocusableSelector = string;

/**
 * Use Dialog Focus - Initial Focus Selector.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_InitialFocusSelector = string;

/**
 * Use Dialog Focus - Next Trapped Focus Index.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_NextTrappedFocusIndex_Count = number;

export type Web_UseDialogFocus_NextTrappedFocusIndex_ActiveIndex = number;

export type Web_UseDialogFocus_NextTrappedFocusIndex_Backwards = boolean;

export type Web_UseDialogFocus_NextTrappedFocusIndex_FocusInside = boolean;

export type Web_UseDialogFocus_NextTrappedFocusIndex_Returns = number | undefined;

/**
 * Use Dialog Focus - Open Trapped Dialogs.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_OpenTrappedDialogs = RefObject<HTMLElement | null>[];

/**
 * Use Dialog Focus - Trap Owns Focus.
 *
 * @since 2.4.6
 */
export type Web_UseDialogFocus_TrapOwnsFocus_Dialog = object;

export type Web_UseDialogFocus_TrapOwnsFocus_FocusOwner = object | null;

export type Web_UseDialogFocus_TrapOwnsFocus_Topmost = object | null;

export type Web_UseDialogFocus_TrapOwnsFocus_Returns = boolean;

/**
 * Use Dialog Focus.
 *
 * @since 2.0.0
 */
export type Web_UseDialogFocus_UseDialogFocus_Open = boolean;

export type Web_UseDialogFocus_UseDialogFocus_FocusKey = string;

export type Web_UseDialogFocus_UseDialogFocus_Returns = RefObject<HTMLElement | null>;

export type Web_UseDialogFocus_UseDialogFocus_DialogRef = RefObject<HTMLElement | null>;

export type Web_UseDialogFocus_UseDialogFocus_OpenerRef = RefObject<Element | null>;

export type Web_UseDialogFocus_UseDialogFocus_DialogNode = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_CurrentActive = Element | null;

export type Web_UseDialogFocus_UseDialogFocus_Active = Element | null;

export type Web_UseDialogFocus_UseDialogFocus_FocusMovedElsewhere = boolean;

export type Web_UseDialogFocus_UseDialogFocus_Opener = Element | null;

export type Web_UseDialogFocus_UseDialogFocus_PageHeading = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_Dialog = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_InitialTarget = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_Field = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_Action = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_Event = KeyboardEvent;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_Returns = void;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab = (event: Web_UseDialogFocus_UseDialogFocus_TrapTab_Event) => Web_UseDialogFocus_UseDialogFocus_TrapTab_Returns;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_Dialog = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusOwnerRef = RefObject<HTMLElement | null> | undefined;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusOwner = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_TopmostRef = RefObject<HTMLElement | null> | undefined;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_Topmost = HTMLElement | null;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_Focusables = HTMLElement[];

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_ActiveElement = Element | null;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_ActiveIndex = number;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusInside = boolean;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_NextIndex = number | undefined;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_FirstFocusable = HTMLElement | undefined;

export type Web_UseDialogFocus_UseDialogFocus_TrapTab_LastFocusable = HTMLElement | undefined;

export type Web_UseDialogFocus_UseDialogFocus_RegisteredIndex = number;
