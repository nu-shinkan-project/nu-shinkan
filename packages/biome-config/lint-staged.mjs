const checks = [
  "prettier --write",
  "biome lint --write --no-errors-on-unmatched",
];

export default {
  // TanStack Router owns the formatting of routeTree.gen.ts.
  "**/!(routeTree.gen).ts": checks,
  "**/*.{js,jsx,mjs,cjs,tsx,mts,cts}": checks,
};
