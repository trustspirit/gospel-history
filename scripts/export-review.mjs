// Writes review.md: every name, date, summary, event, scripture link and world event, for a human content review.
// Usage: node scripts/export-review.mjs   (review.md is git-ignored)
import { writeFileSync } from 'node:fs';
import { ERAS } from '../data/eras.js';
import { PEOPLE } from '../data/people.js';
import { WORLD } from '../data/world.js';
import { EVENTS } from '../data/events.js';
import { formatRange, formatYear, groupByEra } from '../js/model.js';

let STATS = {};
let REGIONS = null;
try { ({ STATS = {}, REGIONS = null } = await import('../data/stats.js')); } catch { /* optional */ }

const REGION = { neareast: '근동', europe: '유럽', asia: '아시아', korea: '한반도', americas: '아메리카' };
const ROLE = { prophet: '선지자', king: '왕', woman: '여성 인물', apostle: '사도', christ: '구주', leader: '지도자', event: '사건' };
const cell = (s) => String(s ?? '—').replaceAll('|', '\\|').replaceAll('\n', ' ');
const n = (v) => (v == null ? '—' : v.toLocaleString('ko-KR'));

const out = ['# 선지자의 계보 — 내용 검토본', '', '고칠 곳은 이 문서에 표시해 주시면 data/*.js 에 반영합니다. 연대 중 "약"은 근사치입니다.', ''];

// Book of Mormon people are listed under their own era.
for (const { era, people, world } of groupByEra(ERAS, PEOPLE, WORLD)) {
  out.push(`## ${era.name} (${formatRange(era.from, era.to, era.approx)})`, '', era.intro, '');
  out.push('| 이름 | 구분 | 연대 | 요약 | 경전 |', '|---|---|---|---|---|');
  for (const p of people) {
    out.push(`| ${cell(p.name)} | ${ROLE[p.role]} | ${formatRange(p.from, p.to, p.approx)} | ${cell(p.summary)} | ${p.refs.map((r) => `[${r.label}](${r.url})`).join(', ') || '—'} |`);
  }
  out.push('');
  const withEvents = people.filter((p) => EVENTS[p.id]);
  if (withEvents.length) {
    out.push('**주요 사건**', '');
    for (const p of withEvents) out.push(`- ${p.name}: ${EVENTS[p.id].map(([y, t]) => (y == null ? t : `${formatYear(y, p.approx && y < 1000)} ${t}`)).join(' / ')}`);
    out.push('');
  }
  if (world.length) {
    out.push('**같은 시대 세계사**', '');
    for (const w of world) out.push(`- ${formatYear(w.year, w.approx)} · ${REGION[w.region]} · ${w.text}`);
    out.push('');
  }
}

if (Object.keys(STATS).length) {
  out.push('## 교회 통계 (회장 재임 말)', '', '| 회장 | 기준 연도 | 회원 | 운영 성전 | 발표 성전 | 선교사 | 선교부 | 스테이크 | 와드·지부 | 출처 |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const p of PEOPLE.filter((x) => STATS[x.id])) {
    const s = STATS[p.id];
    out.push(`| ${p.name} | ${s.asOf ?? '—'} | ${n(s.membership)} | ${n(s.templesOperating)} | ${n(s.templesAnnounced)} | ${n(s.missionaries)} | ${n(s.missions)} | ${n(s.stakes)} | ${n(s.wardsBranches)} | ${(s.sources ?? []).map((u, i) => `[${i + 1}](${u})`).join(' ')} |`);
  }
  out.push('');
}
if (REGIONS) {
  out.push(`## 지역별 현황 (${REGIONS.asOf}년)`, '', '| 지역 | 회원 | 스테이크 | 와드·지부 | 선교부 | 성전 |', '|---|---|---|---|---|---|');
  for (const r of REGIONS.rows) out.push(`| ${r.name} | ${n(r.membership)} | ${n(r.stakes)} | ${n(r.wardsBranches)} | ${n(r.missions)} | ${n(r.temples)} |`);
  out.push('', (REGIONS.sources ?? []).map((u) => `- ${u}`).join('\n'), '');
}

writeFileSync(new URL('../review.md', import.meta.url), out.join('\n'));
console.log(`review.md: ${out.length} lines`);
