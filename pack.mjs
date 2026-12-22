// Bundle these local modules into an inline module so file:// works without
// a server. No dependencies or source rewriting beyond static module syntax.
import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
const read = (name) => readFileSync(new URL('./src/' + name, import.meta.url), 'utf8');
const parts = ['track', 'world', 'paint', 'festival', 'kart', 'hud', 'render', 'audio', 'shots', 'main'];
const code = parts
  .map((name) => {
    const section = read(name + '.js')
      .replace(/^import\s*\{[^}]+\}\s*from\s*['"]\.\/\w+\.js['"];\s*/gm, '')
      .replace(/^export /gm, '');
    return '// — ' + name + '.js —\n' + section;
  })
  .join('\n');
new Script('"use strict";\n' + code);
if (/<\/script/i.test(code)) throw Error('Unexpected closing tag');
const html = read('index.html').replace('/* GAME */', () => code);
writeFileSync(new URL('./game/index.html', import.meta.url), html);
