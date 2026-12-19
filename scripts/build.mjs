import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { schemes } from './catalogue.mjs';

// Both the hosted page and the downloadable copy work without external requests.
const read = name => readFileSync(new URL('../demo/' + name, import.meta.url), 'utf8');
const artwork = readFileSync(new URL('../demo/bridge.webp',import.meta.url)).toString('base64');
const data = JSON.stringify(schemes).replaceAll('<', '\\u003c');
const rules = read('rules.mjs').replace(/^export /gm, '');
const script = 'const schemes = ' + data + ';\n' + rules + read('app.js');
const html = read('index.html')
  .replace('/* styles */', () => read('styles.css').replace('bridge.webp','data:image/webp;base64,' + artwork))
  .replace('/* application */', () => script);
mkdirSync('dist',{recursive:true});
writeFileSync('dist/Yojna-Setu.html',html);
writeFileSync('dist/index.html',html.replace('<footer>', '<footer><a href="./Yojna-Setu.html" download>Download offline demo</a><br>'));
console.log('Built a standalone demo with',schemes.length,'sample schemes.');
