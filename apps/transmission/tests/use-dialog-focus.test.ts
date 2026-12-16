import {
  act,
  createElement,
  Fragment,
  StrictMode,
  useEffect,
  useRef,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  afterAll,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  nextTrappedFocusIndex,
  trapOwnsFocus,
  useDialogFocus,
} from '../src/web/use-dialog-focus.ts';

import type {
  Tests_Web_UseDialogFocus_ButtonNamed_Button,
  Tests_Web_UseDialogFocus_ButtonNamed_Label,
  Tests_Web_UseDialogFocus_ButtonNamed_Returns,
  Tests_Web_UseDialogFocus_DisabledSelectDialog_DialogRef,
  Tests_Web_UseDialogFocus_DisabledSelectDialog_Returns,
  Tests_Web_UseDialogFocus_EmptyDialog_DialogRef,
  Tests_Web_UseDialogFocus_EmptyDialog_Returns,
  Tests_Web_UseDialogFocus_FocusedLabel_Active,
  Tests_Web_UseDialogFocus_FocusedLabel_Name,
  Tests_Web_UseDialogFocus_FocusedLabel_Returns,
  Tests_Web_UseDialogFocus_HappyDom,
  Tests_Web_UseDialogFocus_HappyWindow,
  Tests_Web_UseDialogFocus_MountedRoots,
  Tests_Web_UseDialogFocus_MoveFocusToPage_Active,
  Tests_Web_UseDialogFocus_MoveFocusToPage_Returns,
  Tests_Web_UseDialogFocus_NestedDialogs_InnerOpen,
  Tests_Web_UseDialogFocus_NestedDialogs_InnerRef,
  Tests_Web_UseDialogFocus_NestedDialogs_OuterRef,
  Tests_Web_UseDialogFocus_NestedDialogs_Props,
  Tests_Web_UseDialogFocus_NestedDialogs_Returns,
  Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_DialogRef,
  Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_Returns,
  Tests_Web_UseDialogFocus_OpenerPage_DialogRef,
  Tests_Web_UseDialogFocus_OpenerPage_Open,
  Tests_Web_UseDialogFocus_OpenerPage_OpenerDisabled,
  Tests_Web_UseDialogFocus_OpenerPage_OpenerRemoved,
  Tests_Web_UseDialogFocus_OpenerPage_Props,
  Tests_Web_UseDialogFocus_OpenerPage_Returns,
  Tests_Web_UseDialogFocus_PageWindow,
  Tests_Web_UseDialogFocus_PressTab_Backwards,
  Tests_Web_UseDialogFocus_PressTab_Event,
  Tests_Web_UseDialogFocus_PressTab_Returns,
  Tests_Web_UseDialogFocus_PressTab_Target,
  Tests_Web_UseDialogFocus_RenderDialogs_Dialogs,
  Tests_Web_UseDialogFocus_RenderDialogs_Returns,
  Tests_Web_UseDialogFocus_RenderPage_Element,
  Tests_Web_UseDialogFocus_RenderPage_Host,
  Tests_Web_UseDialogFocus_RenderPage_Returns,
  Tests_Web_UseDialogFocus_RenderPage_Root,
  Tests_Web_UseDialogFocus_StrictModeSheet_DialogRef,
  Tests_Web_UseDialogFocus_StrictModeSheet_Heading,
  Tests_Web_UseDialogFocus_StrictModeSheet_HeadingRef,
  Tests_Web_UseDialogFocus_StrictModeSheet_Returns,
  Tests_Web_UseDialogFocus_StrictModeSheetPage_Open,
  Tests_Web_UseDialogFocus_StrictModeSheetPage_Props,
  Tests_Web_UseDialogFocus_StrictModeSheetPage_Returns,
  Tests_Web_UseDialogFocus_TestDialog_DialogRef,
  Tests_Web_UseDialogFocus_TestDialog_Label,
  Tests_Web_UseDialogFocus_TestDialog_Modal,
  Tests_Web_UseDialogFocus_TestDialog_Props,
  Tests_Web_UseDialogFocus_TestDialog_Returns,
  Tests_Web_UseDialogFocus_TrapOwnsFocus_LetsOnlyTheDialogHoldingFocusOrTheTopmostOneMoveIt_Lower,
  Tests_Web_UseDialogFocus_TrapOwnsFocus_LetsOnlyTheDialogHoldingFocusOrTheTopmostOneMoveIt_Upper,
  Tests_Web_UseDialogFocus_UseDialogFocus_RestoresFocusToTheOpenerOnCloseUnderStrictModeWhenAnInnerHeadingTakesFocus_OpenerButton,
  Tests_Web_UseDialogFocus_UseDialogFocus_ReturnsFocusToTheOpenerOrFallsBackToThePageHeadingWhenUnavailable_Heading,
  Tests_Web_UseDialogFocus_UseDialogFocus_WrapsShiftTabToTheLastControlWhenFocusStartsOnANonTabbableHeadingBeforeTheFirstControl_Heading,
  Tests_Web_UseDialogFocus_UseDialogFocus_WrapsTabToTheFirstControlWhenFocusIsOnANonTabbableElementAfterTheLastControl_FooterNote,
  Tests_Web_UseDialogFocus_WizardDialog_DialogRef,
  Tests_Web_UseDialogFocus_WizardDialog_NextDisabled,
  Tests_Web_UseDialogFocus_WizardDialog_Props,
  Tests_Web_UseDialogFocus_WizardDialog_Returns,
} from '../src/types/tests/web/use-dialog-focus.test.d.ts';

