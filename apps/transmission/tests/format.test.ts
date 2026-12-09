import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  formatDate as formatPlainDate,
  formatDuration as formatPlainDuration,
  formatRelative as formatPlainRelative,
  formatShortDate as formatPlainShortDate,
  keepTogether as keepPlainTogether,
} from '../src/web/format.ts';
import {
  formatBytes,
  formatDate,
  formatDuration,
  formatElapsed,
  formatPercent,
  formatRate,
  formatRatio,
  formatRelative,
  formatShortDate,
  formatTorrentStatus,
  keepTogether,
} from '../src/web/torrent-format.ts';

import type {
  Tests_Web_Format_Bytes,
  Tests_Web_Format_Duration,
  Tests_Web_Format_Formatter,
  Tests_Web_Format_Now,
  Tests_Web_Format_Seconds,
  Tests_Web_Format_Spaced,
  Tests_Web_Format_Written,
} from '../src/types/tests/web/format.test.d.ts';

describe('relative time formatting', () => {
  it('formats recent, past, and future timestamps in whole units', () => {
    const now: Tests_Web_Format_Now = Date.parse('2026-11-05T12:00:00Z');

    expect(formatRelative('2026-11-05T11:59:40Z', now)).toBe('just now');

    expect(formatRelative('2026-11-05T11:58:00Z', now)).toBe('2 minutes ago');

    expect(formatRelative('2026-11-05T10:00:00Z', now)).toBe('2 hours ago');

    expect(formatRelative('2026-11-03T12:00:00Z', now)).toBe('2 days ago');

    expect(formatRelative('2026-11-05T14:00:00Z', now)).toBe('in 2 hours');

    expect(formatRelative('2026-11-06T12:00:00Z', now)).toBe('in 24 hours');

    return;
  });

  it('falls back to a date, never, or unknown at the edges', () => {
    const now: Tests_Web_Format_Now = Date.parse('2026-11-05T12:00:00Z');

    expect(formatRelative('2026-08-01T12:00:00Z', now)).toBe(formatDate('2026-08-01T12:00:00Z'));

    expect(formatRelative(null, now)).toBe('never');

    expect(formatRelative('', now)).toBe('never');

    expect(formatRelative('soon', now)).toBe('unknown');

    expect(formatRelative(new Date().toISOString())).toBe('just now');

    return;
  });

  it('counts recent handshakes in seconds', () => {
    const now: Tests_Web_Format_Now = Date.parse('2026-11-05T12:00:00Z');

    expect(formatElapsed('2026-11-05T11:59:50Z', now)).toBe('10 seconds ago');

    expect(formatElapsed('2026-11-05T12:00:05Z', now)).toBe('now');

    expect(formatElapsed('2026-11-05T11:55:00Z', now)).toBe('5 minutes ago');

    expect(formatElapsed(undefined, now)).toBe('never');

    expect(formatElapsed('later', now)).toBe('unknown');

    expect(formatElapsed(new Date().toISOString())).toBe('now');

    return;
  });

  return;
});

