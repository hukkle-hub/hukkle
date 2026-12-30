/* 배포본 검사: 화면이 부르는 파일이 배포 폴더에 모두 들어 있는지 본다. 하나라도 빠지면 배포를 멈춘다.
   v95 에서 card-system.js 가 배포 목록에 빠져 카드·도감·파티 화면이 비었던 일을 막는다. 사용: node tools/check_release.mjs _site */
import { readFile, readdir, stat } from 'node:fs/promises'; import { dirname, join, relative, resolve } from 'node:path';
const site = resolve(process.argv[2] || '_site'), missing = new Map, has = p => stat(p).then(s => s.isFile(), () => false); let seen = 0;
const need = async (from, ref) => { const u = ref.split(/[?#]/)[0]; if (!u || /^(?:[a-z]+:|\/\/|data:)/i.test(u) || u.includes('${') || u.endsWith('/')) return; seen++; const p = resolve(dirname(from), u); if (!await has(p)) missing.set(relative(site, p), relative(site, from)); };
const pages = [join(site, 'index.html'), ...(await readdir(join(site, 'admin'))).filter(f => /^dungeon-flow\.html$/.test(f)).map(f => join(site, 'admin', f))];
for (const f of pages) { const t = await readFile(f, 'utf8'); for (const m of t.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)) await need(f, m[1]); }
const sw = join(site, 'sw.js'), core = (await readFile(sw, 'utf8')).match(/const CORE = \[([\s\S]*?)\];/)[1]; for (const m of core.matchAll(/'([^']+)'/g)) await need(sw, m[1]);
if (missing.size) { console.error('배포본에 빠진 파일:'); for (const [p, from] of missing) console.error(`- ${p} (${from} 에서 부름)`); process.exit(1); }
console.log(`배포본 검사 통과: ${seen}개 파일 확인`);
