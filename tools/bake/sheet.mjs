// Contact sheet of pictures: node tools/bake/sheet.mjs out.png size file...
import { chromium } from 'playwright'; import fs from 'node:fs';
const [out, size, ...f] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), p = await b.newPage({ viewport: { width: 1500, height: 300 } });
await p.setContent(`<body style="margin:0;background:#8fb5bd;display:flex;flex-wrap:wrap;gap:6px;font:11px sans-serif">${f.map((x) => `<div><img style="height:${size}px;display:block" src="data:image/${x.endsWith('png') ? 'png' : 'webp'};base64,${fs.readFileSync(x).toString('base64')}">${x.split('/').pop()}</div>`).join('')}</body>`); await p.waitForTimeout(400); await p.screenshot({ path: out, fullPage: true }); await b.close();
