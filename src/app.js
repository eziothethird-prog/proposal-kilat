import { RATECARD } from './ratecard.js';
import { parseBrief } from './parse.js';
import { buildProposal, toWhatsApp, rupiah } from './proposal.js';
import { SAMPLES } from './samples.js';

const $ = (s) => document.querySelector(s);
const brief = $('#brief');
const fields = $('#fields');
const senderForm = $('#sender');
const doc = $('#doc');
const status = $('#status');
const SENDER_KEY = 'proposal-kilat:sender';

let quotes = {}; // addon id -> kalimat brief yang memicunya
let sampleIdx = 0;
let current = null;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// --- Pilihan paket dan add-on dari rate card ---
$('#packages').innerHTML = RATECARD.packages
  .map(
    (p) => `<label class="choice"><input type="radio" name="package" value="${p.id}">
      <span class="choice-name">${esc(p.name)}</span><span class="choice-price">${rupiah(p.price)}</span>
      <span class="choice-desc">${esc(p.desc)}</span></label>`,
  )
  .join('');
$('#addons').innerHTML = RATECARD.addons
  .map(
    (a) => `<label class="choice"><input type="checkbox" name="addon" value="${a.id}">
      <span class="choice-name">${esc(a.name)}</span><span class="choice-price">${a.price ? rupiah(a.price) : 'termasuk'}</span>
      <span class="choice-desc" data-quote="${a.id}"></span></label>`,
  )
  .join('');
$('#retainer-label').textContent = `${RATECARD.retainer.name} (${rupiah(RATECARD.retainer.price)}/bulan), opsional`;
fields.elements.package[0].checked = true;

// --- Identitas pengirim, disimpan lokal ---
const saved = JSON.parse(localStorage.getItem(SENDER_KEY) ?? '{}');
for (const [k, v] of Object.entries(saved)) if (senderForm.elements[k]) senderForm.elements[k].value = v;
senderForm.addEventListener('input', () => {
  localStorage.setItem(SENDER_KEY, JSON.stringify(Object.fromEntries(new FormData(senderForm))));
  render();
});

function readBrief() {
  const text = brief.value.trim();
  if (!text) {
    flash('Brief masih kosong.');
    brief.focus();
    return;
  }
  const r = parseBrief(text, RATECARD);
  const f = fields.elements;
  for (const k of ['contact', 'business', 'businessType', 'city', 'deadline']) f[k].value = r[k];
  f.budget.value = r.budget ? r.budget.max.toLocaleString('id-ID') : '';
  f.package.value = r.packageId;
  quotes = Object.fromEntries(r.addons.map((a) => [a.id, a.quote]));
  for (const box of f.addon) box.checked = box.value in quotes;
  for (const el of document.querySelectorAll('[data-quote]')) {
    const q = quotes[el.dataset.quote];
    el.textContent = q ? `Dari brief: “${q.length > 70 ? q.slice(0, 70) + '…' : q}”` : '';
  }
  render();
  const n = r.addons.length;
  flash(`Terbaca: paket ${RATECARD.packages.find((p) => p.id === r.packageId).name.toLowerCase()}, ${n} tambahan. Cek isian di kiri.`);
}

function state() {
  const f = fields.elements;
  const budgetMax = Number(f.budget.value.replace(/\D/g, ''));
  return {
    fields: {
      contact: f.contact.value.trim(),
      business: f.business.value.trim(),
      businessType: f.businessType.value.trim(),
      city: f.city.value.trim(),
      deadline: f.deadline.value.trim(),
    },
    budget: budgetMax ? { max: budgetMax } : null,
    packageId: f.package.value,
    addonIds: [...f.addon].filter((b) => b.checked).map((b) => b.value),
    withRetainer: f.retainer.checked,
    sender: Object.fromEntries(new FormData(senderForm)),
  };
}

