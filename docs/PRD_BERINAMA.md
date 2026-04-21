# PRD — BERINAMA (Beauty Marketplace Web App)

## 1) Overview

**Nama produk:** Berinama  
**Platform:** Web app  
**Kategori:** Marketplace kosmetik & beauty  

### Problem statement
Marketplace umum masih dibanjiri produk kosmetik ilegal/palsu. Konsumen sulit memverifikasi keamanan produk, sementara brand/distributor resmi kalah visibilitas dengan seller abu-abu.

### Value utama
Berinama diposisikan sebagai marketplace kosmetik **legal & terpercaya** dengan diferensiasi:
- Seller wajib lolos verifikasi legal.
- Produk wajib punya data compliance (minimal nomor BPOM).
- Transparansi status verifikasi seller dan produk di UI.

---

## 2) Target Users

### Primary
- Perempuan 18–40 tahun.
- Pengguna skincare/makeup yang peduli keamanan, keaslian, dan asal-usul produk.

### Secondary
- Brand kosmetik lokal.
- Distributor resmi.
- Klinik kecantikan.

---

## 3) Core Value Proposition

**Janji produk:** “Marketplace kosmetik paling aman & legal di Indonesia.”

### Definisi “trust” (harus terukur)
1. Seller memiliki dokumen legal yang valid.
2. Produk menampilkan nomor BPOM.
3. Produk/seller memiliki status verifikasi yang jelas.
4. Pengguna bisa melaporkan indikasi fraud.

> Risiko fatal: jika verifikasi longgar, Berinama jatuh menjadi “marketplace umum versi kecil” tanpa keunggulan kompetitif.

---

## 4) Product Scope

## 4.1 Buyer Side (MVP)

### A. Browse & Search
- Kategori: skincare, makeup, haircare, bodycare.
- Filter: BPOM verified, brand resmi, rating, rentang harga.

### B. Product Detail
- Foto produk.
- Deskripsi dan komposisi singkat.
- Nomor BPOM.
- Status verifikasi produk (Verified / Pending).
- Rating dan review.

### C. Cart & Checkout
- Keranjang belanja.
- Alamat pengiriman.
- Metode pembayaran terintegrasi payment gateway.
- Ongkir otomatis.

### D. Order Tracking
- Status: Diproses → Dikirim → Selesai.

## 4.2 Seller Side (MVP)

### A. Registrasi Seller (KRITIS)
Dokumen wajib:
- NIB.
- Izin usaha kosmetik.
- Bukti/sertifikat BPOM produk (atau data terkait produk yang diunggah).

Dokumen opsional (direkomendasikan):
- NPWP.

### B. Seller Dashboard
- Kelola produk.
- Kelola stok.
- Kelola pesanan.
- Lihat ringkasan penjualan.

### C. Product Upload
- Nama produk.
- Brand.
- Nomor BPOM.
- Tanggal kedaluwarsa.
- Foto produk.

## 4.3 Admin Panel (MVP)

### A. Verifikasi Seller
- Review dokumen.
- Approve / reject dengan alasan.
- Flag risiko untuk audit.

### B. Verifikasi Produk
- Validasi format dan konsistensi nomor BPOM.
- Simpan histori keputusan verifikasi.

### C. Monitoring & Moderasi
- Deteksi seller berisiko.
- Takedown listing bermasalah.
- Monitor review manipulatif dan complaint.

---

## 5) Verification Engine (Core)

### Level verifikasi seller
1. **Basic**: dokumen diunggah, belum dicek.
2. **Verified**: lolos verifikasi admin.
3. **Trusted Seller**: lolos periode performa minimum (mis. 90 hari, fraud rendah, complaint rendah).

### Prinsip desain
- Tahap awal: human-in-the-loop (manual review).
- Validasi otomatis hanya untuk rule-based checks (format data, kelengkapan, duplikasi).
- Semua keputusan verifikasi harus audit-able.

### Future enhancements
- Integrasi API BPOM (jika tersedia & stabil).
- Risk scoring / anomaly detection untuk fraud.

---

## 6) End-to-End User Flows

### Buyer flow
Landing → Browse/Search → Product Detail → Add to Cart → Checkout → Track Order → Review.

### Seller flow
Register → Upload dokumen → Menunggu verifikasi → Approve → Upload produk → Kelola pesanan.