describe('torrent size and speed formatting', () => {
  it('scales bytes to the largest whole unit', () => {
    const bytes: Tests_Web_Format_Bytes = 1_500_000;

    expect(formatBytes(bytes)).toBe('1.5 MB');

    expect(formatBytes(999)).toBe('999 B');

    expect(formatBytes(250_000_000_000)).toBe('250 GB');

    expect(formatBytes(5e21)).toBe('5000000 PB');

    expect(formatBytes(0)).toBe('0 B');

    expect(formatBytes(-10)).toBe('0 B');

    expect(formatBytes(Number.NaN)).toBe('0 B');

    expect(formatRate(2_000)).toBe('2.0 KB/s');

    return;
  });

  it('shows ratios, percents, and statuses', () => {
    const duration: Tests_Web_Format_Duration = formatDuration(90_061);

    expect(duration).toBe('1d 1h');

    expect(formatDuration(59.6)).toBe('60s');

    expect(formatDuration(600)).toBe('10m');

    expect(formatDuration(3_720)).toBe('1h 2m');

    expect(formatDuration(-1)).toBe('∞');

    expect(formatDuration(2_147_483_647)).toBe('∞');

    expect(formatRatio(1.5)).toBe('1.50');

    expect(formatRatio(250)).toBe('250');

    expect(formatRatio(-1)).toBe('—');

    expect(formatPercent(0.456)).toBe('46%');

    expect(formatPercent(1.2)).toBe('100%');

    expect(formatPercent(-0.5)).toBe('0%');

    expect(formatTorrentStatus(4)).toBe('Downloading');

    expect(formatTorrentStatus(6)).toBe('Seeding');

    expect(formatTorrentStatus(9)).toBe('Unknown');

    return;
  });

  it('reads dates written as seconds or as text', () => {
    const written: Tests_Web_Format_Written = Date.parse('2026-03-04T05:06:00Z') / 1000;

    expect(formatDate(written)).toBe(new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(written * 1000)));

    expect(formatShortDate('2026-03-04T05:06:00Z')).toBe(new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
    }).format(new Date('2026-03-04T05:06:00Z')));

    expect(formatShortDate(written)).toBe(formatShortDate('2026-03-04T05:06:00Z'));

    for (const missing of [
      null,
      undefined,
      0,
      '',
    ]) {
      expect(formatDate(missing)).toBe('Never');

      expect(formatShortDate(missing)).toBe('never');
    }

    expect(formatDate('not a date')).toBe('Unknown');

    expect(formatShortDate('not a date')).toBe('unknown');

    expect(keepTogether('5 minutes ago').split(String.fromCodePoint(160))).toEqual([
      '5',
      'minutes',
      'ago',
    ]);

    return;
  });

  return;
});

describe('console time formatting', () => {
  it('describes durations and past times for the console', () => {
    const seconds: Tests_Web_Format_Seconds = 42.4;
    const now: Tests_Web_Format_Now = Date.parse('2026-06-01T12:00:00Z');
    const formatter: Tests_Web_Format_Formatter = new Intl.RelativeTimeFormat(undefined, {
      numeric: 'auto',
    });

    expect(formatPlainDuration(seconds)).toBe('42s');

    expect(formatPlainDuration(310)).toBe('5m');

    expect(formatPlainDuration(11_220)).toBe('3h 7m');

    expect(formatPlainDuration(190_800)).toBe('2d 5h');

    expect(formatPlainDuration(-1)).toBe('—');

    expect(formatPlainRelative('2026-06-01T11:59:30Z', now)).toBe('just now');

    expect(formatPlainRelative('2026-06-01T11:50:00Z', now)).toBe(formatter.format(-10, 'minute'));

    expect(formatPlainRelative('2026-06-01T07:00:00Z', now)).toBe(formatter.format(-5, 'hour'));

    expect(formatPlainRelative('2026-05-29T12:00:00Z', now)).toBe(formatter.format(-3, 'day'));

    expect(formatPlainRelative('2026-01-01T12:00:00Z', now)).toBe(formatPlainDate('2026-01-01T12:00:00Z'));

    expect(formatPlainRelative(null, now)).toBe('never');

    expect(formatPlainRelative('later', now)).toBe('unknown');

    expect(formatPlainRelative(new Date().toISOString())).toBe('just now');

    return;
  });

  it('says never or unknown for missing and broken dates', () => {
    const spaced: Tests_Web_Format_Spaced = keepPlainTogether('in 5 minutes');

    expect(spaced.split(String.fromCodePoint(160))).toEqual([
      'in',
      '5',
      'minutes',
    ]);

    expect(formatPlainShortDate('2026-03-04T05:06:00Z')).toBe(formatShortDate('2026-03-04T05:06:00Z'));

    for (const missing of [
      null,
      undefined,
      '',
    ]) {
      expect(formatPlainDate(missing)).toBe('Never');

      expect(formatPlainShortDate(missing)).toBe('never');
    }

    expect(formatPlainDate('yesterday-ish')).toBe('Unknown');

    expect(formatPlainShortDate('yesterday-ish')).toBe('unknown');

    return;
  });

  return;
});
