const https = require('https');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'public', 'payments_colored');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    }, (res) => {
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

const logos = {
  visa: 'https://download.logo.wine/logo/Visa_Inc./Visa_Inc.-Logo.wine.png',
  mastercard: 'https://download.logo.wine/logo/Mastercard/Mastercard-Logo.wine.png',
  amex: 'https://download.logo.wine/logo/American_Express/American_Express-Logo.wine.png',
  discover: 'https://download.logo.wine/logo/Discover_Card/Discover_Card-Logo.wine.png',
  jcb: 'https://download.logo.wine/logo/JCB_Co.,_Ltd./JCB_Co.,_Ltd.-Logo.wine.png',
  unionpay: 'https://download.logo.wine/logo/UnionPay/UnionPay-Logo.wine.png',
  paypal: 'https://download.logo.wine/logo/PayPal/PayPal-Logo.wine.png',
  skrill: 'https://download.logo.wine/logo/Skrill/Skrill-Logo.wine.png',
  neteller: 'https://download.logo.wine/logo/Neteller/Neteller-Logo.wine.png',
  webmoney: 'https://download.logo.wine/logo/WebMoney/WebMoney-Logo.wine.png',
  alipay: 'https://download.logo.wine/logo/Alipay/Alipay-Logo.wine.png',
  wechat: 'https://download.logo.wine/logo/WeChat/WeChat-Logo.wine.png',
  tether: 'https://download.logo.wine/logo/Tether_(cryptocurrency)/Tether_(cryptocurrency)-Logo.wine.png',
  binance: 'https://download.logo.wine/logo/Binance/Binance-Logo.wine.png',
  bitcoin: 'https://download.logo.wine/logo/Bitcoin/Bitcoin-Logo.wine.png',
  ethereum: 'https://download.logo.wine/logo/Ethereum/Ethereum-Logo.wine.png',
  litecoin: 'https://download.logo.wine/logo/Litecoin/Litecoin-Logo.wine.png',
  tron: 'https://download.logo.wine/logo/Tron_(cryptocurrency)/Tron_(cryptocurrency)-Logo.wine.png',
  ideal: 'https://download.logo.wine/logo/IDEAL/IDEAL-Logo.wine.png',
  sofort: 'https://download.logo.wine/logo/Sofort/Sofort-Logo.wine.png',
  giropay: 'https://download.logo.wine/logo/Giropay/Giropay-Logo.wine.png',
  trustly: 'https://download.logo.wine/logo/Trustly/Trustly-Logo.wine.png',
  payeer: 'https://download.logo.wine/logo/Payeer/Payeer-Logo.wine.png',
  perfectmoney: 'https://download.logo.wine/logo/Perfect_Money/Perfect_Money-Logo.wine.png'
};

async function main() {
  for (const [name, url] of Object.entries(logos)) {
    const dest = path.join(targetDir, `${name}.png`);
    try {
      console.log(`Downloading ${name}...`);
      await download(url, dest);
      console.log(`Success: ${name}`);
    } catch (e) {
      console.log(`Failed ${name}: ${e.message}`);
    }
  }
}

main();
