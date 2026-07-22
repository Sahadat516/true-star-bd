const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'services', 'user-service');

// 1. Fix create-preferences.use-case.ts
const createUseCasePath = path.join(basePath, 'src/modules/preferences/application/use-cases/create-preferences.use-case.ts');
let createUseCaseContent = fs.readFileSync(createUseCasePath, 'utf8');
createUseCaseContent = createUseCaseContent.replace('        preferences: {},', '');
fs.writeFileSync(createUseCasePath, createUseCaseContent);

// 2. Fix initialize-defaults.use-case.ts
const initUseCasePath = path.join(basePath, 'src/modules/preferences/application/use-cases/initialize-defaults.use-case.ts');
let initUseCaseContent = fs.readFileSync(initUseCasePath, 'utf8');
initUseCaseContent = initUseCaseContent.replace(
  '        preferences: defaultPayload,\n        version: { increment: 1 },',
  '        version: { increment: 1 },'
);
fs.writeFileSync(initUseCasePath, initUseCaseContent);

// 3. Fix prisma-preferences.repository.ts
const repoPath = path.join(basePath, 'src/modules/preferences/infrastructure/repositories/prisma-preferences.repository.ts');
let repoContent = fs.readFileSync(repoPath, 'utf8');
repoContent = repoContent.replace(
  'metadata: { updates }',
  'metadata: { updates: updates as any }'
);
fs.writeFileSync(repoPath, repoContent);

console.log('Fixed TS errors.');
