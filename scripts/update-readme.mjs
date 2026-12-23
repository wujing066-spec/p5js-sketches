import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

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
const withTable = file.replace(section, () =>
  ['<!-- gallery:start -->', '', ...table, '', '<!-- gallery:end -->'].join(newline));
// 链接和列表一起更新，让从 README 进入的读者拿到同一版首页与脚本。
const index = new URL('index.html', root);
const html = readFileSync(index, 'utf8');
const versionPattern = /(\.\/(?:gallery\.js|assets\/(?:cover\.js|gallery\.js|site\.css)))(?:\?v=[\w-]+)?(?=")/g;
const template = html.replace(versionPattern, '$1');
const hash = createHash('sha256').update(template.replaceAll('\r\n', '\n'));
for (const [, asset] of template.matchAll(versionPattern)) {
  hash.update(readFileSync(new URL(asset,root), 'utf8').replaceAll('\r\n', '\n'));
}
const version = hash.digest('hex').slice(0,10);
const versioned = template.replace(versionPattern,'$1?v=' + version);
const amount = Number(html.match(/id="recentLink" data-count="(\d+)"/)?.[1]);
const entry = /<!-- entry:start -->[\s\S]*?<!-- entry:end -->/;
if (!amount || !entry.test(file)) throw Error('缺少最近作品数量或 README 入口标记');
const range = String(Math.max(1,works.length-amount+1)).padStart(2,'0') + '–' + String(works.length).padStart(2,'0');
const url = page + '?v=' + version;
const next = withTable.replace(entry, () => [
  '<!-- entry:start -->',
  '**[打开互动作品集 · '+works.length+' 件 ↗]('+url+')**　·　[最近作品 '+range+' ↗]('+url+'#recent)　·　[wujing066-spec](https://github.com/wujing066-spec)',
  '<!-- entry:end -->'
].join(newline));
if (process.argv.includes('--check')) {
  if (next !== file || versioned !== html) throw Error('目录不同步，请运行 node scripts/update-readme.mjs');
} else {
  if (next !== file) writeFileSync(readme, next);
  if (versioned !== html) writeFileSync(index, versioned);
}
console.log('README 与首页目录一致，共 ' + works.length + ' 件作品。');
