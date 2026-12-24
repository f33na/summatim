import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

// Feature-Sliced Design, from the top layer to the bottom one.
const LAYERS = ["app", "views", "widgets", "features", "entities", "shared"];
const SLICED = ["views", "widgets", "features", "entities"];
const PUBLIC_API = ["index.ts", "server.ts"];

const elements = [
  { type: "app", pattern: "app" },
  ...SLICED.map((layer) => ({ type: layer, pattern: `src/${layer}/*`, capture: ["slice"] })),
  // A segment of "shared" has its own public API. "api" holds one module per service.
  { type: "shared", pattern: ["src/shared/api/*", "src/shared/!(api)"] },
];

const to = (type, fileInternalPath) => ({ to: { element: { type, fileInternalPath } } });

// A layer imports only the public API of the layers below it.
const layerPolicies = LAYERS.slice(0, -1).map((layer, index) => ({
  from: { element: { type: layer } },
  allow: LAYERS.slice(index + 1).map((lower) => to(lower, PUBLIC_API)),
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": elements,
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            ...layerPolicies,
            { from: { element: { type: "shared" } }, allow: to("shared", PUBLIC_API) },
            // The explicit cross-import notation of FSD: entities/a/@x/b.ts is only for entities/b.
            {
              from: { element: { type: "entities" } },
              allow: to("entities", "@x/{{ from.element.captured.slice }}.ts"),
            },
          ],
        },
      ],
      "boundaries/no-unknown-files": "error",
    },
  },
  {
    // Browser code must not reach a server entry. Only server code and route handlers may.
    files: ["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"],
    ignores: ["app/api/**", "src/**/server/**", "src/**/server.ts", "src/shared/api/llm/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ regex: "(^|/)server(/|$)", message: "A server entry is only for server code." }],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
