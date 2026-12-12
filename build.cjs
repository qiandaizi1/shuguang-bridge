process.chdir(__dirname);
const fs = require('fs');
const path = require('path');
const read = name => fs.readFileSync(name, 'utf8');

const distDir = path.join(__dirname, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const html = read('template.html')
  .replace('/*GAME*/', () => ['sim', 'draw', 'hud', 'ui'].map(n => read(n + '.js')).join('\n'))
  .replace('/*ART*/', () => JSON.stringify(['map', 'units', 'hud'].map(n => 'data:image/png;base64,' + fs.readFileSync(n + '.png').toString('base64'))))
  .replace('/*PROMPTS*/', () => read('art.txt'));

fs.writeFileSync(path.join(distDir, '曙光之桥-单机完整版.html'), html);
console.log('Built dist/曙光之桥-单机完整版.html');
