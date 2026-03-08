import type { MigrationMap, Last } from './types';

type LatestVersion<Versions extends readonly string[], TypeMap extends Record<string, unknown>> =
  Last<Versions> & keyof TypeMap;

export function defineMigrator<TypeMap extends Record<string, unknown>>() {
  return function <
    const Versions extends readonly [string, ...string[]] & readonly (keyof TypeMap)[],
    Migrations extends MigrationMap<Versions, TypeMap>,
  >(config: {
    versions: Versions;
    getVersion: (obj: TypeMap[Versions[number]]) => Versions[number];
    migrations: Migrations & Record<Exclude<keyof Migrations, keyof MigrationMap<Versions, TypeMap>>, never>;
  }): {
    migrate: (obj: TypeMap[Versions[number]]) => TypeMap[LatestVersion<Versions, TypeMap>];
  } {
    function migrate(obj: TypeMap[Versions[number]]): TypeMap[LatestVersion<Versions, TypeMap>] {
      const version = config.getVersion(obj);
      const startIndex = config.versions.indexOf(version);
      if (startIndex === -1) {
        throw new Error(`Unknown version: "${String(version)}"`);
      }
      let current: unknown = obj;
      for (let i = startIndex; i < config.versions.length - 1; i++) {
        const key = `${config.versions[i]}->${config.versions[i + 1]}`;
        current = (config.migrations as unknown as Record<string, (o: unknown) => unknown>)[key](current);
      }
      return current as TypeMap[LatestVersion<Versions, TypeMap>];
    }

    return { migrate };
  };
}
