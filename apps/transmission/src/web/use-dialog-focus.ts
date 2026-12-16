import {
  useEffect,
  useRef,
} from 'react';

import type {
  Web_UseDialogFocus_ActionSelector,
  Web_UseDialogFocus_FieldSelector,
  Web_UseDialogFocus_FocusableSelector,
  Web_UseDialogFocus_InitialFocusSelector,
  Web_UseDialogFocus_NextTrappedFocusIndex_ActiveIndex,
  Web_UseDialogFocus_NextTrappedFocusIndex_Backwards,
  Web_UseDialogFocus_NextTrappedFocusIndex_Count,
  Web_UseDialogFocus_NextTrappedFocusIndex_FocusInside,
  Web_UseDialogFocus_NextTrappedFocusIndex_Returns,
  Web_UseDialogFocus_OpenTrappedDialogs,
  Web_UseDialogFocus_TrapOwnsFocus_Dialog,
  Web_UseDialogFocus_TrapOwnsFocus_FocusOwner,
  Web_UseDialogFocus_TrapOwnsFocus_Returns,
  Web_UseDialogFocus_TrapOwnsFocus_Topmost,
  Web_UseDialogFocus_UseDialogFocus_Action,
  Web_UseDialogFocus_UseDialogFocus_Active,
  Web_UseDialogFocus_UseDialogFocus_CurrentActive,
  Web_UseDialogFocus_UseDialogFocus_Dialog,
  Web_UseDialogFocus_UseDialogFocus_DialogNode,
  Web_UseDialogFocus_UseDialogFocus_DialogRef,
  Web_UseDialogFocus_UseDialogFocus_Field,
  Web_UseDialogFocus_UseDialogFocus_FocusKey,
  Web_UseDialogFocus_UseDialogFocus_FocusMovedElsewhere,
  Web_UseDialogFocus_UseDialogFocus_InitialTarget,
  Web_UseDialogFocus_UseDialogFocus_Open,
  Web_UseDialogFocus_UseDialogFocus_Opener,
  Web_UseDialogFocus_UseDialogFocus_OpenerRef,
  Web_UseDialogFocus_UseDialogFocus_PageHeading,
  Web_UseDialogFocus_UseDialogFocus_RegisteredIndex,
  Web_UseDialogFocus_UseDialogFocus_Returns,
  Web_UseDialogFocus_UseDialogFocus_TrapTab,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_ActiveElement,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_ActiveIndex,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_Dialog,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_Event,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_FirstFocusable,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_Focusables,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusInside,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusOwner,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusOwnerRef,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_LastFocusable,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_NextIndex,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_Returns,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_Topmost,
  Web_UseDialogFocus_UseDialogFocus_TrapTab_TopmostRef,
} from '@/types/web/use-dialog-focus.d.ts';

/**
 * Use Dialog Focus - Initial Focus Selector.
 *
 * Marks the control a dialog wants focused when it opens or changes step.
 * Put data-dialog-initial-focus on it; while it is disabled, fields go first.
 *
 * @since 2.4.6
 */
const initialFocusSelector: Web_UseDialogFocus_InitialFocusSelector = '[data-dialog-initial-focus]:not(:disabled)';

/**
 * Use Dialog Focus - Field Selector.
 *
 * Matches the text fields focused when no control is marked, so a form
 * dialog opens ready to type; checkboxes and read-only fields are skipped.
 *
 * @since 2.4.6
 */
const fieldSelector: Web_UseDialogFocus_FieldSelector = 'input:not([type="checkbox"]):not([type="hidden"]):not([readonly]):not(:disabled), select:not(:disabled), textarea:not([readonly]):not(:disabled)';

/**
 * Use Dialog Focus - Action Selector.
 *
 * Matches the dialog's footer buttons, which must sit in a .dialog-actions
 * element; the first enabled one gets focus when there is no field either.
 *
 * @since 2.4.6
 */
