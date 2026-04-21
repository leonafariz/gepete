# Berinama MVP

Implementasi awal dari PRD **Berinama** sebagai marketplace kosmetik dengan fokus trust & compliance.

## Fitur yang sudah diimplementasikan

- Browse & search produk dengan filter kategori, brand, rating, harga, dan status BPOM verified.
- Product detail dengan nomor BPOM, status verifikasi, expired date, dan add-to-cart.
- Cart + checkout sederhana (alamat, metode pembayaran) + order tracking status dasar.
- Registrasi seller dengan dokumen legal (NIB, izin usaha, NPWP opsional).
- Seller dashboard untuk upload produk (otomatis status `Pending`).
- Admin panel untuk verifikasi seller (`Basic`, `Verified`, `Trusted Seller`) dan verifikasi produk (`Pending` / `Verified`).

## Menjalankan aplikasi

```bash
npm install
npm run start
```

Aplikasi berjalan di `http://localhost:3000`.

## Struktur utama

- `src/app.js` — aplikasi Node.js HTTP server + in-memory store.
- `public/styles.css` — styling sederhana.
- `docs/PRD_BERINAMA.md` — dokumen PRD sumber requirement.
