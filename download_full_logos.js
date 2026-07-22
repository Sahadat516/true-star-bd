const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'public', 'payments_full');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive'
      },
      timeout: 10000
    };
    const request = client.get(url, options, (res) => {
      if (res.statusCode === 200) {
        const file = fs.createWriteStream(dest);
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
      } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let newUrl = res.headers.location;
        if (newUrl.startsWith('/')) {
            const urlObj = new URL(url);
            newUrl = `${urlObj.protocol}//${urlObj.host}${newUrl}`;
        }
        download(newUrl, dest).then(resolve).catch(reject);
      } else {
        reject(new Error(`Status ${res.statusCode}`));
      }
    }).on('error', reject).on('timeout', () => {
        request.destroy();
        reject(new Error('Timeout'));
    });
  });
};

const delay = ms => new Promise(res => setTimeout(res, ms));

const logos = {
  bkash: 'https://freelogopng.com/images/all_img/1656227518bkash-logo-png.png',
  nagad: 'https://freelogopng.com/images/all_img/1679248787Nagad-Logo.png',
  rocket: 'https://freelogopng.com/images/all_img/1679248828Rocket-Logo.png',
  upay: 'https://seeklogo.com/images/U/upay-logo-955BDE6625-seeklogo.com.png',
  visa: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/1024px-Visa_Inc._logo.svg.png',
  mastercard: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1024px-Mastercard-logo.svg.png',
  amex: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/American_Express_logo_%282018%29.svg/1024px-American_Express_logo_%282018%29.svg.png',
  discover: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Discover_Card_logo.svg/1024px-Discover_Card_logo.svg.png',
  jcb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/JCB_logo.svg/1024px-JCB_logo.svg.png',
  unionpay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/UnionPay_logo.svg/1024px-UnionPay_logo.svg.png',
  paypal: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/1024px-PayPal.svg.png',
  skrill: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Skrill_logo.svg/1024px-Skrill_logo.svg.png',
  neteller: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Neteller_Logo.svg/1024px-Neteller_Logo.svg.png',
  webmoney: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/WebMoney_Logo.svg/1024px-WebMoney_Logo.svg.png',
  perfectmoney: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Perfect_Money_logo.svg/1024px-Perfect_Money_logo.svg.png',
  payeer: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Payeer_logo.svg/1024px-Payeer_logo.svg.png',
  alipay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Alipay_logo.svg/1024px-Alipay_logo.svg.png',
  wechat: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/WeChat_Pay_logo.svg/1024px-WeChat_Pay_logo.svg.png',
  trustly: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Trustly_logo.svg/1024px-Trustly_logo.svg.png',
  ideal: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/IDEAL_Logo.svg/1024px-IDEAL_Logo.svg.png',
  sofort: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/SOFORT_Banking_logo.svg/1024px-SOFORT_Banking_logo.svg.png',
  giropay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Giropay_logo.svg/1024px-Giropay_logo.svg.png',
  tether: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Tether_Logo.svg/1024px-Tether_Logo.svg.png',
  binance: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Binance_Logo.svg/1024px-Binance_Logo.svg.png',
  bitcoin: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/1024px-Bitcoin.svg.png',
  ethereum: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Ethereum-icon-purple.svg/1024px-Ethereum-icon-purple.svg.png',
  litecoin: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/LTC-400.png/1024px-LTC-400.png',
  tron: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Tron_Logo.svg/1024px-Tron_Logo.svg.png'
};

const fallbacks = {
    bkash: 'https://download.logo.wine/logo/BKash/BKash-Icon2-Logo.wine.png',
    nagad: 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png',
    rocket: 'https://download.logo.wine/logo/Dutch-Bangla_Bank/Dutch-Bangla_Bank-Logo.wine.png',
    upay: 'https://download.logo.wine/logo/Upay/Upay-Logo.wine.png'
};

async function main() {
  for (const [name, url] of Object.entries(logos)) {
    const dest = path.join(targetDir, `${name}.png`);
    try {
      console.log(`Downloading ${name}...`);
      await download(url, dest);
      console.log(`Success: ${name}`);
    } catch (e) {
      console.log(`Failed ${name}: ${e.message}, trying fallback...`);
      if (fallbacks[name]) {
          try {
              await download(fallbacks[name], dest);
              console.log(`Success fallback: ${name}`);
          } catch(e2) {
              console.log(`Fallback failed: ${e2.message}`);
          }
      }
    }
    // Wait 2 seconds to avoid Rate Limits (429)
    await delay(2000);
  }
}

main();
