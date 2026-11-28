// Menyusun angka proposal: item, total, tahap 2, durasi, termin.

export const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export function buildProposal({ ratecard, packageId, addonIds, budget, withRetainer }) {
  const pkg = ratecard.packages.find((p) => p.id === packageId) ?? ratecard.packages[0];
  const included = new Set(pkg.includes ?? []);
  // Ikuti urutan rate card supaya prioritas tahap 2 konsisten.
  const addons = ratecard.addons.filter((a) => addonIds.includes(a.id) && !included.has(a.id));

  const phase1 = [...addons];
  const phase2 = [];
  const sum = (list) => pkg.price + list.reduce((s, a) => s + a.price, 0);
  if (budget?.max) {
    // Paket utama tidak pernah dipindah; add-on prioritas terendah keluar lebih dulu.
    while (sum(phase1) > budget.max && phase1.some((a) => a.price > 0)) {
      const idx = phase1.findLastIndex((a) => a.price > 0);
      phase2.unshift(phase1.splice(idx, 1)[0]);
    }
  }

  const total = sum(phase1);
  const days = pkg.days + phase1.reduce((s, a) => s + a.days, 0);
  const dp = Math.round((total * ratecard.terms.dpPercent) / 100);
  return {
    pkg,
    items: [{ name: pkg.name, desc: pkg.desc, price: pkg.price }, ...phase1.map((a) => ({ name: a.name, price: a.price }))],
    phase2: phase2.map((a) => ({ name: a.name, price: a.price })),
    phase2Total: phase2.reduce((s, a) => s + a.price, 0),
    total,
    days,
    dp,
    rest: total - dp,
    overBudget: Boolean(budget?.max && total > budget.max),
    retainer: withRetainer ? ratecard.retainer : null,
  };
}

export function toWhatsApp({ p, fields, sender, ratecard }) {
  const lines = [
    `Halo ${fields.contact ? `Kak ${fields.contact}` : 'Kak'}, berikut ringkasan penawaran website${fields.business ? ` untuk *${fields.business}*` : ''}:`,
    '',
    ...p.items.map((i) => `• ${i.name}: ${i.price ? rupiah(i.price) : 'termasuk'}`),
    '',
    `*Total: ${rupiah(p.total)}*`,
    `Pengerjaan: ±${p.days} hari kerja setelah DP masuk.`,
    `Pembayaran: DP ${ratecard.terms.dpPercent}% (${rupiah(p.dp)}), pelunasan saat website siap tayang.`,
  ];
  if (p.phase2.length) {
    lines.push('', `Supaya pas dengan budget, ini bisa dikerjakan di tahap 2 (${rupiah(p.phase2Total)}):`);
    lines.push(...p.phase2.map((i) => `• ${i.name}`));
  }
  if (p.retainer) lines.push('', `Opsional: ${p.retainer.name} ${rupiah(p.retainer.price)}/bulan.`);
  lines.push('', `Penawaran berlaku ${ratecard.terms.validDays} hari. Proposal lengkap saya kirim dalam PDF.`);
  if (sender.name) lines.push('', sender.name);
  return lines.join('\n');
}
