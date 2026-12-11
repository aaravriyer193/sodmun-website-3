import { start } from '../inner/common.js';
import { $, esc } from '../lib/shell.js';
import { COMMITTEES, BATCHES, SCHEDULE } from '../data/data.js';

// Committees that have a timetable, in the usual order.
const LIST = COMMITTEES.filter((c) => BATCHES[1].includes(c.id) || BATCHES[2].includes(c.id));
const batchOf = (id) => (BATCHES[1].includes(id) ? 1 : 2);
const roomOf = (c) => (c.room ? `Room ${c.room}` : 'Room to be confirmed');

const clock = (hhmm, meridiem = true) => {
  const [h, m] = hhmm.split(':').map(Number);
  const t = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
  return meridiem ? `${t} ${h < 12 ? 'AM' : 'PM'}` : t;
};
const range = (s) => {
  if (!s.end) return `${clock(s.start)} onwards`;
  const same = (+s.start.slice(0, 2) < 12) === (+s.end.slice(0, 2) < 12);
  return `${clock(s.start, !same)} – ${clock(s.end)}`;
};
const fmtDay = (iso) => new Date(`${iso}T12:00:00+04:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Dubai' });
const pin = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';

start(() => {
  const fromUrl = (new URLSearchParams(location.search).get('c') || '').toLowerCase();
  let current = LIST.find((c) => c.id === fromUrl) || LIST[0];

  const draw = () => {
    const c = current, batch = batchOf(c.id), room = roomOf(c);
    $('#sc-pick').innerHTML = LIST.map((x) => `<button type="button" role="tab" class="sc-chip${x === c ? ' is-on' : ''}" aria-selected="${x === c}" data-id="${x.id}" title="${esc(x.name)}">${esc(x.abbr)}</button>`).join('');
    $('#sc-viewing').innerHTML = `<strong>${esc(c.name)}</strong><span>${esc(room)}</span><span>Batch ${batch}</span>`;
    $('#sc-days').innerHTML = SCHEDULE[batch].map((d) => `
      <section class="sc-day">
        <div class="sc-day__head"><span class="sc-day__label">${d.label}</span><h3 class="sc-day__date">${fmtDay(d.date)}</h3></div>
        <ol class="sc-list">${d.sessions.map((s) => {
          const inRoom = s.place === 'ROOM';
          return `<li class="${inRoom ? 'is-session' : ''}"><span class="sc-time">${range(s)}</span><span class="sc-what"><strong>${esc(s.title)}</strong><span class="sc-place">${pin}${esc(inRoom ? room : s.place)}</span></span></li>`;
        }).join('')}</ol>
      </section>`).join('');
  };

  $('#sc-pick').addEventListener('click', (e) => {
    const b = e.target.closest('.sc-chip'); if (!b) return;
    current = LIST.find((c) => c.id === b.dataset.id) || current;
    history.replaceState(null, '', `?c=${current.id}`);
    draw();
  });
  draw();

  $('#sc-rooms').innerHTML = `
    <table class="sc-table">
      <thead><tr><th>Committee</th><th>Room</th><th>Batch</th></tr></thead>
      <tbody>${LIST.map((c) => `
        <tr><td><a class="sc-link" href="committee.html?c=${c.id}"><b>${esc(c.abbr)}</b><span>${esc(c.abbr === c.name ? c.alt : c.name)}</span></a></td>
        <td class="${c.room ? '' : 'is-tbc'}">${c.room ? esc(c.room) : 'To be confirmed'}</td><td>${batchOf(c.id)}</td></tr>`).join('')}
      </tbody>
    </table>`;
});
