const https = require('https');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'public', 'products');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode === 200) {
        const file = fs.createWriteStream(dest);
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
      } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        download(res.headers.location, dest).then(resolve).catch(reject);
      } else {
        reject(new Error(`Status ${res.statusCode}`));
      }
    }).on('error', reject);
  });
};

const productDomains = {
  chatgpt: 'chatgpt.com',
  claude: 'anthropic.com',
  canva: 'canva.com',
  gemini: 'gemini.google.com',
  netflix: 'netflix.com',
  youtube: 'youtube.com',
  perplexity: 'perplexity.ai',
  microsoft365: 'microsoft365.com',
  grok: 'x.com',
  ideogram: 'ideogram.ai',
  adobephotoshop: 'adobe.com',
  adobeillustrator: 'adobe.com',
  microsoftword: 'microsoft.com',
  steam: 'steampowered.com',
  valorant: 'playvalorant.com',
  pubg: 'pubgmobile.com',
  visa: 'visa.com',
  mastercard: 'mastercard.com',
  googleplay: 'play.google.com',
  apple: 'apple.com'
};

async function main() {
  for (const [name, domain] of Object.entries(productDomains)) {
    const url = `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${domain}&size=256`;
    const dest = path.join(targetDir, `${name}.png`);
    try {
      await download(url, dest);
      console.log(`Downloaded ${name}.png from Google Favicon API`);
    } catch (e) {
      console.log(`Failed ${name}: ${e.message}`);
    }
  }
}

main();
