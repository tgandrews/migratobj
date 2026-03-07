/**
 * Produces all consecutive pairs from a tuple.
 * ['v1','v2','v3'] => ['v1','v2'] | ['v2','v3']
 */
export type ConsecutivePairs<T extends readonly string[]> =
  T extends readonly [infer A extends string, infer B extends string, ...infer Rest extends string[]]
    ? [A, B] | ConsecutivePairs<readonly [B, ...Rest]>
    : never;

/**
 * Converts a pair tuple to a migration key string.
 * ['v1','v2'] => 'v1->v2'
 */
export type PairKey<P extends [string, string]> = `${P[0]}->${P[1]}`;

/**
 * A migration function for a single step.
 */
export type MigrationFn<Pair extends [string, string], TypeMap extends Record<string, unknown>> =
  (obj: TypeMap[Pair[0]]) => TypeMap[Pair[1]];

/**
 * The full required migrations map — only consecutive forward-step keys are valid.
 */
export type MigrationMap<Versions extends readonly string[], TypeMap extends Record<string, unknown>> = {
  [P in ConsecutivePairs<Versions> as PairKey<P>]: MigrationFn<P, TypeMap>;
};

/**
 * Returns the last element of a tuple.
 */
export type Last<T extends readonly unknown[]> =
  T extends readonly [...unknown[], infer L] ? L : never;
