// Person detail sheet. Opening pushes a history entry so the phone's back button closes it.
import { personDate } from './model.js';
import { atlasLinks } from '../data/atlas.js';

const ROLE = { prophet: '선지자', king: '왕', woman: '여성 인물', apostle: '사도', christ: '구주', leader: '지도자', event: '사건' };

export function createSheet(root, peopleById, erasById, { extra, onJump, onChange } = {}) {
  const body = root.querySelector('.sheet-body');
  const panel = root.querySelector('.sheet-panel');
  let opener = null;
  let shown = null; // the id of the open person

  function fill(p) {
    const era = erasById[p.lane === 'bom' ? 'bom' : p.era];
    root.style.setProperty('--c', p.lane === 'israel' ? '#3f9fd8' : era.ink);
    root.classList.toggle('is-christ', p.role === 'christ');
    body.replaceChildren();
    const add = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; body.append(n); return n; };
    add('p', 'sheet-meta', `${era.name} · ${ROLE[p.role]}`);
    add('h2', 'sheet-title', p.name).id = 'sheet-title';
    add('p', 'sheet-date', personDate(p));
    if (p.image) { const img = add('img', 'sheet-image'); img.src = p.image; img.alt = ''; }
    add('p', 'sheet-summary', p.summary);
    if (p.refs.length) {
      const ul = add('ul', 'sheet-refs');
      for (const r of p.refs) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = r.label;
        li.append(a); ul.append(li);
      }
    }
    const onMap = atlasLinks(p);
    if (onMap.length) {
      const row = add('p', 'sheet-atlas');
      const lead = document.createElement('span');
      lead.textContent = '경전 지도에서 발자취 보기';
      row.append(lead);
      for (const { name, url } of onMap) {
        const a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = name;
        a.setAttribute('aria-label', `경전 지도에서 ${name}의 발자취 보기`);
        row.append(a);
      }
    }
    const more = extra?.(p);
    if (more) body.append(more);
    if (p.link) {
      const a = add('a', 'sheet-jump', '몰몬경 연대표로 이어 보기 →');
      a.href = `#${p.link}`;
      a.addEventListener('click', (e) => {
        // Close via history (so no stale entry is left), then jump once the back navigation lands.
        e.preventDefault(); e.stopPropagation();
        const href = a.getAttribute('href');
        addEventListener('popstate', () => onJump?.(href), { once: true });
        close();
      });
    }
  }

  function show() {
    root.hidden = false;
    document.body.classList.add('sheet-open');
    if (!history.state?.sheet) history.pushState({ sheet: true }, '');
    panel.scrollTop = 0;
    requestAnimationFrame(() => panel.focus());
    onChange?.();
  }

  function open(id) {
    const p = peopleById[id];
    if (!p) return;
    if (root.hidden) opener = document.activeElement;
    fill(p);
    shown = id;
    show();
  }

  // Arbitrary content (e.g. the regional statistics table).
  function openWith(content, color = '#111') {
    if (root.hidden) opener = document.activeElement;
    root.style.setProperty('--c', color);
    root.classList.remove('is-christ');
    body.replaceChildren(content);
    shown = null;
    show();
  }

  function close(viaHistory = true) {
    if (root.hidden) return;
    root.hidden = true;
    document.body.classList.remove('sheet-open');
    opener?.focus?.({ preventScroll: true });
    if (viaHistory && history.state?.sheet) history.back();
    shown = null;
    onChange?.();
  }

  root.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the sheet
      const f = [...panel.querySelectorAll('a, button')];
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  addEventListener('popstate', () => { if (!root.hidden) close(false); });

  return { open, openWith, close, person: () => shown };
}