function render() {
  if (!brief.value.trim() && !current) return;
  const s = state();
  const p = buildProposal({ ratecard: RATECARD, ...s });
  current = { p, ...s };
  const { fields: c, sender } = s;
  const today = new Date();
  const fmtDate = (d) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const valid = new Date(today.getTime() + RATECARD.terms.validDays * 864e5);
  const number = `PK-${today.toISOString().slice(2, 10).replace(/-/g, '')}`;
  const who = c.business || 'Calon klien';
  const where = [c.businessType, c.city].filter(Boolean).join(', ');

  doc.innerHTML = `
    <header class="doc-head">
      <div>
        <p class="doc-from">${esc(sender.name || 'Nama Anda')}</p>
        <p class="doc-meta">${[sender.phone, sender.email, sender.site].filter(Boolean).map(esc).join(' · ') || 'Isi identitas Anda di panel kiri'}</p>
      </div>
      <dl class="doc-ref"><dt>No.</dt><dd>${number}</dd><dt>Tanggal</dt><dd>${fmtDate(today)}</dd></dl>
    </header>

    <h1 class="doc-title">Penawaran ${esc(p.pkg.name.toLowerCase())}<br><span>untuk ${esc(who)}</span></h1>
    <p class="doc-to">Kepada ${c.contact ? `Kak ${esc(c.contact)}` : 'Bapak/Ibu'}${where ? `, ${esc(where)}` : ''}.</p>

    <h2>Yang dibutuhkan</h2>
    <p>${esc(summary(c, p))}</p>

    <h2>Lingkup kerja dan harga</h2>
    <table class="doc-table">
      <thead><tr><th scope="col">Pekerjaan</th><th scope="col" class="num">Harga</th></tr></thead>
      <tbody>
        ${p.items.map((i) => `<tr><td>${esc(i.name)}${i.desc ? `<small>${esc(i.desc)}</small>` : ''}</td><td class="num">${i.price ? rupiah(i.price) : 'termasuk'}</td></tr>`).join('')}
      </tbody>
      <tfoot><tr><th scope="row">Total</th><td class="num">${rupiah(p.total)}</td></tr></tfoot>
    </table>
    ${p.phase2.length ? `<p class="doc-note">Supaya pas dengan budget ${rupiah(s.budget.max)}, pekerjaan berikut kami sarankan di tahap 2 (${rupiah(p.phase2Total)}): ${p.phase2.map((i) => esc(i.name)).join(', ')}.</p>` : ''}
    ${p.overBudget ? `<p class="doc-note warn">Paket utama saja sudah di atas budget yang disebut. Pertimbangkan paket yang lebih kecil.</p>` : ''}

    <div class="doc-cols">
      <div><h3>Sudah termasuk</h3><ul>${RATECARD.included.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h3>Tidak termasuk</h3><ul>${RATECARD.excluded.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>

    <h2>Jadwal dan pembayaran</h2>
    <ol class="doc-steps">
      <li><strong>DP ${RATECARD.terms.dpPercent}%: ${rupiah(p.dp)}.</strong> Pengerjaan dimulai setelah DP masuk.</li>
      <li><strong>±${p.days} hari kerja</strong> sampai versi siap dicek${c.deadline ? ` (target klien: ${esc(c.deadline)})` : ''}.</li>
      <li><strong>Pelunasan ${rupiah(p.rest)}</strong> saat website disetujui, sebelum tayang di domain.</li>
    </ol>
    ${p.retainer ? `<p class="doc-note">Opsional setelah tayang: <strong>${esc(p.retainer.name)}</strong>, ${rupiah(p.retainer.price)}/bulan. ${esc(p.retainer.desc)}</p>` : ''}

    <footer class="doc-foot">Penawaran berlaku sampai ${fmtDate(valid)}. Balas pesan ini untuk lanjut atau minta penyesuaian.</footer>
  `;
  $('#copy-wa').disabled = false;
  $('#print').disabled = false;
}

function summary(c, p) {
  const chosen = p.items.slice(1).filter((i) => i.price).map((i) => i.name);
  const base = `${c.business || 'Usaha Anda'} membutuhkan ${p.pkg.name.toLowerCase()}`;
  return chosen.length ? `${base}, dilengkapi ${chosen.join(', ')}.` : `${base}.`;
}

let flashTimer;
function flash(msg) {
  status.textContent = msg;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => (status.textContent = ''), 5000);
}

$('#read').addEventListener('click', readBrief);
brief.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) readBrief();
});
$('#sample').addEventListener('click', () => {
  brief.value = SAMPLES[sampleIdx++ % SAMPLES.length];
  readBrief();
});
fields.addEventListener('input', render);
fields.addEventListener('submit', (e) => e.preventDefault());
$('#print').addEventListener('click', () => window.print());
$('#copy-wa').addEventListener('click', async () => {
  const text = toWhatsApp({ p: current.p, fields: current.fields, sender: current.sender, ratecard: RATECARD });
  try {
    await navigator.clipboard.writeText(text);
    flash('Ringkasan tersalin. Tempel di chat klien.');
  } catch {
    flash('Browser menolak akses clipboard. Coba lagi dari tab yang aktif.');
  }
});
