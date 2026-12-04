import { describe, expect, it } from 'vitest';
import { methodSessions } from './method-sessions.js';

describe('methodSessions', () => {
  it('splits a method where it waits, keeping each wait with the session before it', () => {
    const method = ['1. Mix flour and water', '2. Knead [wait 12h]', '3. Shape', '4. Proof [wait 1h 30m]', '5. Bake'].join('\n');
    expect(methodSessions(method)).toEqual([
      { steps: ['Mix flour and water', 'Knead'], waitAfterMinutes: 720 },
      { steps: ['Shape', 'Proof'], waitAfterMinutes: 90 },
      { steps: ['Bake'], waitAfterMinutes: 0 },
    ]);
  });

  it('keeps a wait after the last step, as the recipe rests before it is used', () => {
    expect(methodSessions('Cook the custard\nChill [čekaj 4h]')).toEqual([{ steps: ['Cook the custard', 'Chill'], waitAfterMinutes: 240 }]);
  });

  it('adds a wait on a line of its own to the wait before it', () => {
    expect(methodSessions('Marinate [wait 2h]\n[wait 1h]\nGrill')).toEqual([
      { steps: ['Marinate'], waitAfterMinutes: 180 },
      { steps: ['Grill'], waitAfterMinutes: 0 },
    ]);
  });

  it('leaves photos out of the steps', () => {
    expect(methodSessions('Fold the dough ![](image:0b6f3c1e-7a3d-4e0a-9d7e-2f3c4b5a6d7e)')[0]?.steps).toEqual(['Fold the dough']);
  });

  it('is one session without steps for an empty method', () => {
    expect(methodSessions('  \n')).toEqual([{ steps: [], waitAfterMinutes: 0 }]);
  });
});
