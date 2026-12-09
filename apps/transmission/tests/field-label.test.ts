import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import type {
  Tests_Web_FieldLabel_FieldLabelModule,
  Tests_Web_FieldLabel_HintStart,
  Tests_Web_FieldLabel_Markup,
  Tests_Web_FieldLabel_Plain,
} from '../src/types/tests/web/field-label.test.d.ts';

describe('field labels', () => {
  it('names the control by its label and describes it by its hints', async () => {
    const fieldLabelModule: Tests_Web_FieldLabel_FieldLabelModule = await vi.importActual<Tests_Web_FieldLabel_FieldLabelModule>('../src/web/field-label.tsx');
    const markup: Tests_Web_FieldLabel_Markup = renderToStaticMarkup(createElement(
      fieldLabelModule['FieldLabel'],
      {},
      createElement('span', { key: 'label' }, 'Username'),
      createElement('input', {
        'aria-describedby': 'shared-help',
        'key': 'control',
        'type': 'text',
      }),
      createElement('small', { key: 'hint' }, 'Use letters and numbers.'),
      createElement('p', {
        id: 'username-error',
        key: 'error',
      }, 'Enter a username.'),
      'loose text',
    ));
    const labelId: Tests_Web_FieldLabel_Markup = markup.slice(markup.indexOf('<span id="') + '<span id="'.length, markup.indexOf('">Username'));
    const hintStart: Tests_Web_FieldLabel_HintStart = markup.indexOf('<small id="') + '<small id="'.length;
    const hintId: Tests_Web_FieldLabel_Markup = markup.slice(hintStart, markup.indexOf('"', hintStart));

    expect(markup.startsWith('<label class="field">')).toBe(true);

    expect(labelId).not.toBe('');

    expect(hintId).toContain('-description-');

    expect(markup).toContain(`aria-describedby="shared-help ${hintId} username-error"`);

    expect(markup).toContain(`aria-labelledby="${labelId}"`);

    expect(markup).toContain('loose text');

    return;
  });

  it('keeps names set elsewhere and plain labels without a control', async () => {
    const fieldLabelModule: Tests_Web_FieldLabel_FieldLabelModule = await vi.importActual<Tests_Web_FieldLabel_FieldLabelModule>('../src/web/field-label.tsx');
    const markup: Tests_Web_FieldLabel_Markup = renderToStaticMarkup(createElement(
      fieldLabelModule['FieldLabel'],
      { className: 'field compact' },
      createElement('span', {
        id: 'speed-label',
        key: 'label',
      }, 'Speed'),
      createElement('select', {
        'aria-label': 'Download speed',
        'key': 'control',
      }),
    ));
    const plain: Tests_Web_FieldLabel_Plain = renderToStaticMarkup(createElement(
      fieldLabelModule['FieldLabel'],
      {},
      createElement('span', { key: 'label' }, 'Theme'),
      createElement('button', {
        key: 'control',
        type: 'button',
      }, 'Dark'),
    ));

    expect(markup).toContain('<label class="field compact"><span id="speed-label">Speed</span>');

    expect(markup).not.toContain('aria-labelledby');

    expect(markup).not.toContain('aria-describedby');

    expect(plain).toBe('<label class="field"><span>Theme</span><button type="button">Dark</button></label>');

    return;
  });

  return;
});
