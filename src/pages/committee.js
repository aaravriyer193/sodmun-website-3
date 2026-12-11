import { start } from '../inner/common.js';
import { $, esc, ICON } from '../lib/shell.js';
import { SITE, COMMITTEES, COMMITTEE_TYPES, emblemOf } from '../data/data.js';

start(() => {
  const id = (new URLSearchParams(location.search).get('c') || '').toLowerCase();
  const i = Math.max(0, COMMITTEES.findIndex((c) => c.id === id));
  const c = COMMITTEES[i];
  const prev = COMMITTEES[(i - 1 + COMMITTEES.length) % COMMITTEES.length];
  const next = COMMITTEES[(i + 1) % COMMITTEES.length];
  const sameName = c.abbr === c.name;
  document.title = sameName ? `${c.name} · SODMUN` : `${c.abbr} · ${c.name} · SODMUN`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', c.about.slice(0, 155));
  const isCrisis = c.type === 'crisis';
  const hasAgendas = c.agendas.length > 0;

  $('#c-hero').innerHTML = `
    <div class="page-hero__top"><span class="label">${COMMITTEE_TYPES[c.type]} committee</span>
      <nav class="crumbs" aria-label="Breadcrumb"><a href="committees.html">Committees</a><span>/</span><span>${esc(c.abbr)}</span></nav></div>
    <div class="cd-hero__grid">
      <div><h1 class="page-hero__title" data-chars>${esc(c.abbr)}</h1><p class="lede" data-reveal style="margin-top:24px">${esc(sameName ? c.alt : c.name)}</p></div>
      <i class="cd-emblem" style="-webkit-mask-image:url('${emblemOf(c)}');mask-image:url('${emblemOf(c)}')" role="img" aria-label="${esc(c.name)} emblem"></i>
    </div>`;

  $('#c-body').innerHTML = `
    <dl class="cd-side" data-reveal>
      <div><dt>Committee</dt><dd>${esc(c.name)}</dd></div>
      <div><dt>Focus</dt><dd>${esc(c.alt)}</dd></div>
      <div><dt>Format</dt><dd>${COMMITTEE_TYPES[c.type]}</dd></div>
      ${c.room ? `<div><dt>Room</dt><dd>${esc(c.room)}</dd></div>` : ''}
    </dl>
    <div class="cd-main">
      <span class="label">${c.classified || c.agendas.length === 1 ? 'Agenda' : isCrisis ? 'Format' : 'Agendas'}</span>
      ${c.classified
        ? `<p class="cd-crisis" data-reveal>Classified.</p><p class="cd-about" data-reveal style="margin-bottom:32px">${isCrisis ? 'A live crisis committee. The brief is revealed to delegates when the committee convenes.' : 'The agenda is revealed to delegates when the committee convenes.'}</p>`
        : isCrisis
        ? '<p class="cd-crisis" data-reveal>A live crisis committee. Updates arrive as the committee unfolds, with no fixed agenda.</p>'
        : hasAgendas
          ? `<ol class="agendas">${c.agendas.map((a, k) => `<li data-reveal><span>${String(k + 1).padStart(2, '0')}</span><p>${esc(a)}</p></li>`).join('')}</ol>`
          : '<p class="cd-crisis" data-reveal>Coming soon. SODMUN V agendas are announced with the background guides.</p>'}
      <span class="label">About the committee</span>
      <p class="cd-about" data-reveal>${esc(c.about)}</p>
      <div class="btn-row" style="margin-top:32px">
        <a class="btn" href="${SITE.backgroundGuides}" target="_blank" rel="noopener"><span>Background Guide</span>${ICON.out}</a>
        <a class="btn btn--ghost" href="applications.html"><span>Register</span></a>
      </div>
    </div>`;

  $('#c-pager').innerHTML = `
    <a href="committee.html?c=${prev.id}"><span class="label label--plain">Previous</span><strong>${esc(prev.abbr)}</strong></a>
    <a href="committee.html?c=${next.id}"><span class="label label--plain">Next</span><strong>${esc(next.abbr)}</strong></a>`;
});
