/// <reference lib="dom" />

import type * as HappyDom from 'happy-dom';
import type {
  ReactElement,
  RefObject,
} from 'react';
import type { Root } from 'react-dom/client';

/**
 * Use Dialog Focus - Button Named.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_ButtonNamed_Label = string;

export type Tests_Web_UseDialogFocus_ButtonNamed_Returns = HTMLButtonElement;

export type Tests_Web_UseDialogFocus_ButtonNamed_Button = HTMLButtonElement | undefined;

/**
 * Use Dialog Focus - Disabled Select Dialog.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_DisabledSelectDialog_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_DisabledSelectDialog_DialogRef = RefObject<HTMLElement | null>;

/**
 * Use Dialog Focus - Empty Dialog.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_EmptyDialog_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_EmptyDialog_DialogRef = RefObject<HTMLElement | null>;

/**
 * Use Dialog Focus - Focused Label.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_FocusedLabel_Returns = string;

export type Tests_Web_UseDialogFocus_FocusedLabel_Active = Element | null;

export type Tests_Web_UseDialogFocus_FocusedLabel_Name = string | null;

/**
 * Use Dialog Focus - Happy DOM.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_HappyDom = typeof HappyDom;

/**
 * Use Dialog Focus - Happy Window.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_HappyWindow = HappyDom.Window;

/**
 * Use Dialog Focus - Mounted Roots.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_MountedRoots = Root[];

/**
 * Use Dialog Focus - Move Focus To Page.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_MoveFocusToPage_Returns = void;

export type Tests_Web_UseDialogFocus_MoveFocusToPage_Active = Element | null;

/**
 * Use Dialog Focus - Nested Dialogs.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_NestedDialogs_Props_InnerOpen = boolean;

export type Tests_Web_UseDialogFocus_NestedDialogs_Props = {
  innerOpen: Tests_Web_UseDialogFocus_NestedDialogs_Props_InnerOpen;
};

export type Tests_Web_UseDialogFocus_NestedDialogs_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_NestedDialogs_InnerOpen = boolean;

export type Tests_Web_UseDialogFocus_NestedDialogs_OuterRef = RefObject<HTMLElement | null>;

export type Tests_Web_UseDialogFocus_NestedDialogs_InnerRef = RefObject<HTMLElement | null>;

/**
 * Use Dialog Focus - Non Tabbable Boundary Dialog.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_DialogRef = RefObject<HTMLElement | null>;

/**
 * Use Dialog Focus - Opener Page.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_OpenerPage_Props_Open = boolean;

export type Tests_Web_UseDialogFocus_OpenerPage_Props_OpenerDisabled = boolean;

export type Tests_Web_UseDialogFocus_OpenerPage_Props_OpenerRemoved = boolean;

export type Tests_Web_UseDialogFocus_OpenerPage_Props = {
  open: Tests_Web_UseDialogFocus_OpenerPage_Props_Open;
  openerDisabled?: Tests_Web_UseDialogFocus_OpenerPage_Props_OpenerDisabled;
  openerRemoved?: Tests_Web_UseDialogFocus_OpenerPage_Props_OpenerRemoved;
};

export type Tests_Web_UseDialogFocus_OpenerPage_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_OpenerPage_Open = boolean;

export type Tests_Web_UseDialogFocus_OpenerPage_OpenerDisabled = boolean;

export type Tests_Web_UseDialogFocus_OpenerPage_OpenerRemoved = boolean;

export type Tests_Web_UseDialogFocus_OpenerPage_DialogRef = RefObject<HTMLElement | null>;

/**
 * Use Dialog Focus - Page Window.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_PageWindow = HappyDom.Window;

/**
 * Use Dialog Focus - Press Tab.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_PressTab_Backwards = boolean;

export type Tests_Web_UseDialogFocus_PressTab_Returns = void;

export type Tests_Web_UseDialogFocus_PressTab_Target = Element;

export type Tests_Web_UseDialogFocus_PressTab_Event = KeyboardEvent;

/**
 * Use Dialog Focus - Render Dialogs.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_RenderDialogs_Dialog_Label = string;

export type Tests_Web_UseDialogFocus_RenderDialogs_Dialog_Modal = boolean;

export type Tests_Web_UseDialogFocus_RenderDialogs_Dialog = {
  label: Tests_Web_UseDialogFocus_RenderDialogs_Dialog_Label;
  modal: Tests_Web_UseDialogFocus_RenderDialogs_Dialog_Modal;
};

export type Tests_Web_UseDialogFocus_RenderDialogs_Dialogs = Tests_Web_UseDialogFocus_RenderDialogs_Dialog[];

export type Tests_Web_UseDialogFocus_RenderDialogs_Returns = void;

/**
 * Use Dialog Focus - Render Page.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_RenderPage_Element = ReactElement;

export type Tests_Web_UseDialogFocus_RenderPage_Returns = void;

export type Tests_Web_UseDialogFocus_RenderPage_Host = HTMLDivElement;

export type Tests_Web_UseDialogFocus_RenderPage_Root = Root | undefined;

/**
 * Use Dialog Focus - Strict Mode Sheet.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_StrictModeSheet_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_StrictModeSheet_DialogRef = RefObject<HTMLElement | null>;

export type Tests_Web_UseDialogFocus_StrictModeSheet_HeadingRef = RefObject<HTMLHeadingElement | null>;

export type Tests_Web_UseDialogFocus_StrictModeSheet_Heading = HTMLHeadingElement | null;

/**
 * Use Dialog Focus - Strict Mode Sheet Page.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_StrictModeSheetPage_Props_Open = boolean;

export type Tests_Web_UseDialogFocus_StrictModeSheetPage_Props = {
  open: Tests_Web_UseDialogFocus_StrictModeSheetPage_Props_Open;
};

export type Tests_Web_UseDialogFocus_StrictModeSheetPage_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_StrictModeSheetPage_Open = boolean;

/**
 * Use Dialog Focus - Test Dialog.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_TestDialog_Props_Label = string;

export type Tests_Web_UseDialogFocus_TestDialog_Props_Modal = boolean;

export type Tests_Web_UseDialogFocus_TestDialog_Props = {
  label: Tests_Web_UseDialogFocus_TestDialog_Props_Label;
  modal: Tests_Web_UseDialogFocus_TestDialog_Props_Modal;
};

export type Tests_Web_UseDialogFocus_TestDialog_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_TestDialog_Label = string;

export type Tests_Web_UseDialogFocus_TestDialog_Modal = boolean;

export type Tests_Web_UseDialogFocus_TestDialog_DialogRef = RefObject<HTMLElement | null>;

/**
 * Use Dialog Focus - Trap Owns Focus - Lets Only The Dialog Holding Focus Or The Topmost One Move It.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_TrapOwnsFocus_LetsOnlyTheDialogHoldingFocusOrTheTopmostOneMoveIt_Lower = object;

export type Tests_Web_UseDialogFocus_TrapOwnsFocus_LetsOnlyTheDialogHoldingFocusOrTheTopmostOneMoveIt_Upper = object;

/**
 * Use Dialog Focus - Use Dialog Focus - Restores Focus To The Opener On Close Under Strict Mode When An Inner Heading Takes Focus.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_UseDialogFocus_RestoresFocusToTheOpenerOnCloseUnderStrictModeWhenAnInnerHeadingTakesFocus_OpenerButton = HTMLButtonElement;

/**
 * Use Dialog Focus - Use Dialog Focus - Returns Focus To The Opener Or Falls Back To The Page Heading When Unavailable.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_UseDialogFocus_ReturnsFocusToTheOpenerOrFallsBackToThePageHeadingWhenUnavailable_Heading = HTMLElement | null;

/**
 * Use Dialog Focus - Use Dialog Focus - Wraps Shift Tab To The Last Control When Focus Starts On A Non Tabbable Heading Before The First Control.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_UseDialogFocus_WrapsShiftTabToTheLastControlWhenFocusStartsOnANonTabbableHeadingBeforeTheFirstControl_Heading = HTMLElement | null;

/**
 * Use Dialog Focus - Use Dialog Focus - Wraps Tab To The First Control When Focus Is On A Non Tabbable Element After The Last Control.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_UseDialogFocus_WrapsTabToTheFirstControlWhenFocusIsOnANonTabbableElementAfterTheLastControl_FooterNote = HTMLElement | null;

/**
 * Use Dialog Focus - Wizard Dialog.
 *
 * @since 2.4.6
 */
export type Tests_Web_UseDialogFocus_WizardDialog_Props_NextDisabled = boolean;

export type Tests_Web_UseDialogFocus_WizardDialog_Props = {
  nextDisabled: Tests_Web_UseDialogFocus_WizardDialog_Props_NextDisabled;
};

export type Tests_Web_UseDialogFocus_WizardDialog_Returns = ReactElement;

export type Tests_Web_UseDialogFocus_WizardDialog_NextDisabled = boolean;

export type Tests_Web_UseDialogFocus_WizardDialog_DialogRef = RefObject<HTMLElement | null>;
