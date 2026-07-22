const fs = require('fs');
const path = require('path');

const dirs = [
  'apps/web', 'apps/admin', 'apps/seller', 'apps/mobile-api', 'apps/docs',
  'services/identity-service', 'services/user-service', 'services/catalog-service', 'services/order-service',
  'services/wallet-service', 'services/escrow-service', 'services/payment-service', 'services/search-service',
  'services/notification-service', 'services/messaging-service', 'services/review-service',
  'services/promotion-service', 'services/fraud-service', 'services/analytics-service',
  'services/reporting-service', 'services/api-gateway',
  'packages/config', 'packages/database', 'packages/types', 'packages/ui', 'packages/utils',
  'packages/logger', 'packages/security', 'packages/events', 'packages/sdk', 'packages/testing',
  'tooling/eslint', 'tooling/prettier', 'tooling/typescript', 'tooling/commitlint', 'tooling/husky', 'tooling/lint-staged', 'tooling/editorconfig',
  'infrastructure', 'deployments', 'docker', 'kubernetes', 'terraform', 'scripts',
  'configs', 'docs', 'tests', '.github'
];

dirs.forEach(d => {
  fs.mkdirSync(path.join(__dirname, d), { recursive: true });
});

// Create package.json for all apps, services, and packages
const createPkgJson = (dir, namePrefix) => {
  const pkgName = `@enterprise/${namePrefix}-${path.basename(dir)}`;
  const pkgPath = path.join(__dirname, dir, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    fs.writeFileSync(pkgPath, JSON.stringify({
      name: pkgName,
      version: "1.0.0",
      private: true,
      main: "index.ts"
    }, null, 2));
  }
};

const itemsToPkg = dirs.filter(d => d.startsWith('apps/') || d.startsWith('services/') || d.startsWith('packages/') || d.startsWith('tooling/'));
itemsToPkg.forEach(d => {
  let prefix = d.split('/')[0].slice(0, -1); // app, service, package, toolin
  if (prefix === 'toolin') prefix = 'tooling';
  createPkgJson(d, prefix);
});

// Environment files
const envs = ['.env.example', '.env.development', '.env.test', '.env.staging', '.env.production'];
envs.forEach(env => {
  const envPath = path.join(__dirname, env);
  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, `NODE_ENV=${env.replace('.env.', '')}\nDATABASE_URL="postgresql://root:password@localhost:5432/enterprise_marketplace"\n`);
  }
});

console.log('Workspace scaffolded successfully.');
