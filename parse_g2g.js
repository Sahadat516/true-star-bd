const fs = require('fs');
const html = fs.readFileSync('C:\\Users\\HP\\.gemini\\antigravity-cli\\brain\\f72ce9ae-c954-4dca-833c-b272a641b27b\\.system_generated\\steps\\314\\content.md', 'utf-8');

const title = html.match(/<title>(.*?)<\/title>/);
console.log('TITLE:', title ? title[1] : 'none');

const desc = html.match(/<meta data-vue-meta=1 data-vmid=description name=description content=\"(.*?)\">/);
console.log('DESC:', desc ? desc[1] : 'none');

const links = html.match(/<a [^>]+>.*?<\/a>/g);
if (links) {
    console.log('LINKS:');
    links.forEach(l => {
        const text = l.replace(/<[^>]+>/g, '').trim();
        if (text) console.log(text);
    });
} else {
    console.log('NO LINKS FOUND');
}
