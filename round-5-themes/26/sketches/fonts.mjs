import fs from 'fs';
const S=[['averia','400','700'],['averias','400','700'],['alegreya','400-800'],['laila','400','700'],['overlock','400','700'],['literata','400-700'],['brygada','400-700'],['petrona','400-800'],['vesper','400','700'],['alegsans','400','700']];
let css='',h='';
for(const [n,...w] of S){for(const x of w)css+=`@font-face{font-family:${n};font-weight:${x.replace('-',' ')};src:url(data:font/woff2;base64,${fs.readFileSync(`fonts/${n}_${x}_normal.woff2`).toString('base64')})}`;
h+=`<div style="font-family:${n}"><i>${n}</i><div style="font-size:58px;font-weight:700;line-height:64px">deliberately,</div><div style="font-size:19px;line-height:27px">I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach.</div><span style="font-size:30px;font-weight:700">300</span> 1:20:15 6:27:09 62%</div>`}
fs.writeFileSync('fonts.html',`<meta charset=utf-8><style>${css}#screen{width:1000px;background:#1a0f1f;color:#f6e6d2;display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:16px}i{font:11px sans-serif;color:#a88}</style><div id=screen>${h}</div>`);
