// node scripts/observatoire.mjs < /private/report.json
// Only commit public/observatoire/rapports.json. Never commit input, logs or credentials.
// Shape: {date:"YYYY-MM-DD",seo:{start,end,clicks,impressions,ctr,position,pages:[[path,clicks,impressions]],queries:[[query,clicks,impressions]]},index:{date,indexed,excluded},sitemap:{date,pages,images},bots:{window,rows:[[name,count]]},geo:[[label,value,sourceAndPeriod]],notes:[string]}
// Omit missing sections, use null for missing counts. CTR in percent. No personal data.
import fs from 'node:fs';
import {randomBytes,publicEncrypt,createCipheriv} from 'node:crypto';
const recipient = `
-----BEGIN PUBLIC KEY-----
MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAoMQi+XTkWiE4F0uuiPtb
CmnrkzWBXg+NmmcxquJRU1bYDDKi9i8/Kn+jFyrbKUHOry7d7uPWtycDEEJFLTuw
0giJ/mpn+b8kyj+KKAGjND838sUrXWTio9+ckGISbIiiyWRSQI2ejVPUPKRuoRB+
BST8Qnz/Xdls8Ux3fBEVf/D0izjKOksFCvX3WjcZA0ISA51uHplWZsspRW762FJs
YVKC5rBuhRttyv5+RXYfCyePXu7kWOFOlXLx0qJp1Shn2YFPiprZyt3oByrc897W
lDpbVMUMa05MRLJdDMuSwdkvwWNIvKk71L//xWXknOa+U8PmFf++cEknRDaPHrEE
hX6BT+oZbheM/HSt3PTQLHdBFFu1ambWyC5r6rK3Jq19OsNMdPjjMT74QH03miBD
xkXf4zUmr5/ErRmSWyViRhB5132WbLr4YjzrCYbrsui1NPYjgQsoeXdpNaOm1S/9
ze1a4rIDxu49yzXzX+wxNXX7WwQ43Jz2DiHQXpynpBLBAgMBAAE=
-----END PUBLIC KEY-----
`.trim();
const record=JSON.parse(fs.readFileSync(0,'utf8'));
if(!/^\d{4}-\d\d-\d\d$/.test(record.date)||!record.notes?.length||!(record.seo||record.bots||record.index||record.sitemap||record.geo?.length)) throw Error('Rapport incomplet');
const target='public/observatoire/rapports.json';
const archive=JSON.parse(fs.readFileSync(target,'utf8'));
const key=randomBytes(32), iv=randomBytes(12);
const cipher=createCipheriv('aes-256-gcm',key,iv);
cipher.setAAD(Buffer.from(record.date));
const payload=Buffer.concat([cipher.update(JSON.stringify(record)),cipher.final(),cipher.getAuthTag()]);
archive[record.date]=[publicEncrypt({key:recipient,oaepHash:'sha256'},key),iv,payload].map(b=>b.toString('base64'));
fs.writeFileSync(target,JSON.stringify(archive,null,2)+'\n');
