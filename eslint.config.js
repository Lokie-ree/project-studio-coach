// Deterministic guard for CLAUDE.md's stack rule: "NEVER call the Anthropic API
// anywhere in this repo." Model calls go through @ai-sdk/openai in Convex
// actions. This config enforces only that rule; it is not a style linter.
import tseslint from "typescript-eslint";

const why =
  "CLAUDE.md: never call the Anthropic API in this repo. Use @ai-sdk/openai in a Convex action.";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "convex/_generated/**"] },
  {
    files: ["**/*.{ts,tsx,js,mjs,cjs}"],
    languageOptions: { parser: tseslint.parser },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@anthropic-ai/*", "@ai-sdk/anthropic", "@ai-sdk/anthropic/*"], message: why },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        // require("@anthropic-ai/sdk") and await import("@ai-sdk/anthropic")
        {
          selector:
            "CallExpression[callee.name='require'] > Literal[value=/^@(anthropic-ai\\/|ai-sdk\\/anthropic)/]",
          message: why,
        },
        {
          selector: "ImportExpression > Literal[value=/^@(anthropic-ai\\/|ai-sdk\\/anthropic)/]",
          message: why,
        },
        // Raw HTTP to the API host, in a plain string or a template literal.
        { selector: "Literal[value=/api\\.anthropic\\.com/]", message: why },
        { selector: "TemplateElement[value.raw=/api\\.anthropic\\.com/]", message: why },
      ],
    },
  },
);
