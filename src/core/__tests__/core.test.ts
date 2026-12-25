import { describe, expect, it } from 'vitest';
import { hashLocalPin, verifyLocalPin } from '../crypto/pin';
import { readLegacyV66Data } from '../storage/migrateV66';
import { clampGeometry } from '../store/useWindowStore';

function mockStorage(initial: Record<string, string>): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => Array.from(map.keys())[i] ?? null,
    removeItem: (k) => { map.delete(k); },
    setItem: (k, v) => { map.set(k, v); },
  };
}

describe('Infinity S 7.0 Core', () => {
  it('migrates v6.6 data non-destructively without deleting legacy keys', () => {
    const store = mockStorage({
      infinityCurrentUser: 'owner',
      infinityUsers: JSON.stringify([{ id: 'owner', name: 'محي الدين' }]),
      infinityUserData: JSON.stringify({
        owner: {
          files: [{ name: 'test.txt', content: 'مرحبا' }],
          notes: 'ملاحظة قديمة',
          theme: 'light',
          accent: '#b58aff',
          pinned: ['files', 'settings', 'unknown-app'],
          notifications: ['إشعار 1'],
        },
      }),
    });

    const result = readLegacyV66Data(store);
    expect(result.migrated).toBe(true);
    expect(result.sourceUserName).toBe('محي الدين');
    expect(result.files).toHaveLength(1);
    expect(result.files[0].name).toBe('test.txt');
    expect(result.files[0].folder).toBe('v6.6');
    expect(result.notes).toBe('ملاحظة قديمة');
    expect(result.theme).toBe('light');
    expect(result.accent).toBe('violet');
    expect(result.pinnedApps).toEqual(['files', 'settings']);
    // Confirm original v6.6 key is still intact for rollback!
    expect(store.getItem('infinityUserData')).not.toBeNull();
  });

  it('hashes and verifies temporary local PIN consistently', async () => {
    const hash = await hashLocalPin('4821');
    expect(hash).not.toBe('4821');
    expect(hash.length).toBeGreaterThan(10);
    expect(await verifyLocalPin('4821', hash)).toBe(true);
    expect(await verifyLocalPin('0000', hash)).toBe(false);
  });

  it('clamps desktop windows safely within viewport bounds', () => {
    const g = clampGeometry(-200, -100, 2000, 1500, 1000, 700);
    expect(g.x).toBeGreaterThanOrEqual(12);
    expect(g.y).toBeGreaterThanOrEqual(66);
    expect(g.w).toBeLessThanOrEqual(976);
    expect(g.h).toBeLessThanOrEqual(558);
  });
});