/**
 * Use Dialog Focus - Happy Window.
 *
 * The in-memory browser page the hook tests render into, so the trap runs on
 * real focus and keyboard events. React DOM looks for it once, as it loads.
 *
 * @since 2.4.6
 */
const happyWindow: Tests_Web_UseDialogFocus_HappyWindow = await vi.hoisted(async () => {
  const happyDom: Tests_Web_UseDialogFocus_HappyDom = await import('happy-dom');
  const pageWindow: Tests_Web_UseDialogFocus_PageWindow = new happyDom.Window();

  vi.stubGlobal('window', pageWindow);

  vi.stubGlobal('document', pageWindow.document);

  vi.stubGlobal('HTMLElement', pageWindow.HTMLElement);

  vi.stubGlobal('Node', pageWindow.Node);

  vi.stubGlobal('KeyboardEvent', pageWindow.KeyboardEvent);

  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

  return pageWindow;
});

/**
 * Use Dialog Focus - Mounted Roots.
 *
 * Holds the React root a test renders into, so later renders in the same test
 * reuse it and it is unmounted before the next test.
 *
 * @since 2.4.6
 */
const mountedRoots: Tests_Web_UseDialogFocus_MountedRoots = [];

/**
 * Use Dialog Focus - Render Page.
 *
 * Renders an element into the test's React root, making one on first use, and
 * waits for the hook's effects to run.
 *
 * @param {Tests_Web_UseDialogFocus_RenderPage_Element} element - Element.
 *
 * @returns {Tests_Web_UseDialogFocus_RenderPage_Returns}
 *
 * @since 2.4.6
 */
const renderPage = (element: Tests_Web_UseDialogFocus_RenderPage_Element): Tests_Web_UseDialogFocus_RenderPage_Returns => {
  if (mountedRoots.length === 0) {
    const host: Tests_Web_UseDialogFocus_RenderPage_Host = document.createElement('div');

    document.body.append(host);

    mountedRoots.push(createRoot(host));
  }

  const root: Tests_Web_UseDialogFocus_RenderPage_Root = mountedRoots.at(-1);

  if (root === undefined) {
    return;
  }

  act(() => {
    root.render(element);

    return;
  });

  return;
};

/**
 * Use Dialog Focus - Test Dialog.
 *
 * Renders a dialog with two buttons that uses the hook, like the dashboard's
 * dialogs. The phone More sheet is a dialog like this without aria-modal.
 *
 * @param {Tests_Web_UseDialogFocus_TestDialog_Props} props - Props.
 *
 * @returns {Tests_Web_UseDialogFocus_TestDialog_Returns}
 *
 * @since 2.4.6
 */
