const fs = require('fs');
const path = require('path');
const dir = './frontend/app';

function replaceInDir(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      if (content.includes('TITAN')) {
        content = content.replace(/TITAN/g, 'TRUE STAR');
        changed = true;
      }
      if (content.includes('Project Titan')) {
        content = content.replace(/Project Titan/g, 'True Star BD');
        changed = true;
      }
      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated branding in ${fullPath}`);
      }
    }
  }
}

replaceInDir(dir);
console.log('Branding updated successfully!');
