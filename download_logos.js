const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'public', 'payments');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    };
    const request = client.get(url, options, (response) => {
      if (response.statusCode === 200) {
        const file = fs.createWriteStream(dest);
        response.pipe(file);
        file.on('finish', () => {
          file.close(resolve);
        });
      } else if (response.statusCode === 301 || response.statusCode === 302 || response.statusCode === 307 || response.statusCode === 308) {
        let newUrl = response.headers.location;
        if (newUrl.startsWith('/')) {
            const urlObj = new URL(url);
            newUrl = `${urlObj.protocol}//${urlObj.host}${newUrl}`;
        }
        download(newUrl, dest).then(resolve).catch(reject);
      } else {
        reject(new Error(`Failed to download ${url}: ${response.statusCode}`));
      }
    }).on('error', (err) => {
      fs.unlink(dest, () => reject(err));
    });
  });
};

const logos = [
  // SVG format is better for quality if we can get it
  { name: 'bkash.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e0/BKash_Logo.svg' },
  { name: 'nagad.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/7/77/Nagad_Logo_2020.svg' },
  { name: 'rocket.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/d/db/Rocket_mobile_banking_logo.svg' },
  { name: 'upay.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Upay_logo.svg' }, 
  { name: 'visa.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg' },
  { name: 'mastercard.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg' },
  { name: 'amex.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg' },
  { name: 'discover.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/5/57/Discover_Card_logo.svg' },
  { name: 'jcb.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/4/40/JCB_logo.svg' },
  { name: 'unionpay.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1b/UnionPay_logo.svg' },
  { name: 'paypal.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg' },
  { name: 'skrill.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Skrill_logo.svg' },
  { name: 'neteller.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/0/07/Neteller_Logo.svg' },
  { name: 'webmoney.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e6/WebMoney_Logo.svg' },
  { name: 'perfectmoney.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Perfect_Money.svg' },
  { name: 'payeer.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Payeer_logo.svg' },
  { name: 'alipay.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Alipay_logo.svg' },
  { name: 'wechat.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/WeChat_Pay_logo.svg' },
  { name: 'trustly.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/Trustly_logo.svg' },
  { name: 'ideal.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e9/IDEAL_Logo.svg' },
  { name: 'sofort.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/SOFORT_Banking_logo.svg' },
  { name: 'giropay.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Giropay_logo.svg' },
  { name: 'tether.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Tether_Logo.svg' }, // Note: fixed tether URL
  { name: 'binance.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e8/Binance_Logo.svg' },
  { name: 'bitcoin.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Bitcoin.svg' },
  { name: 'ethereum.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Ethereum-icon-purple.svg' },
  { name: 'litecoin.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/f/f8/LTC-400.png' }, // Litecoin SVG is tricky, use PNG
  { name: 'tron.svg', url: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Tron_Logo.svg' }
];

async function main() {
  for (const logo of logos) {
    try {
      console.log(`Downloading ${logo.name}...`);
      await download(logo.url, path.join(targetDir, logo.name));
      console.log(`Successfully downloaded ${logo.name}`);
    } catch (e) {
      console.error(`Error downloading ${logo.name}:`, e.message);
      // Let's try downloading from icons8 if wikimedia fails
      if(logo.name.endsWith('.svg')) {
          const pngName = logo.name.replace('.svg', '.png');
          const slug = logo.name.split('.')[0];
          try {
             await download(`https://img.icons8.com/color/512/${slug}.png`, path.join(targetDir, pngName));
             console.log(`Successfully downloaded ${pngName} from icons8`);
          } catch(e2) {
             console.error(`Error downloading fallback ${pngName}:`, e2.message);
          }
      }
    }
  }
  console.log('All downloads completed.');
}

main();
