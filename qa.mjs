export default async function run(page) {
  const results = {};

  // Buka tab Pesan -> chat pertama
  await page.getByRole('button', { name: /Messages|Pesan|Chat/ }).first().click().catch(() => { });
  await page.getByRole('button', { name: /^Pesan/ }).first().click();
  await page.waitForTimeout(600);
  const listText = await page.locator('body').innerText();
  results.noStatusLaporanSelesai = !/Status laporan: Selesai/.test(listText);
  results.noSistemPesan = !/Pengajuan klaim diterima|Permintaan verifikasi kepemilikan diajukan|Verifikasi disetujui untuk/.test(listText);

  // Buka chat room desktop-less: klik salah satu percakapan
  await page.getByRole('button', { name: /Rina A\.|Budi W\.|Andi R\.|Fajar S\./ }).first().click();
  await page.waitForTimeout(600);
  const chatText = await page.locator('body').innerText();
  results.chatNoSystem = !/Pengajuan klaim diterima|Permintaan verifikasi kepemilikan diajukan|Verifikasi disetujui untuk|Status laporan: Selesai/.test(chatText);

  return results;
}