import { describe, it, expectTypeOf } from 'vitest';
import { defineMigrator } from './configure.js';

type V1 = { version: 'v1'; name: string };
type V2 = { version: 'v2'; name: string; age: number };
type V3 = { version: 'v3'; fullName: string; age: number };

type TypeMap = { v1: V1; v2: V2; v3: V3 };

describe('type tests', () => {
  it('migrate return type is the latest version type', () => {
    const { migrate } = defineMigrator<TypeMap>()({
      versions: ['v1', 'v2', 'v3'] as const,
      getVersion: (obj) => (obj as { version: string }).version as 'v1' | 'v2' | 'v3',
      migrations: {
        'v1->v2': (obj) => ({ ...obj, version: 'v2' as const, age: 0 }),
        'v2->v3': (obj) => ({ version: 'v3' as const, fullName: obj.name, age: obj.age }),
      },
    });

    expectTypeOf(migrate).returns.toEqualTypeOf<V3>();
  });

  it('migration function receives correctly typed input', () => {
    defineMigrator<TypeMap>()({
      versions: ['v1', 'v2', 'v3'] as const,
      getVersion: (obj) => (obj as { version: string }).version as 'v1' | 'v2' | 'v3',
      migrations: {
        'v1->v2': (obj) => {
          expectTypeOf(obj).toEqualTypeOf<V1>();
          return { ...obj, version: 'v2' as const, age: 0 };
        },
        'v2->v3': (obj) => {
          expectTypeOf(obj).toEqualTypeOf<V2>();
          return { version: 'v3' as const, fullName: obj.name, age: obj.age };
        },
      },
    });
  });

  it('missing migration key is a compile error', () => {
    defineMigrator<TypeMap>()({
      versions: ['v1', 'v2', 'v3'] as const,
      getVersion: (obj) => (obj as { version: string }).version as 'v1' | 'v2' | 'v3',
      // @ts-expect-error — 'v2->v3' is missing
      migrations: {
        'v1->v2': (obj) => ({ ...obj, version: 'v2' as const, age: 0 }),
      },
    });
  });

  it('extra/unknown migration key is a compile error (covers downgrades and skips)', () => {
    defineMigrator<TypeMap>()({
      versions: ['v1', 'v2', 'v3'] as const,
      getVersion: (obj) => (obj as { version: string }).version as 'v1' | 'v2' | 'v3',
      migrations: {
        'v1->v2': (obj) => ({ ...obj, version: 'v2' as const, age: 0 }),
        'v2->v3': (obj) => ({ version: 'v3' as const, fullName: obj.name, age: obj.age }),
        // @ts-expect-error — 'v3->v1' is a downgrade, not allowed
        'v3->v1': (obj: V3) => ({ version: 'v1' as const, name: obj.fullName }),
      },
    });
  });

  it('skip migration key is a compile error', () => {
    defineMigrator<TypeMap>()({
      versions: ['v1', 'v2', 'v3'] as const,
      getVersion: (obj) => (obj as { version: string }).version as 'v1' | 'v2' | 'v3',
      migrations: {
        'v1->v2': (obj) => ({ ...obj, version: 'v2' as const, age: 0 }),
        'v2->v3': (obj) => ({ version: 'v3' as const, fullName: obj.name, age: obj.age }),
        // @ts-expect-error — 'v1->v3' is a skip, not allowed
        'v1->v3': (obj: V1) => ({ version: 'v3' as const, fullName: obj.name, age: 0 }),
      },
    });
  });
});