const TestDialog = (props: Tests_Web_UseDialogFocus_TestDialog_Props): Tests_Web_UseDialogFocus_TestDialog_Returns => {
  const label: Tests_Web_UseDialogFocus_TestDialog_Label = props['label'];
  const modal: Tests_Web_UseDialogFocus_TestDialog_Modal = props['modal'];
  const dialogRef: Tests_Web_UseDialogFocus_TestDialog_DialogRef = useDialogFocus(true);

  return createElement(
    'section',
    {
      'aria-label': label,
      'aria-modal': (modal === true) ? 'true' : undefined,
      'ref': dialogRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement('button', { type: 'button' }, `${label} first`),
    createElement('button', { type: 'button' }, `${label} last`),
  );
};

/**
 * Use Dialog Focus - Wizard Dialog.
 *
 * Renders a wizard step whose Next button is marked as the control to focus
 * first, after a Back button in the same .dialog-actions footer.
 *
 * @param {Tests_Web_UseDialogFocus_WizardDialog_Props} props - Props.
 *
 * @returns {Tests_Web_UseDialogFocus_WizardDialog_Returns}
 *
 * @since 2.4.6
 */
const WizardDialog = (props: Tests_Web_UseDialogFocus_WizardDialog_Props): Tests_Web_UseDialogFocus_WizardDialog_Returns => {
  const nextDisabled: Tests_Web_UseDialogFocus_WizardDialog_NextDisabled = props['nextDisabled'];
  const dialogRef: Tests_Web_UseDialogFocus_WizardDialog_DialogRef = useDialogFocus(true);

  return createElement(
    'section',
    {
      'aria-label': 'Import',
      'ref': dialogRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement(
      'div',
      { className: 'dialog-actions' },
      createElement('button', { type: 'button' }, 'Back'),
      createElement('button', {
        'data-dialog-initial-focus': '',
        'disabled': nextDisabled,
        'type': 'button',
      }, 'Next'),
    ),
  );
};

/**
 * Use Dialog Focus - Disabled Select Dialog.
 *
 * Renders a dialog whose first field is a disabled select (like Edit notification),
 * followed by a hidden input and an enabled text input.
 *
 * @returns {Tests_Web_UseDialogFocus_DisabledSelectDialog_Returns}
 *
 * @since 2.4.6
 */
const DisabledSelectDialog = (): Tests_Web_UseDialogFocus_DisabledSelectDialog_Returns => {
  const dialogRef: Tests_Web_UseDialogFocus_DisabledSelectDialog_DialogRef = useDialogFocus(true);

  return createElement(
    'section',
    {
      'aria-label': 'Edit destination',
      'ref': dialogRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement('select', {
      'aria-label': 'Service',
      'disabled': true,
    }, createElement('option', { value: 'ntfy' }, 'ntfy')),
    createElement('input', {
      'aria-label': 'Hidden field',
      'type': 'hidden',
    }),
    createElement('input', {
      'aria-label': 'Name',
      'type': 'text',
    }),
  );
};

/**
 * Use Dialog Focus - Empty Dialog.
 *
 * Renders a dialog with no focusable fields or footer actions, so focus falls
 * back to the dialog element itself.
 *
 * @returns {Tests_Web_UseDialogFocus_EmptyDialog_Returns}
 *
 * @since 2.4.6
 */
const EmptyDialog = (): Tests_Web_UseDialogFocus_EmptyDialog_Returns => {
  const dialogRef: Tests_Web_UseDialogFocus_EmptyDialog_DialogRef = useDialogFocus(true);

  return createElement(
    'section',
    {
      'aria-label': 'Empty dialog',
      'ref': dialogRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement('p', null, 'Nothing to focus inside.'),
  );
};

/**
 * Use Dialog Focus - Non Tabbable Boundary Dialog.
 *
 * Renders a dialog with non-tabbable focusable elements before the first
 * button (like NavSheet's heading) and after the last button.
 *
 * @returns {Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_Returns}
 *
 * @since 2.4.6
 */
const NonTabbableBoundaryDialog = (): Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_Returns => {
  const dialogRef: Tests_Web_UseDialogFocus_NonTabbableBoundaryDialog_DialogRef = useDialogFocus(true);

  return createElement(
    'section',
    {
      'aria-label': 'More',
      'ref': dialogRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement('h2', { tabIndex: -1 }, 'More'),
    createElement('button', { type: 'button' }, 'Sheet first'),
    createElement('button', { type: 'button' }, 'Sheet last'),
    createElement('p', { tabIndex: -1 }, 'Footer note'),
  );
};

/**
 * Use Dialog Focus - Strict Mode Sheet.
 *
 * Renders a mounted sheet dialog that moves initial focus to its own heading,
 * matching NavSheet's effect order under React 19 StrictMode.
 *
 * @returns {Tests_Web_UseDialogFocus_StrictModeSheet_Returns}
 *
 * @since 2.4.6
 */
const StrictModeSheet = (): Tests_Web_UseDialogFocus_StrictModeSheet_Returns => {
  const dialogRef: Tests_Web_UseDialogFocus_StrictModeSheet_DialogRef = useDialogFocus(true);
  const headingRef: Tests_Web_UseDialogFocus_StrictModeSheet_HeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const heading: Tests_Web_UseDialogFocus_StrictModeSheet_Heading = headingRef.current;

    if (heading !== null) {
      heading.focus();
    }

    return;
  }, []);

  return createElement(
    'section',
    {
      'aria-label': 'More',
      'aria-modal': 'true',
      'ref': dialogRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement('h2', {
      ref: headingRef,
      tabIndex: -1,
    }, 'More'),
    createElement('button', { type: 'button' }, 'Settings'),
  );
};

/**
 * Use Dialog Focus - Strict Mode Sheet Page.
 *
 * Renders a page heading, a More opener button, and a conditionally mounted
 * sheet so StrictMode close-time focus restoration can be verified.
 *
 * @param {Tests_Web_UseDialogFocus_StrictModeSheetPage_Props} props - Props.
 *
 * @returns {Tests_Web_UseDialogFocus_StrictModeSheetPage_Returns}
 *
 * @since 2.4.6
 */
const StrictModeSheetPage = (props: Tests_Web_UseDialogFocus_StrictModeSheetPage_Props): Tests_Web_UseDialogFocus_StrictModeSheetPage_Returns => {
  const open: Tests_Web_UseDialogFocus_StrictModeSheetPage_Open = props['open'];

  return createElement(
    'main',
    null,
    createElement('h1', null, 'Torrents'),
    createElement('button', { type: 'button' }, 'More'),
    (open === false) ? null : createElement(StrictModeSheet),
  );
};

/**
 * Use Dialog Focus - Opener Page.
 *
 * Renders a page with a heading, a section heading, an opener button, and a
 * controlled dialog so close-time focus restoration can be verified.
 *
 * @param {Tests_Web_UseDialogFocus_OpenerPage_Props} props - Props.
 *
 * @returns {Tests_Web_UseDialogFocus_OpenerPage_Returns}
 *
 * @since 2.4.6
 */
const OpenerPage = (props: Tests_Web_UseDialogFocus_OpenerPage_Props): Tests_Web_UseDialogFocus_OpenerPage_Returns => {
  const open: Tests_Web_UseDialogFocus_OpenerPage_Open = props['open'];
  const openerDisabled: Tests_Web_UseDialogFocus_OpenerPage_OpenerDisabled = props['openerDisabled'] ?? false;
  const openerRemoved: Tests_Web_UseDialogFocus_OpenerPage_OpenerRemoved = props['openerRemoved'] ?? false;
  const dialogRef: Tests_Web_UseDialogFocus_OpenerPage_DialogRef = useDialogFocus(open);

  return createElement(
    'main',
    null,
    createElement('h1', null, 'Torrents'),
    createElement('h2', { tabIndex: -1 }, 'Section heading'),
    (openerRemoved === true) ? null : createElement('button', {
      disabled: openerDisabled,
      type: 'button',
    }, 'Update'),
    (open === false) ? null : createElement(
      'section',
      {
        'aria-label': 'Confirm update',
        'ref': dialogRef,
        'role': 'dialog',
        'tabIndex': -1,
      },
      createElement('button', { type: 'button' }, 'Cancel'),
      createElement('button', { type: 'button' }, 'Confirm'),
    ),
  );
};

/**
 * Use Dialog Focus - Nested Dialogs.
 *
 * Renders an inner dialog nested inside an outer dialog's DOM subtree, so
 * focus ownership and restoration can be verified for nested dialogs.
 *
 * @param {Tests_Web_UseDialogFocus_NestedDialogs_Props} props - Props.
 *
 * @returns {Tests_Web_UseDialogFocus_NestedDialogs_Returns}
 *
 * @since 2.4.6
 */
const NestedDialogs = (props: Tests_Web_UseDialogFocus_NestedDialogs_Props): Tests_Web_UseDialogFocus_NestedDialogs_Returns => {
  const innerOpen: Tests_Web_UseDialogFocus_NestedDialogs_InnerOpen = props['innerOpen'];
  const outerRef: Tests_Web_UseDialogFocus_NestedDialogs_OuterRef = useDialogFocus(true);
  const innerRef: Tests_Web_UseDialogFocus_NestedDialogs_InnerRef = useDialogFocus(innerOpen);

  return createElement(
    'section',
    {
      'aria-label': 'Outer',
      'ref': outerRef,
      'role': 'dialog',
      'tabIndex': -1,
    },
    createElement('button', { type: 'button' }, 'Outer first'),
    createElement('button', { type: 'button' }, 'Open inner'),
    (innerOpen === false) ? null : createElement(
      'section',
      {
        'aria-label': 'Inner',
        'ref': innerRef,
        'role': 'dialog',
        'tabIndex': -1,
      },
      createElement('button', { type: 'button' }, 'Inner first'),
      createElement('button', { type: 'button' }, 'Inner last'),
    ),
  );
};

/**
 * Use Dialog Focus - Render Dialogs.
 *
 * Renders the given dialogs in order, so the last one opened last and sits on
 * top, then waits for the hook's effects to run.
 *
 * @param {Tests_Web_UseDialogFocus_RenderDialogs_Dialogs} dialogs - Dialogs.
 *
 * @returns {Tests_Web_UseDialogFocus_RenderDialogs_Returns}
 *
 * @since 2.4.6
 */
const renderDialogs = (dialogs: Tests_Web_UseDialogFocus_RenderDialogs_Dialogs): Tests_Web_UseDialogFocus_RenderDialogs_Returns => {
  renderPage(createElement(Fragment, null, ...dialogs.map((dialog) => createElement(TestDialog, {
    key: dialog['label'],
    label: dialog['label'],
    modal: dialog['modal'],
  }))));

  return;
};

/**
 * Use Dialog Focus - Button Named.
 *
 * Finds a rendered button by its text, so a test can put focus on it or
 * check that the trap moved focus there.
 *
 * @param {Tests_Web_UseDialogFocus_ButtonNamed_Label} label - Label.
 *
 * @returns {Tests_Web_UseDialogFocus_ButtonNamed_Returns}
 *
 * @since 2.4.6
 */
const buttonNamed = (label: Tests_Web_UseDialogFocus_ButtonNamed_Label): Tests_Web_UseDialogFocus_ButtonNamed_Returns => {
  const button: Tests_Web_UseDialogFocus_ButtonNamed_Button = [...document.querySelectorAll<HTMLButtonElement>('button')].find((candidate) => candidate.textContent === label);

  if (button === undefined) {
    throw new Error(`No button named "${label}".`);
  }

  return button;
};

/**
 * Use Dialog Focus - Focused Label.
 *
 * Names what has focus: a button's text, a dialog's label, or "page" when
 * focus is on the page body, outside every dialog.
 *
 * @returns {Tests_Web_UseDialogFocus_FocusedLabel_Returns}
 *
 * @since 2.4.6
 */
const focusedLabel = (): Tests_Web_UseDialogFocus_FocusedLabel_Returns => {
  const active: Tests_Web_UseDialogFocus_FocusedLabel_Active = document.activeElement;

  if (active === null || active === document.body) {
    return 'page';
  }

  const name: Tests_Web_UseDialogFocus_FocusedLabel_Name = active.getAttribute('aria-label');

  if (name !== null) {
    return name;
  }

  return active.textContent ?? '';
};

/**
 * Use Dialog Focus - Move Focus To Page.
 *
 * Takes focus off whatever holds it, the way a click on the page behind the
 * dialogs does, so the next Tab starts from outside every dialog.
 *
 * @returns {Tests_Web_UseDialogFocus_MoveFocusToPage_Returns}
 *
 * @since 2.4.6
 */
const moveFocusToPage = (): Tests_Web_UseDialogFocus_MoveFocusToPage_Returns => {
  const active: Tests_Web_UseDialogFocus_MoveFocusToPage_Active = document.activeElement;

  if (active instanceof HTMLElement) {
    active.blur();
  }

  return;
};

/**
 * Use Dialog Focus - Press Tab.
 *
 * Sends Tab, or Shift+Tab, from the focused element the way a keyboard does,
 * so the trap listening on the document can handle it.
 *
 * @param {Tests_Web_UseDialogFocus_PressTab_Backwards} backwards - Backwards.
 *
 * @returns {Tests_Web_UseDialogFocus_PressTab_Returns}
 *
 * @since 2.4.6
 */
const pressTab = (backwards: Tests_Web_UseDialogFocus_PressTab_Backwards): Tests_Web_UseDialogFocus_PressTab_Returns => {
  const target: Tests_Web_UseDialogFocus_PressTab_Target = document.activeElement ?? document.body;
  const event: Tests_Web_UseDialogFocus_PressTab_Event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    key: 'Tab',
    shiftKey: backwards,
  });

  target.dispatchEvent(event);

  return;
};

/**
 * Use Dialog Focus - Next Trapped Focus Index.
 *
 * Checks that Tab and Shift+Tab wrap around inside an open dialog, that
 * focus resting on the dialog itself or outside it moves to its first or last
 * control, and that focus on any other control inside it is left alone.
 *
 * @since 2.4.6
 */
describe('nextTrappedFocusIndex', () => {
  it('wraps Tab and Shift+Tab inside the dialog', () => {
    expect(nextTrappedFocusIndex(3, 2, false, false)).toBe(0);

    expect(nextTrappedFocusIndex(3, 0, true, false)).toBe(2);

    expect(nextTrappedFocusIndex(3, 1, false, false)).toBeUndefined();

    expect(nextTrappedFocusIndex(3, 1, true, false)).toBeUndefined();

    expect(nextTrappedFocusIndex(3, -1, false, false)).toBe(0);

    expect(nextTrappedFocusIndex(3, -1, true, false)).toBe(2);

    expect(nextTrappedFocusIndex(1, 0, false, false)).toBe(0);

    expect(nextTrappedFocusIndex(0, -1, false, false)).toBe(-1);

    return;
  });

  it('lets Tab move on from a control inside the dialog that the trap does not list', () => {
    expect(nextTrappedFocusIndex(3, -1, false, true)).toBeUndefined();

    expect(nextTrappedFocusIndex(3, -1, true, true)).toBeUndefined();

    expect(nextTrappedFocusIndex(3, 2, false, true)).toBe(0);

    return;
  });

  return;
});

/**
 * Use Dialog Focus - Trap Owns Focus.
 *
 * Checks which open dialog's trap acts on Tab: the one focus is in, or, when
 * focus has left every dialog, only the topmost one, which pulls it back.
 *
 * @since 2.4.6
 */
describe('trapOwnsFocus', () => {
  it('lets only the dialog holding focus, or the topmost one, move it', () => {
    const lower: Tests_Web_UseDialogFocus_TrapOwnsFocus_LetsOnlyTheDialogHoldingFocusOrTheTopmostOneMoveIt_Lower = {};
    const upper: Tests_Web_UseDialogFocus_TrapOwnsFocus_LetsOnlyTheDialogHoldingFocusOrTheTopmostOneMoveIt_Upper = {};

    expect(trapOwnsFocus(upper, upper, upper)).toBe(true);

    expect(trapOwnsFocus(lower, upper, upper)).toBe(false);

    expect(trapOwnsFocus(upper, null, upper)).toBe(true);

    expect(trapOwnsFocus(lower, null, upper)).toBe(false);

    expect(trapOwnsFocus(lower, lower, upper)).toBe(true);

    return;
  });

  return;
});

/**
 * Use Dialog Focus - Use Dialog Focus.
 *
 * Renders stacked dialogs into a real in-memory page and presses Tab, to check
 * that the topmost open dialog wins even without aria-modal, as on the phone.
 *
 * @since 2.4.6
 */
describe('useDialogFocus', () => {
  afterEach(() => {
    for (const root of mountedRoots.splice(0)) {
      act(() => {
        root.unmount();

        return;
      });
    }

    document.body.replaceChildren();

    return;
  });

  afterAll(async () => {
    await happyWindow.happyDOM.close();

    vi.unstubAllGlobals();

    return;
  });

  it('pulls focus from the page into the topmost dialog, even one without aria-modal', () => {
    renderDialogs([
      {
        label: 'Confirm',
        modal: true,
      },
      {
        label: 'More',
        modal: false,
      },
    ]);

    moveFocusToPage();

    expect(focusedLabel()).toBe('page');

    pressTab(false);

    expect(focusedLabel()).toBe('More first');

    moveFocusToPage();

    pressTab(true);

    expect(focusedLabel()).toBe('More last');

    return;
  });

  it('keeps Tab inside the dialog that holds focus while another is on top', () => {
    renderDialogs([
      {
        label: 'Confirm',
        modal: true,
      },
      {
        label: 'More',
        modal: false,
      },
    ]);

    buttonNamed('Confirm last').focus();

    pressTab(false);

    expect(focusedLabel()).toBe('Confirm first');

    buttonNamed('More first').focus();

    pressTab(true);

    expect(focusedLabel()).toBe('More last');

    return;
  });

  it('opens on the marked control, or on the first action while the marked one is disabled', () => {
    renderPage(createElement(WizardDialog, { nextDisabled: false }));

    expect(focusedLabel()).toBe('Next');

    renderPage(createElement(Fragment));

    renderPage(createElement(WizardDialog, { nextDisabled: true }));

    expect(focusedLabel()).toBe('Back');

    return;
  });

  it('hands the trap back to the dialog below once the top one closes', () => {
    renderDialogs([
      {
        label: 'Confirm',
        modal: true,
      },
      {
        label: 'More',
        modal: false,
      },
    ]);

    renderDialogs([{
      label: 'Confirm',
      modal: true,
    }]);

    moveFocusToPage();

    pressTab(false);

    expect(focusedLabel()).toBe('Confirm first');

    renderDialogs([]);

    moveFocusToPage();

    pressTab(false);

    expect(focusedLabel()).toBe('page');

    return;
  });

  it('skips disabled and hidden fields so initial focus lands on the first enabled field', () => {
    renderPage(createElement(DisabledSelectDialog));

    expect(focusedLabel()).toBe('Name');

    return;
  });

  it('focuses the dialog element itself when no control inside matches', () => {
    renderPage(createElement(EmptyDialog));

    expect(focusedLabel()).toBe('Empty dialog');

    return;
  });

  it('does not leak registry entries or break trapping under StrictMode double-mount', () => {
    renderPage(createElement(
      StrictMode,
      null,
      createElement(TestDialog, {
        label: 'Strict',
        modal: true,
      }),
    ));

    buttonNamed('Strict last').focus();

    pressTab(false);

    expect(focusedLabel()).toBe('Strict first');

    renderPage(createElement(Fragment));

    moveFocusToPage();

    pressTab(false);

    expect(focusedLabel()).toBe('page');

    return;
  });

  it('restores focus to the opener on close under StrictMode when an inner heading takes focus', () => {
    renderPage(createElement(StrictMode, null, createElement(StrictModeSheetPage, { open: false })));

    const openerButton: Tests_Web_UseDialogFocus_UseDialogFocus_RestoresFocusToTheOpenerOnCloseUnderStrictModeWhenAnInnerHeadingTakesFocus_OpenerButton = buttonNamed('More');

    openerButton.focus();

    renderPage(createElement(StrictMode, null, createElement(StrictModeSheetPage, { open: true })));

    renderPage(createElement(StrictMode, null, createElement(StrictModeSheetPage, { open: false })));

    expect(document.activeElement).toBe(openerButton);

    return;
  });

  it('returns focus to the opener or falls back to the page heading when unavailable', () => {
    renderPage(createElement(OpenerPage, { open: false }));

    buttonNamed('Update').focus();

    renderPage(createElement(OpenerPage, { open: true }));

    renderPage(createElement(OpenerPage, { open: false }));

    expect(focusedLabel()).toBe('Update');

    buttonNamed('Update').focus();

    renderPage(createElement(OpenerPage, { open: true }));

    renderPage(createElement(OpenerPage, {
      open: false,
      openerDisabled: true,
    }));

    expect(focusedLabel()).toBe('Torrents');

    renderPage(createElement(OpenerPage, { open: false }));

    buttonNamed('Update').focus();

    renderPage(createElement(OpenerPage, { open: true }));

    renderPage(createElement(OpenerPage, {
      open: false,
      openerRemoved: true,
    }));

    expect(focusedLabel()).toBe('Torrents');

    renderPage(createElement(OpenerPage, { open: false }));

    buttonNamed('Update').focus();

    renderPage(createElement(OpenerPage, { open: true }));

    const heading: Tests_Web_UseDialogFocus_UseDialogFocus_ReturnsFocusToTheOpenerOrFallsBackToThePageHeadingWhenUnavailable_Heading = document.querySelector('h2');

    if (heading !== null) {
      heading.focus();
    }

    renderPage(createElement(OpenerPage, {
      open: false,
      openerRemoved: true,
    }));

    expect(focusedLabel()).toBe('Section heading');

    return;
  });

  it('keeps focus inside a nested dialog and restores to the outer opener on close', () => {
    renderPage(createElement(NestedDialogs, { innerOpen: false }));

    buttonNamed('Open inner').focus();

    renderPage(createElement(NestedDialogs, { innerOpen: true }));

    buttonNamed('Inner last').focus();

    pressTab(false);

    expect(focusedLabel()).toBe('Inner first');

    renderPage(createElement(NestedDialogs, { innerOpen: false }));

    expect(focusedLabel()).toBe('Open inner');

    return;
  });

  it('wraps Shift+Tab to the last control when focus starts on a non-tabbable heading before the first control', () => {
    renderPage(createElement(NonTabbableBoundaryDialog));

    const heading: Tests_Web_UseDialogFocus_UseDialogFocus_WrapsShiftTabToTheLastControlWhenFocusStartsOnANonTabbableHeadingBeforeTheFirstControl_Heading = document.querySelector('h2');

    if (heading !== null) {
      heading.focus();
    }

    expect(focusedLabel()).toBe('More');

    pressTab(true);

    expect(focusedLabel()).toBe('Sheet last');

    return;
  });

  it('wraps Tab to the first control when focus is on a non-tabbable element after the last control', () => {
    renderPage(createElement(NonTabbableBoundaryDialog));

    const footerNote: Tests_Web_UseDialogFocus_UseDialogFocus_WrapsTabToTheFirstControlWhenFocusIsOnANonTabbableElementAfterTheLastControl_FooterNote = document.querySelector('p');

    if (footerNote !== null) {
      footerNote.focus();
    }

    expect(focusedLabel()).toBe('Footer note');

    pressTab(false);

    expect(focusedLabel()).toBe('Sheet first');

    return;
  });

  return;
});