### Admin flow
Review queue seller → Verifikasi/reject → Review queue produk → Monitoring fraud/complaint.

---

## 7) Revenue Model

### Primary
- Komisi transaksi: 2–10% (berdasarkan kategori atau tier seller).

### Secondary
- Featured listing.
- Iklan internal.
- Subscription seller (fitur analitik/promosi lanjutan).

### Risiko monetisasi
- Tanpa demand kuat, seller menolak biaya tambahan.
- Monetisasi agresif terlalu awal bisa menghambat supply onboarding.

---

## 8) MVP Boundary (Strict)

### Include (wajib launch)
- Registrasi user dan seller.
- Upload dokumen seller.
- Verifikasi manual admin.
- Listing produk terverifikasi.
- Checkout sederhana + payment gateway.
- Tracking pesanan basic.

### Exclude (tunda)
- AI recommendation.
- Loyalty/gamification.
- Social feed & live shopping.
- Fitur cross-border.

---

## 9) Recommended Tech Stack

### Frontend
- React + Tailwind (scale-ready) **atau** HTML/Tailwind/JS untuk iterasi cepat.

### Backend
- Node.js + Express (API).
- Supabase/Firebase (auth + DB cepat untuk MVP).

### Infra
- Cloud object storage untuk dokumen legal & gambar produk.
- Queue sederhana untuk proses verifikasi dokumen.

### Payments & logistics
- Midtrans / Xendit.
- Integrasi ongkir domestik sesuai penyedia yang dipilih.

---

## 10) Critical Risks & Mitigation

1. **Supply rendah (seller resmi terbatas)**  
   Mitigasi: onboarding terkurasi 20–50 seller terlebih dahulu sebelum scale.

2. **Biaya verifikasi tinggi**  
   Mitigasi: SLA verifikasi, template checklist admin, pre-validation otomatis.

3. **Trust vs growth conflict**  
   Mitigasi: standar verifikasi tidak dinegosiasikan; growth channel menonjolkan trust proof.

4. **Akuisisi user berat vs marketplace besar**  
   Mitigasi: positioning tunggal “lebih aman dan asli,” konten edukasi BPOM, social proof.

---

## 11) Go-To-Market (Realistis)

### Fase 1 — Seed Supply
- Rekrut 20–50 seller resmi (brand lokal/distributor sah/klinik).
- Fokus kategori hero (mis. skincare) agar demand terkonsentrasi.

### Fase 2 — Trust Content
- Konten edukasi “cara cek produk legal”.
- Aktivasi micro-influencer dengan angle original-vs-fake awareness.

### Fase 3 — Controlled Expansion
- Buka kategori tambahan setelah KPI trust stabil.
- Tambah fitur monetisasi bertahap.

---

## 12) Success Metrics (North Star + Guardrails)

### Growth
- Conversion rate.
- Repeat purchase rate.
- GMV bulanan.

### Trust & safety
- % seller verified.
- Fraud rate.
- Complaint rate.
- Takedown turnaround time.
- Verification turnaround time (SLA).

### Ops
- Cost per verified seller.
- Verification backlog.

---

## 13) Positioning Statement

Berinama bukan “marketplace umum versi kecil.”  
Berinama adalah **marketplace kosmetik paling aman di Indonesia** dengan compliance sebagai inti produk.

---

## 14) Common Blind Spots (Checklist)

- Overbuild fitur, underbuild trust engine.
- Fokus UI tapi abai audit trail compliance.
- Tidak menyiapkan supply awal sebelum akuisisi demand.
- Verifikasi jadi bottleneck karena SLA/admin capacity tidak dirancang sejak awal.

---

## 15) Non-Functional Requirements (Tambahan penting)

- Keamanan data dokumen legal (at-rest encryption + role-based access).
- Audit log untuk keputusan verifikasi.
- Monitoring downtime payment & order pipeline.
- Back-office observability untuk queue verifikasi.
- Kebijakan retensi dokumen sesuai regulasi yang berlaku.

---

## 16) MVP Acceptance Criteria

1. Seller tidak bisa aktif berjualan sebelum status **Verified**.
2. Produk tampil ke buyer hanya jika lolos validasi minimum compliance.
3. Buyer selalu melihat status verifikasi seller/produk di UI.
4. Admin bisa approve/reject seller dengan alasan terstruktur.
5. Semua status order berpindah melalui state machine yang valid.
