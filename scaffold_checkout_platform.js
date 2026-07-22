const fs = require('fs');
const path = require('path');

const domains = ['cart', 'checkout', 'payment'];
const layers = ['domain', 'application', 'infrastructure', 'presentation'];
const subFolders = {
  domain: ['entities', 'repositories', 'value_objects'],
  application: ['use_cases', 'interfaces', 'dtos'],
  infrastructure: ['database', 'messaging', 'external_services'],
  presentation: ['controllers', 'routes', 'middlewares']
};

const baseDir = path.join(__dirname, 'src', 'modules');

console.log(`Creating Clean Architecture structure in ${baseDir}...`);

domains.forEach(domain => {
  layers.forEach(layer => {
    const layerPath = path.join(baseDir, domain, layer);
    
    // Create layer folder
    if (!fs.existsSync(layerPath)) {
      fs.mkdirSync(layerPath, { recursive: true });
    }

    // Create subfolders
    if (subFolders[layer]) {
      subFolders[layer].forEach(subFolder => {
        const subFolderPath = path.join(layerPath, subFolder);
        if (!fs.existsSync(subFolderPath)) {
          fs.mkdirSync(subFolderPath, { recursive: true });
        }
        // Create an index file to preserve empty folders in git or just mark them
        fs.writeFileSync(path.join(subFolderPath, 'index.js'), `// ${domain} - ${layer} - ${subFolder}\n`);
      });
    }
  });
});

console.log('Scaffolding complete.');
