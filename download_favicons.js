const https = require('https');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'public', 'payments');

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

const domains = {
  bkash: 'bkash.com',
  nagad: 'nagad.com.bd',
  rocket: 'dutchbanglabank.com',
  upay: 'upaybd.com',
  visa: 'visa.com',
  mastercard: 'mastercard.us',
  amex: 'americanexpress.com',
  discover: 'discover.com',
  jcb: 'global.jcb',
  unionpay: 'unionpayintl.com',
  paypal: 'paypal.com',
  skrill: 'skrill.com',
  neteller: 'neteller.com',
  webmoney: 'wmtransfer.com',
  perfectmoney: 'perfectmoney.com',
  payeer: 'payeer.com',
  alipay: 'alipay.com',
  wechat: 'wechat.com',
  trustly: 'trustly.com',
  ideal: 'ideal.nl',
  sofort: 'klarna.com',
  giropay: 'giropay.de',
  tether: 'tether.to',
  binance: 'binance.com',
  bitcoin: 'bitcoin.org',
  ethereum: 'ethereum.org',
  litecoin: 'litecoin.org',
  tron: 'tron.network'
};

async function main() {
  for (const [name, domain] of Object.entries(domains)) {
    const url = `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${domain}&size=256`;
    const dest = path.join(targetDir, `${name}.png`);
    try {
      await download(url, dest);
      console.log(`Downloaded ${name}.png`);
    } catch (e) {
      console.log(`Failed ${name}: ${e.message}`);
    }
  }
}

main();