const actionSelector: Web_UseDialogFocus_ActionSelector = '.dialog-actions button:not(:disabled)';

/**
 * Use Dialog Focus - Focusable Selector.
 *
 * Matches the controls Tab can reach inside a dialog, so the focus trap
 * knows which one comes first and which comes last.
 *
 * @since 2.4.6
 */
const focusableSelector: Web_UseDialogFocus_FocusableSelector = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Use Dialog Focus - Open Trapped Dialogs.
 *
 * Lists every open dialog using the hook, oldest first, so the last is on top.
 * Markup such as aria-modal plays no part; each dialog adds itself on open
 * and removes itself on close, so the phone More sheet counts like any other.
 *
 * @since 2.4.6
 */
const openTrappedDialogs: Web_UseDialogFocus_OpenTrappedDialogs = [];

/**
 * Use Dialog Focus - Next Trapped Focus Index.
 *
 * Picks where Tab goes when it would leave the dialog, wrapping at either end.
 * Focus on a control inside the dialog that isn't listed moves on as usual.
 * Undefined lets the browser move focus; -1 means nothing in it can be focused.
 *
 * @param {Web_UseDialogFocus_NextTrappedFocusIndex_Count}       count       - Count.
 * @param {Web_UseDialogFocus_NextTrappedFocusIndex_ActiveIndex} activeIndex - Active index.
 * @param {Web_UseDialogFocus_NextTrappedFocusIndex_Backwards}   backwards   - Backwards.
 * @param {Web_UseDialogFocus_NextTrappedFocusIndex_FocusInside} focusInside - Focus inside.
 *
 * @returns {Web_UseDialogFocus_NextTrappedFocusIndex_Returns}
 *
 * @since 2.4.6
 */
export const nextTrappedFocusIndex = (count: Web_UseDialogFocus_NextTrappedFocusIndex_Count, activeIndex: Web_UseDialogFocus_NextTrappedFocusIndex_ActiveIndex, backwards: Web_UseDialogFocus_NextTrappedFocusIndex_Backwards, focusInside: Web_UseDialogFocus_NextTrappedFocusIndex_FocusInside): Web_UseDialogFocus_NextTrappedFocusIndex_Returns => {
  if (count === 0) {
    return -1;
  }

  if (activeIndex === -1 && focusInside === true) {
    return undefined;
  }

  if (activeIndex === -1) {
    return (backwards === true) ? count - 1 : 0;
  }

  if (backwards === true && activeIndex === 0) {
    return count - 1;
  }

  if (backwards === false && activeIndex === count - 1) {
    return 0;
  }

  return undefined;
};

/**
 * Use Dialog Focus - Trap Owns Focus.
 *
 * Decides whether a dialog's trap handles Tab. The dialog focus is in owns it;
 * when focus has left every dialog, only the topmost open one pulls it back,
 * so a dialog behind another never takes focus from it.
 *
 * @param {Web_UseDialogFocus_TrapOwnsFocus_Dialog}     dialog     - Dialog.
 * @param {Web_UseDialogFocus_TrapOwnsFocus_FocusOwner} focusOwner - Focus owner.
 * @param {Web_UseDialogFocus_TrapOwnsFocus_Topmost}    topmost    - Topmost.
 *
 * @returns {Web_UseDialogFocus_TrapOwnsFocus_Returns}
 *
 * @since 2.4.6
 */
export const trapOwnsFocus = (dialog: Web_UseDialogFocus_TrapOwnsFocus_Dialog, focusOwner: Web_UseDialogFocus_TrapOwnsFocus_FocusOwner, topmost: Web_UseDialogFocus_TrapOwnsFocus_Topmost): Web_UseDialogFocus_TrapOwnsFocus_Returns => {
  if (focusOwner === null) {
    return topmost === dialog;
  }

  return focusOwner === dialog;
};

