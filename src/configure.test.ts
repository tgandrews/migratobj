import { describe, it, expect } from 'vitest';
import { defineMigrator } from './configure.js';

type V1 = { version: 'v1'; name: string };
type V2 = { version: 'v2'; name: string; age: number };
type V3 = { version: 'v3'; fullName: string; age: number };

type TypeMap = { v1: V1; v2: V2; v3: V3 };

const { migrate } = defineMigrator<TypeMap>()({
  versions: ['v1', 'v2', 'v3'] as const,
  getVersion: (obj) => (obj as { version: string }).version as 'v1' | 'v2' | 'v3',
  migrations: {
    'v1->v2': (obj) => ({ ...obj, version: 'v2' as const, age: 0 }),
    'v2->v3': (obj) => ({ version: 'v3' as const, fullName: obj.name, age: obj.age }),
  },
});

describe('migrate', () => {
  it('returns latest-version object unchanged (no-op)', () => {
    const v3: V3 = { version: 'v3', fullName: 'Alice', age: 30 };
    const result = migrate(v3);
    expect(result).toEqual(v3);
  });

  it('migrates one version behind (v2 -> v3)', () => {
    const v2: V2 = { version: 'v2', name: 'Bob', age: 25 };
    const result = migrate(v2);
    expect(result).toEqual({ version: 'v3', fullName: 'Bob', age: 25 });
  });

  it('migrates two versions behind (v1 -> v2 -> v3)', () => {
    const v1: V1 = { version: 'v1', name: 'Carol' };
    const result = migrate(v1);
    expect(result).toEqual({ version: 'v3', fullName: 'Carol', age: 0 });
  });

  it('correctly threads data through each migration step', () => {
    const v1: V1 = { version: 'v1', name: 'Dave' };
    const result = migrate(v1);
    expect(result.fullName).toBe('Dave');
    expect(result.age).toBe(0);
    expect(result.version).toBe('v3');
  });

  it('throws with a clear message for an unknown version', () => {
    const badObj = { version: 'v99' };
    expect(() => migrate(badObj as unknown as V1)).toThrowError('Unknown version: "v99"');
  });
});
