import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const readme = new URL('README.md', root);
const source = readFileSync(new URL('gallery.js', root), 'utf8');
const works = JSON.parse(source.match(/^const works\s*=\s*(\[[\s\S]*\]);\s*$/m)[1]);
const page = 'https://wujing066-spec.github.io/p5js-sketches/';
const ids = new Set();
const folders = new Set();
const escapeCell = text => text.replaceAll('|', '\\|').replace(/\r?\n/g, ' ');

const table = [
  '| 序号 | 在线预览 | 形式 | 玩法与画面 | 源码 |',
  '| --- | --- | --- | --- | --- |'
];
for (const [index, work] of works.entries()) {
  const { id, folder, title, kind, hint, tool } = work;
  const path = 'sketches/' + folder + '/';
  if (!id || ids.has(id) || folders.has(folder)) throw Error('作品标识或目录重复，请检查 ' + folder);
  if (!existsSync(new URL(path + 'index.html', root))) throw Error('找不到 ' + path + 'index.html');
  ids.add(id);
  folders.add(folder);
  const number = String(index + 1).padStart(2, '0');
  const cells = [number, '[' + title + '](' + page + path + ')', kind, hint, '[' + tool + '](./' + path + ')'];
  table.push('| ' + cells.map(escapeCell).join(' | ') + ' |');
}

const file = readFileSync(readme, 'utf8');
const newline = file.includes('\r\n') ? '\r\n' : '\n';
const section = /<!-- gallery:start -->[\s\S]*?<!-- gallery:end -->/;
if (!section.test(file)) throw Error('README 缺少作品目录的起止标记');
const next = file.replace(section, () =>
  ['<!-- gallery:start -->', '', ...table, '', '<!-- gallery:end -->'].join(newline));
if (process.argv.includes('--check')) {
  if (next !== file) throw Error('目录不同步，请运行 node scripts/update-readme.mjs');
} else if (next !== file) {
  writeFileSync(readme, next);
}
console.log('README 与首页目录一致，共 ' + works.length + ' 件作品。');
