const fs = require('fs');
const path = require('path');

const root = __dirname;
const makeDir = (dir) => fs.mkdirSync(path.join(root, dir), { recursive: true });
const writeFile = (file, content) => fs.writeFileSync(path.join(root, file), content.trim() + '\n');

// 1. Lint Staged Config
writeFile('.lintstagedrc.js', `
module.exports = {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  '*.{json,md,yaml,yml}': ['prettier --write'],
};
`);

// 2. Strict ESLint Config Update
writeFile('eslint.config.mjs', `
import js from "@eslint/js";
import ts from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
  js.configs.recommended,
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaVersion: "latest", sourceType: "module" },
    },
    plugins: {
      "@typescript-eslint": ts,
    },
    rules: {
      ...ts.configs.recommended.rules,
      "@typescript-eslint/no-explicit-any": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-warning-comments": ["error", { "terms": ["todo", "fixme"], "location": "anywhere" }],
      "@typescript-eslint/explicit-function-return-type": "warn",
      "import/order": "off", // In practice, handled by eslint-plugin-import
    },
  },
];
`);

// 3. Testing Platform
makeDir('packages/testing');
writeFile('packages/testing/package.json', `
{
  "name": "@enterprise/testing",
  "version": "1.0.0",
  "main": "index.ts"
}
`);
writeFile('packages/testing/jest.config.base.js', `
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
  coveragePathIgnorePatterns: ['/node_modules/', '/dist/'],
};
`);
writeFile('packages/testing/index.ts', `
export const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
export const mockRequest = (body = {}, query = {}, params = {}) => ({ body, query, params });
`);

// 4. API & Event Standards
makeDir('docs/standards');
writeFile('docs/standards/API-Standards.md', `
# API Standards

## REST Naming Conventions
- URLs must be kebab-case and plural (e.g., \`/api/v1/users\`)
- Use proper HTTP methods: GET, POST, PUT, PATCH, DELETE

## Error Response Schema
\`\`\`json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Input validation failed",
    "details": []
  },
  "meta": { "requestId": "abc-123" }
}
\`\`\`

## Pagination
Use cursor-based pagination for high volume lists: \`?cursor=ey...&limit=20\`
`);

writeFile('docs/standards/Event-Standards.md', `
# Event Standards

- **Naming**: \`Domain.Entity.Action\` (e.g., \`identity.user.created\`)
- **Metadata**: Every event MUST include \`correlationId\` and \`timestamp\`.

## Schema
\`\`\`json
{
  "id": "uuid",
  "type": "identity.user.created",
  "source": "identity-service",
  "time": "2026-07-07T00:00:00Z",
  "data": { "userId": "123" },
  "metadata": { "correlationId": "abc" }
}
\`\`\`
`);

writeFile('docs/standards/Coding-Standards.md', `
# Coding Standards

1. No \`any\` types permitted.
2. No \`console.log\` in production (use \`@enterprise/logger\`).
3. No committed \`TODO\` or \`FIXME\` (fails CI).
4. Immutable DTOs using \`readonly\` properties.
`);

// 5. Documentation Templates
makeDir('docs/architecture');
writeFile('docs/architecture/ADR-Template.md', `
# ADR [000]: [Title]
**Date**: YYYY-MM-DD
**Status**: [Draft|Proposed|Accepted|Rejected|Deprecated]
## Context
## Decision
## Consequences
`);

writeFile('docs/CONTRIBUTING.md', `# Contribution Guide\nFollow Conventional Commits and branch naming: \`feat/description\`.`);
writeFile('docs/RELEASE-PROCESS.md', `# Release Process\nPowered by Semantic Release.`);
writeFile('docs/VERSIONING-POLICY.md', `# Versioning Policy\nStrict SemVer (MAJOR.MINOR.PATCH).`);

// 6. GitHub Templates
makeDir('.github/ISSUE_TEMPLATE');
writeFile('.github/pull_request_template.md', `
## Description
## Type of change (feat, fix, chore)
## Checklist:
- [ ] Tests added/updated
- [ ] No TODO/FIXME left
`);
writeFile('.github/ISSUE_TEMPLATE/bug_report.md', `
name: Bug Report
about: Create a report to help us improve
---
**Describe the bug**
`);
writeFile('.github/ISSUE_TEMPLATE/feature_request.md', `
name: Feature Request
about: Suggest an idea for this project
---
**Is your feature request related to a problem?**
`);

console.log('Developer Platform scaffolded successfully.');
