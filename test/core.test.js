import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATECARD } from '../src/ratecard.js';
import { parseBrief, parseBudget, parseDeadline } from '../src/parse.js';
import { buildProposal, toWhatsApp } from '../src/proposal.js';
import { SAMPLES } from '../src/samples.js';

const ids = (r) => r.addons.map((a) => a.id).sort();

test('katering: nama, kota, budget rentang, negasi logo', () => {
  const r = parseBrief(SAMPLES[0], RATECARD);
  assert.equal(r.contact, 'Rina');
  assert.equal(r.business, 'Dapur Bu Sri');
  assert.equal(r.businessType, 'Katering');
  assert.equal(r.city, 'Semarang');
  assert.deepEqual(r.budget, { min: 2_000_000, max: 3_000_000 });
  assert.equal(r.deadline, 'sebelum lebaran');
  assert.deepEqual(ids(r), ['catalog', 'domain', 'gallery', 'whatsapp']);
  assert.equal(r.packageId, 'landing');
});

test('klinik: nama dalam kutip, domain sudah punya, paket profil', () => {
  const r = parseBrief(SAMPLES[1], RATECARD);
  assert.equal(r.business, 'Senyum Sehat');
  assert.equal(r.businessType, 'Klinik');
  assert.equal(r.city, 'Makassar');
  assert.deepEqual(r.budget, { min: 4_000_000, max: 4_000_000 });
  assert.equal(r.deadline, 'dalam 3 minggu');
  assert.ok(!ids(r).includes('domain'));
  assert.ok(['admin', 'bilingual', 'booking', 'maps'].every((id) => ids(r).includes(id)));
  assert.equal(r.packageId, 'company');
});

test('toko online: paket shop, blog dinegasi', () => {
  const r = parseBrief(SAMPLES[2], RATECARD);
  assert.equal(r.packageId, 'shop');
  assert.equal(r.business, 'Hijab Alya');
  assert.ok(!ids(r).includes('blog'));
  assert.deepEqual(r.budget, { min: 7_000_000, max: 7_000_000 });
});

test('format budget lain', () => {
  assert.deepEqual(parseBudget('budget 1,5 juta'), { min: 1_500_000, max: 1_500_000 });
  assert.deepEqual(parseBudget('dana Rp 2.500.000 ya'), { min: 2_500_000, max: 2_500_000 });
  assert.deepEqual(parseBudget('omzet 50 juta. budget 800rb'), { min: 800_000, max: 800_000 });
  assert.equal(parseBudget('belum tahu'), null);
  assert.equal(parseDeadline('butuh secepatnya kak'), 'secepatnya');
});

test('proposal: lewat budget memindah add-on termurah prioritas ke tahap 2', () => {
  const r = parseBrief(SAMPLES[1], RATECARD);
  const p = buildProposal({ ratecard: RATECARD, packageId: r.packageId, addonIds: r.addons.map((a) => a.id), budget: r.budget });
  assert.ok(p.total <= 4_000_000, `total ${p.total}`);
  assert.ok(p.phase2.length > 0);
  assert.equal(p.items[0].name, 'Website profil usaha');
  assert.equal(p.dp + p.rest, p.total);
});

test('proposal: paket shop tidak menagih katalog dua kali', () => {
  const p = buildProposal({ ratecard: RATECARD, packageId: 'shop', addonIds: ['catalog', 'whatsapp'], budget: null });
  assert.equal(p.total, 6_000_000);
  assert.ok(!p.items.some((i) => i.name.startsWith('Katalog')));
});

test('teks WhatsApp memuat total dan DP', () => {
  const p = buildProposal({ ratecard: RATECARD, packageId: 'landing', addonIds: ['whatsapp'], budget: null });
  const txt = toWhatsApp({ p, fields: { contact: 'Rina', business: 'Dapur Bu Sri' }, sender: { name: 'Studio Web' }, ratecard: RATECARD });
  assert.match(txt, /Kak Rina/);
  assert.match(txt, /\*Total: Rp\s1\.500\.000\*/);
  assert.match(txt, /DP 50%/);
});