/**
 * Use Dialog Focus - Use Dialog Focus.
 *
 * Put the returned ref on the dialog element. Focus moves in on open or a new
 * focusKey (see the selectors above), Tab stays in the topmost open dialog or
 * the one holding focus, and focus goes back to the opener on close.
 *
 * @param {Web_UseDialogFocus_UseDialogFocus_Open}     open     - Open.
 * @param {Web_UseDialogFocus_UseDialogFocus_FocusKey} focusKey - Focus key.
 *
 * @returns {Web_UseDialogFocus_UseDialogFocus_Returns}
 *
 * @since 2.0.0
 */
export const useDialogFocus = (open: Web_UseDialogFocus_UseDialogFocus_Open, focusKey: Web_UseDialogFocus_UseDialogFocus_FocusKey = ''): Web_UseDialogFocus_UseDialogFocus_Returns => {
  const dialogRef: Web_UseDialogFocus_UseDialogFocus_DialogRef = useRef<HTMLElement | null>(null);
  const openerRef: Web_UseDialogFocus_UseDialogFocus_OpenerRef = useRef<Element | null>(null);

  useEffect(() => {
    if (open === false) {
      openerRef.current = null;

      return undefined;
    }

    const dialogNode: Web_UseDialogFocus_UseDialogFocus_DialogNode = dialogRef.current;
    const currentActive: Web_UseDialogFocus_UseDialogFocus_CurrentActive = document.activeElement;

    if (dialogNode === null || dialogNode.contains(currentActive) === false) {
      openerRef.current = currentActive;
    }

    return () => {
      const active: Web_UseDialogFocus_UseDialogFocus_Active = document.activeElement;
      const focusMovedElsewhere: Web_UseDialogFocus_UseDialogFocus_FocusMovedElsewhere = (
        active instanceof HTMLElement
        && active !== document.body
        && active !== document.documentElement
        && (
          dialogNode === null
          || dialogNode.contains(active) === false
        )
      );

      if (focusMovedElsewhere === true) {
        return;
      }

      const opener: Web_UseDialogFocus_UseDialogFocus_Opener = openerRef.current;

      if (
        opener instanceof HTMLElement
        && opener.isConnected === true
        && opener.matches(':disabled') === false
      ) {
        opener.focus();

        return;
      }

      const pageHeading: Web_UseDialogFocus_UseDialogFocus_PageHeading = document.querySelector<HTMLElement>('h1');

      if (pageHeading !== null) {
        if (pageHeading.hasAttribute('tabindex') === false) {
          pageHeading.setAttribute('tabindex', '-1');
        }

        pageHeading.focus();
      }

      return;
    };
  }, [open]);

  useEffect(() => {
    const dialog: Web_UseDialogFocus_UseDialogFocus_Dialog = dialogRef.current;

    if (open === false || dialog === null) {
      return;
    }

    const initialTarget: Web_UseDialogFocus_UseDialogFocus_InitialTarget = dialog.querySelector<HTMLElement>(initialFocusSelector);
    const field: Web_UseDialogFocus_UseDialogFocus_Field = dialog.querySelector<HTMLElement>(fieldSelector);
    const action: Web_UseDialogFocus_UseDialogFocus_Action = dialog.querySelector<HTMLElement>(actionSelector);

    (
      initialTarget
      ?? field
      ?? action
      ?? dialog
    ).focus();

    return;
  }, [
    focusKey,
    open,
  ]);

  useEffect(() => {
    if (open === false) {
      return undefined;
    }

    /**
     * Use Dialog Focus - Trap Tab.
     *
     * Keeps Tab and Shift+Tab inside the open dialog. Listening on the document
     * also catches Tab after focus has left it, such as when a step replaced the
     * focused control, and pulls focus back in; other dialogs keep their own.
     *
     * @param {Web_UseDialogFocus_UseDialogFocus_TrapTab_Event} event - Event.
     *
     * @returns {Web_UseDialogFocus_UseDialogFocus_TrapTab_Returns}
     *
     * @since 2.4.6
     */
    const trapTab: Web_UseDialogFocus_UseDialogFocus_TrapTab = (event: Web_UseDialogFocus_UseDialogFocus_TrapTab_Event): Web_UseDialogFocus_UseDialogFocus_TrapTab_Returns => {
      if (event.key !== 'Tab' || event.defaultPrevented === true) {
        return;
      }

      const dialog: Web_UseDialogFocus_UseDialogFocus_TrapTab_Dialog = dialogRef.current;

      if (dialog === null) {
        return;
      }

      const focusOwnerRef: Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusOwnerRef = [...openTrappedDialogs].reverse().find((candidate) => candidate.current !== null && candidate.current.contains(document.activeElement) === true);
      const focusOwner: Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusOwner = (focusOwnerRef === undefined) ? null : focusOwnerRef.current;
      const topmostRef: Web_UseDialogFocus_UseDialogFocus_TrapTab_TopmostRef = [...openTrappedDialogs].reverse().find((candidate) => candidate.current !== null);
      const topmost: Web_UseDialogFocus_UseDialogFocus_TrapTab_Topmost = (topmostRef === undefined) ? null : topmostRef.current;

      if (trapOwnsFocus(dialog, focusOwner, topmost) === false) {
        return;
      }

      const focusables: Web_UseDialogFocus_UseDialogFocus_TrapTab_Focusables = [...dialog.querySelectorAll<HTMLElement>(focusableSelector)].filter((candidate) => candidate.getClientRects().length > 0);
      const activeElement: Web_UseDialogFocus_UseDialogFocus_TrapTab_ActiveElement = document.activeElement;
      const activeIndex: Web_UseDialogFocus_UseDialogFocus_TrapTab_ActiveIndex = focusables.findIndex((candidate) => candidate === activeElement);
      const focusInside: Web_UseDialogFocus_UseDialogFocus_TrapTab_FocusInside = activeElement !== dialog && dialog.contains(activeElement) === true;
      let nextIndex: Web_UseDialogFocus_UseDialogFocus_TrapTab_NextIndex = nextTrappedFocusIndex(focusables.length, activeIndex, event.shiftKey, focusInside);

      if (
        nextIndex === undefined
        && activeIndex === -1
        && focusInside === true
        && activeElement !== null
      ) {
        const firstFocusable: Web_UseDialogFocus_UseDialogFocus_TrapTab_FirstFocusable = focusables[0];
        const lastFocusable: Web_UseDialogFocus_UseDialogFocus_TrapTab_LastFocusable = focusables[focusables.length - 1];

        if (
          event.shiftKey === true
          && firstFocusable !== undefined
          && Math.floor(activeElement.compareDocumentPosition(firstFocusable) / Node.DOCUMENT_POSITION_FOLLOWING) % 2 === 1
        ) {
          nextIndex = focusables.length - 1;
        } else if (
          event.shiftKey === false
          && lastFocusable !== undefined
          && Math.floor(lastFocusable.compareDocumentPosition(activeElement) / Node.DOCUMENT_POSITION_FOLLOWING) % 2 === 1
        ) {
          nextIndex = 0;
        }
      }

      if (nextIndex === undefined) {
        return;
      }

      event.preventDefault();

      (focusables[nextIndex] ?? dialog).focus();

      return;
    };

    openTrappedDialogs.push(dialogRef);

    document.addEventListener('keydown', trapTab);

    return () => {
      const registeredIndex: Web_UseDialogFocus_UseDialogFocus_RegisteredIndex = openTrappedDialogs.lastIndexOf(dialogRef);

      if (registeredIndex !== -1) {
        openTrappedDialogs.splice(registeredIndex, 1);
      }

      document.removeEventListener('keydown', trapTab);

      return;
    };
  }, [open]);

  return dialogRef;
};
