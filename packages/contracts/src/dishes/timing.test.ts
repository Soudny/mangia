import { describe, expect, it } from 'vitest';
import { durationText, methodWaitMinutes, parseDuration, splitWait, startAhead, waitToken } from './timing.js';

describe('parseDuration', () => {
  it('reads days, hours and minutes, and plain minutes', () => {
    expect(parseDuration('1d 2h 30m')).toBe(24 * 60 + 150);
    expect(parseDuration('12h')).toBe(720);
    expect(parseDuration('1,5h')).toBe(90);
    expect(parseDuration('45 min')).toBe(45);
    expect(parseDuration('20')).toBe(20);
  });

  it('is null for anything else', () => {
    expect(parseDuration('')).toBeNull();
    expect(parseDuration('overnight')).toBeNull();
    expect(parseDuration('0h')).toBeNull();
  });
});

describe('wait tokens', () => {
  it('writes a wait the way it is read back', () => {
    expect(durationText(24 * 60 + 90)).toBe('1d 1h 30m');
    expect(waitToken(720)).toBe('[wait 12h]');
    expect(waitToken(90, 'hr')).toBe('[čekaj 1h 30m]');
  });

  it('takes a step’s wait out of its text, in either language', () => {
    expect(splitWait('Knead the dough. [wait 1h] ![](image:x)')).toEqual({ text: 'Knead the dough. ![](image:x)', waitMinutes: 60 });
    expect(splitWait('Ostavi preko noći [čekaj 12h]')).toEqual({ text: 'Ostavi preko noći', waitMinutes: 720 });
    expect(splitWait('Rest [for a while]')).toEqual({ text: 'Rest [for a while]', waitMinutes: 0 });
  });

  it('adds up the waits of a method', () => {
    expect(methodWaitMinutes('1. Mix. [wait 30m]\n2. Knead. [wait 2h]\n3. Bake.')).toBe(150);
  });
});

describe('startAhead', () => {
  it('starts on the day for short leads and days ahead for long ones', () => {
    expect(startAhead(0)).toBeNull();
    expect(startAhead(180)).toEqual({ kind: 'sameDay', minutes: 180 });
    expect(startAhead(720)).toEqual({ kind: 'days', days: 1 });
    expect(startAhead(26 * 60)).toEqual({ kind: 'days', days: 1 });
    expect(startAhead(33 * 60)).toEqual({ kind: 'days', days: 2 });
  });
});
