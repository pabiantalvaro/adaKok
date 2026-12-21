# Asisten Operasional Agentic untuk Pengusaha (Multi-Usaha)

*PRODUCT REQUIREMENTS DOCUMENT · PRODUCTION WEB-FIRST & WHATSAPP SYSTEM*

Spesifikasi produk dan arsitektur aplikasi web produksi (**Web-First**) yang terintegrasi dengan **WhatsApp Business Cloud API** dan **channel online delivery (fokus awal: GoFood via GoBiz Developer Portal)** untuk membantu pengusaha lintas jenis usaha menutup siklus operasional: **catat → prediksi → putuskan → minta izin → eksekusi → verifikasi** secara sadar kas dan aman secara desain.

| VERSI DOKUMEN | TANGGAL | PLATFORM | STATUS |
| :--- | :--- | :--- | :--- |
| **Versi 2.4 (Produksi)** | **20 Desember 2026** | **Web App (Utama) + WA Cloud API + GoFood API** | **Siap Pengembangan** |

> **Cakupan Sistem Produksi (Tanpa Simulator)**
> - **Web App sebagai pusat kendali & pemantauan utama:** Manajemen master data (menu/BOM, bahan & batch FEFO, supplier, karyawan), dashboard stok & kas real-time dengan visual kaya, pengaturan kuota channel (*dine-in* vs *online*), pusat persetujuan sinkron dua arah, serta laporan keuangan.
> - **WhatsApp Business Cloud API sebagai *companion* lapangan:** Input cepat (*voice note*, foto nota, chat singkat), tombol balas cepat persetujuan, komunikasi keluar ke supplier/pelanggan, OTP login, serta dukungan HP operasional staf untuk **reservasi/booking dan pesanan takeaway**.
> - **Integrasi Online Delivery (fokus awal GoFood — Jalur Resmi):** Koneksi resmi melalui **GoBiz Developer Portal** untuk menerima pesanan GoFood langsung ke sistem, memotong stok BOM bersama, serta menyinkronkan status *tersedia/habis* ke GoFood.
> - **Keamanan & determinisme produksi:** Verifikasi tanda tangan webhook HMAC, isolasi multi-tenant, Policy Engine 3 tier dengan batas default terukur, Trust Ladder, dan rumus deterministik baku di luar LLM.

> **Ringkasan Pembaruan v2.4 (dari v2.3)**
> 1. **Penegasan arah Web-First:** Web App ditetapkan sebagai antarmuka utama pemantauan & kendali; WhatsApp difokuskan sebagai *companion* lapangan dan jalur komunikasi pihak luar.
> 2. **Reservasi & takeaway via HP operasional staf:** Dukungan pencatatan order dari chat WA reservasi/booking & takeaway yang biasa dipegang staf.
> 3. **Kuota & buffer per channel (*Online vs Dine-In*):** Stok bahan baku tetap 1 kolam bersama, sementara pemilik dapat mengatur *safety buffer* atau kuota harian terpisah antara order lokal dan online.
> 4. **Integrasi resmi GoFood (`FR-OF`):** Pencatatan jalur resmi **GoBiz Developer Portal** (`App ID`, `Secret`, `Partner ID`, `Relay Secret`, `Outlet ID`), komisi platform pada margin, serta catatan perbandingan ShopeeFood vs GoFood dan opsi agregator (Rilis 2.0).

## DAFTAR ISI

1. Ringkasan Eksekutif
2. Latar Belakang dan Masalah
3. Tujuan dan Non-Tujuan (Rilis 1.0)
4. Pengguna Sasaran
5. Prinsip Produk
6. Ruang Lingkup Rilis Produksi
7. Kebutuhan Fungsional & Kriteria Penerimaan
8. Alur End-to-End & State Machine
9. Kebijakan Risiko, Policy Engine & Trust Ladder
10. Kebutuhan Non-Fungsional (NFR)
11. Arsitektur Produksi, Rumus & Model Data
12. Pengalaman Pengguna (Web-First & WhatsApp)
13. Metrik Keberhasilan & Observabilitas
14. Risiko Produksi dan Mitigasi
15. Rencana Pengembangan & Peta Jalan
16. Keputusan Teknis & Glosarium

## 1. Ringkasan Eksekutif

Produk ini adalah platform web (**Web-First**) dan asisten operasional agentic untuk **pengusaha lintas jenis usaha** di Indonesia (baik kuliner/F&B, ritel, perdagangan, maupun usaha operasional lainnya). Aplikasi web menjadi **panggung utama** untuk pemantauan stok, kas, kuota channel, master data, antrean persetujuan, jejak audit, dan laporan keuangan. Di sisi lain, sistem terhubung langsung ke **WhatsApp Business Cloud API** sebagai *companion* cepat di lapangan—sekaligus menghubungkan **channel online delivery** (dimulai dari jalur resmi **GoFood / GoBiz Developer Portal**)—agar pemilik usaha dan karyawan dapat mencatat penjualan, memproses reservasi/takeaway, mengecek data dashboard, menyetujui pesanan supplier, dan menutup buku harian tanpa celah.

### Empat Pembeda Utama

1. **Sadar kas (cash-aware):** Setiap rekomendasi belanja dihitung terhadap kas cair yang benar-benar tersedia setelah dikurangi kewajiban jatuh tempo, bukan hanya sisa stok.
2. **Trust Ladder:** Otonomi agen naik bertahap berdasarkan rekam jejak persetujuan tanpa edit dan izin eksplisit pemilik, serta turun otomatis saat terjadi koreksi.
3. **Web-First + Companion WhatsApp (sinkron dua arah):** Visualisasi, tabel, dan kendali penuh ada di Web App yang kaya format, sementara input cepat, persetujuan darurat, reservasi/takeaway, dan komunikasi supplier/pelanggan berjalan mulus di WhatsApp asli.
4. **Aman secara desain (safe by design):** LLM tidak menghitung angka dan tidak mengeksekusi aksi berisiko langsung; seluruh kalkulasi dan gerbang izin dikendalikan oleh lapisan deterministik dan Policy Engine.

**Satu inti, banyak jenis usaha:** Saat onboarding di web atau WhatsApp, pengusaha memilih jenis usaha yang sesuai (Usaha Umum/Ritel, Kafe/F&B, Restoran, Toko Pakaian, atau Lainnya). Pilihan ini mengaktifkan paket vertikal di atas inti sistem yang sama (ledger kas, skor supplier, Policy Engine, Trust Ladder, audit log, Tanya Data Dashboard, kuota channel, dan integrasi WhatsApp). Pada Rilis 1.0, modul **Inti Universal (Ritel/Usaha Umum)** dan **Paket F&B/Kafe** aktif penuh, sedangkan modul vertikal spesialis lanjutan (Restoran bertingkat & matriks varian Toko Pakaian) diaktifkan bertahap.

## 2. Latar Belakang dan Masalah

Banyak pengusaha di Indonesia mengelola stok barang/bahan, kasbon pelanggan, utang supplier, pesanan online (GoFood/GrabFood/ShopeeFood), reservasi/takeaway di HP staf, dan pemesanan ulang secara terpisah melalui chat WhatsApp pribadi dan catatan manual. Pola kerja manual ini menimbulkan lima hambatan operasional:

- **Stockout atau bahan terbuang:** Bahan inti habis di jam sibuk sehingga omzet hilang (atau pesanan online terkena *cancel* karena stok lokal sudah habis), maupun bahan segar menumpuk lalu kedaluwarsa.
- **Belanja reaktif berbasis firasat:** Pemesanan ulang dilakukan tanpa perhitungan konsumsi harian, variasi akhir pekan, maupun ambang minimum.
- **Pemilihan supplier timpang:** Supplier dipilih hanya berdasarkan harga termurah tanpa mempertimbangkan *lead time*, MOQ, masa simpan, dan ketepatan pengiriman.
- **Belanja terputus dari posisi kas:** Saldo kas cair, tagihan jatuh tempo, komisi platform online, dan piutang kasbon tidak terhubung dengan rencana pembelian bahan.
- **Beban administrasi harian:** Saat outlet ramai, pemilik dan karyawan tidak sempat memindahkan catatan dari kasir, aplikasi merchant ojol, dan chat reservasi ke aplikasi inventori yang rumit.

Aplikasi kasir (POS) dan inventori konvensional bersifat **pasif**: sekadar merekam data historis tanpa membantu mengambil keputusan operasional yang aman dan siap eksekusi.

## 3. Tujuan dan Non-Tujuan (Rilis 1.0)

### 3.1 Tujuan Produk

| ID | Tujuan | Indikator Keberhasilan Produksi |
| :--- | :--- | :--- |
| **G1** | Mengurangi kejadian bahan habis (stockout) | Penurunan frekuensi kejadian stockout per minggu pada outlet aktif (baik lokal maupun online) dibanding 4 minggu sebelum adopsi. |
| **G2** | Menghemat waktu administrasi pemilik | Pengurangan waktu rekap harian, cek stok, dan penyusunan PO (menit/hari) yang diukur dari log penggunaan. |
| **G3** | Menghasilkan keputusan belanja sadar kas | 100% draf PO tidak melampaui Kas Tersedia (atau menampilkan alasan prioritisasi eksplisit saat kas kurang). |
| **G4** | Menjaga keamanan dan kendali pemilik | 0 pelanggaran kebijakan: 100% aksi Tier 2 dan Tier 3 tidak pernah tereksekusi tanpa persetujuan sah pemilik. |
| **G5** | Membangun kepercayaan bertahap | Peningkatan rasio draf keputusan agen yang disetujui pemilik tanpa edit (*approval-without-edit rate*). |
| **G6** | Menjaga ketersediaan stok lintas channel | Penurunan *cancel rate* pesanan online (GoFood) akibat bentrok dengan stok *dine-in*. |

### 3.2 Non-Tujuan (Rilis 1.0)

- **Disbursement pembayaran otomatis:** Sistem tidak memotong saldo rekening bank/e-wallet secara langsung; pembayaran ke supplier tetap dilakukan manual oleh pemilik (sistem hanya menyiapkan instruksi transfer atau *payment link*).
- **Multi-cabang & multi-bahasa:** Rilis 1.0 fokus pada usaha 1 outlet di Indonesia dengan bahasa Indonesia (termasuk bahasa campur/slang lokal).
- **Pengganti penuh mesin kasir (POS):** Produk ini melengkapi kasir melalui input web, chat WhatsApp, dan impor CSV POS/QRIS, bukan menggantikan perangkat cetak struk/EDC.
- **Penilaian kredit (*credit scoring*):** Rapor Usaha diekspor sebagai catatan keuangan rapi milik pelaku usaha, bukan skor kelayakan kredit resmi.
- **Modul vertikal spesialis lanjutan:** Fitur khusus seperti matriks *size-curve* pakaian atau manufaktur kompleks masuk fase ekspansi pasca-Rilis 1.0, sementara pengusaha lintas bidang sudah dapat menggunakan modul inti & stok umum sejak Rilis 1.0.
- **Integrasi *scraping* / non-resmi ke aplikasi merchant ojol:** Sistem tidak menggunakan *polling* portal tak resmi atau *Notification Forwarder* HP untuk membaca detail pesanan produksi karena rentan putus dan data item tidak lengkap.

## 4. Pengguna Sasaran

**Persona Utama: Pengusaha / Pemilik Usaha (Lintas Sektor)**

- Pemilik atau pengelola usaha di berbagai bidang (ritel, perdagangan, kafe, restoran, toko kelontong, maupun usaha operasional lainnya) tanpa batasan usia, jumlah karyawan, atau skala omzet tertentu.
- Menggunakan **aplikasi web** di HP/laptop sebagai pusat pemantauan live, pengaturan master data, pengaturan kuota channel (*dine-in vs online*), dan laporan usaha—serta **WhatsApp** untuk notifikasi cepat dan komunikasi eksternal.
- Mengelola stok barang/bahan baku, pesanan lokal maupun online delivery (GoFood/dll.), pembelian ke supplier (tunai maupun tempo), arus kas harian, dan pencatatan kasbon/piutang pelanggan.
- **Kebutuhan utama:** Mengetahui barang atau bahan apa yang perlu dibeli, dari supplier mana, berapa jumlahnya, bagaimana pembagian kuota lokal vs online, dan apakah posisi kas mencukupi—tanpa repot pencatatan manual berulang.

**Persona Sekunder: Karyawan Operasional (Staf Toko / Kasir / Gudang / Barista / Dapur)**

- Melaporkan penjualan harian, penerimaan barang, stok fisik, serta memproses **chat reservasi/booking dan pesanan takeaway** lewat HP operasional WhatsApp yang disediakan outlet.
- **Batasan RBAC:** Hanya dapat menginput penjualan/stok/takeaway dan menanyakan data operasional (sisa stok, daftar produk/resep, status barang habis); tidak dapat menyetujui PO, mengubah kuota/kebijakan risiko, atau melihat posisi kas/omzet/margin/kasbon.

## 5. Prinsip Produk

1. **Deterministik untuk angka, LLM untuk penalaran dan bahasa:** Seluruh kalkulasi stok, kas, forecast, skor supplier, kuota channel, dan margin dieksekusi oleh kode deterministik.
2. **Manusia memegang kendali keputusan berisiko:** Agen menyusun analisis dan draf; pemilik memegang keputusan akhir.
3. **Jujur terhadap ketidakpastian:** Setiap prediksi menampilkan rentang kepercayaan dan label keyakinan (rendah/sedang/tinggi).
4. **Bertanya, bukan menebak:** Input ambigu, item tak dikenal, atau hasil ekstraksi suara/foto berkeyakinan rendah wajib dikonfirmasi sebelum disimpan.
5. **Web-First untuk kendali, WhatsApp untuk kecepatan:** Dashboard, tabel, grafik, kuota channel, dan konfigurasi lengkap ada di Web App; input cepat, reservasi/takeaway lapangan, dan notifikasi penting hadir di WhatsApp.
6. **Satu kolam stok fisik, banyak channel jual:** Bahan baku dihitung terpusat agar pembukuan/BOM akurat; pemisahan *online vs dine-in* dilakukan pada lapisan aturan jual (*buffer/kuota*).
7. **Semua dapat dijelaskan dan dilacak:** Setiap keputusan menyediakan panel *"Kenapa?"* dan jejak audit append-only.

## 6. Ruang Lingkup Rilis Produksi

| Tahap Rilis | Cakupan Fitur |
| :--- | :--- |
| **Rilis 1.0 — Inti Produksi (P0)** | Aplikasi web multi-tenant (**Web-First**) + autentikasi OTP WhatsApp sungguhan; integrasi WhatsApp Business Cloud API (webhook teks, tombol interaktif, template keluar) + email supplier; CRUD Web (menu/BOM, bahan, supplier, karyawan, kebijakan); input transaksi natural & pengurangan stok live; forecast musiman & status menu habis; **Kuota & Buffer Channel (*Dine-In vs Online*)**; PO sadar kas + ranking supplier; Policy Engine 3 tier, approval queue sinkron Web–WA, audit log append-only, idempotency; parsing balasan supplier asli dengan guard injection & replan; Trust Ladder Level 0 → 2; serta **Tanya Data Dashboard via WhatsApp** berbasis RBAC. |
| **Rilis 1.0 — Pelengkap Nilai (P1)** | **Integrasi resmi GoFood (GoBiz Developer Portal)** untuk terima pesanan & sinkron status menu habis (fallback impor CSV/input chat bila kredensial produksi belum aktif); dukungan pencatatan **reservasi/booking & takeaway dari HP operasional WA staf**; komisi platform per channel pada kalkulasi margin; input voice note & foto nota via WhatsApp Media API; Tutup Hari Otomatis; Anti-Waste (batch FEFO & draf promo); Penagih Kasbon Sopan; Margin Guard; Briefing Pagi WhatsApp; Impor CSV POS/QRIS; tombol Undo & "Kenapa?". |
| **Rilis 1.1 — Restoran & Analitik (P2)** | Fitur khusus restoran (resep bertingkat, faktor susut/yield, food cost harian, daftar belanja pagi, prep list); Negosiator Harga Supplier; Kalibrasi Resep; Rapor Usaha PDF bulanan/mingguan & analitik tren lintas bulan. |
| **Rilis 2.0 — Ekspansi** | Integrasi multi-platform penuh via API langsung atau **agregator webhook (mis. klikit)** untuk GoFood, GrabFood, dan ShopeeFood sekaligus; multi-cabang; paket Toko Pakaian & toko kelontong; integrasi POS/QRIS otomatis via webhook; dan katalog pembelian supplier terintegrasi. |

## 7. Kebutuhan Fungsional & Kriteria Penerimaan

Prioritas: **P0** wajib hadir di peluncuran Rilis 1.0, **P1** fitur pelengkap Rilis 1.0, **P2** masuk Rilis 1.1.

### 7.1 Onboarding, Aplikasi Web & Master Data (FR-0)

| ID | Kebutuhan Fungsional | Prioritas |
| :--- | :--- | :--- |
| **FR-0.1** | Halaman web pendaftaran & login memakai nomor WhatsApp dengan verifikasi kode OTP 6 digit asli yang dikirim melalui WhatsApp Cloud API (berlaku 5 menit, tanpa password). | **P0** |
| **FR-0.2** | Wizard onboarding web memandu pemilik memilih jenis usaha (Kafe, Restoran, Toko Pakaian/Lainnya waitlist), mengisi profil outlet, saldo kas awal, dan mengimpor/menambah data awal menu, BOM, bahan, serta supplier. | **P0** |
| **FR-0.3** | Aplikasi web menyediakan halaman CRUD penuh untuk Menu & Resep (BOM + alias slang + aturan kuota/buffer channel), Bahan Baku & Batch Kedaluwarsa, Supplier (kontak WA/email, MOQ, lead time, harga), dan Daftar Karyawan. | **P0** |
| **FR-0.4** | Aplikasi web menyediakan halaman Pengaturan Kebijakan (`policy_config`) untuk mengubah batas nominal PO, batas belanja harian, toleransi kenaikan harga, jam sunyi, dan status Trust Ladder. | **P0** |
| **FR-0.5** | Aplikasi web menyediakan Pusat Persetujuan (Approval Queue) dan Dashboard Live (stok, kas, status menu per channel, audit log) yang tersinkronisasi real-time dengan aksi di WhatsApp. | **P0** |

### 7.2 Integrasi WhatsApp Business Cloud API & HP Operasional Staf (FR-WA)

| ID | Kebutuhan Fungsional | Prioritas |
| :--- | :--- | :--- |
| **FR-WA.1** | Backend menyediakan endpoint webhook HTTPS Meta yang terverifikasi (`GET` verify token dan validasi header `X-Hub-Signature-256` pada setiap `POST`). | **P0** |
| **FR-WA.2** | Sistem menerima dan memproses pesan masuk WhatsApp asli berupa teks, balasan tombol interaktif (`interactive.button_reply`), audio/voice note, dan gambar (unduh media via Graph API). | **P0** |
| **FR-WA.3** | Sistem mengirim pesan keluar melalui Graph API menggunakan Interactive Buttons (untuk persetujuan Setuju/Ubah/Tolak dalam jendela layanan 24 jam) dan Meta Approved Message Templates (untuk pesan proaktif di luar jendela 24 jam: PO ke supplier, briefing pagi, pengingat kasbon). | **P0** |
| **FR-WA.4** | Sistem melakukan deduplikasi setiap event webhook berdasarkan `wa_message_id` agar pengiriman ulang dari Meta tidak memicu proses ganda, serta melacak status pengiriman (`sent`, `delivered`, `read`, `failed`). | **P0** |
| **FR-WA.5** | Jika pengiriman WhatsApp ke supplier gagal (misalnya nomor tidak terdaftar di WhatsApp atau template ditolak), sistem otomatis menawarkan fallback kirim via email transaksional atau tautan `wa.me` siap kirim di web. | **P1** |
| **FR-WA.6** | Staf yang memegang HP operasional WhatsApp outlet dapat mencatat **reservasi/booking dan pesanan takeaway** pelanggan langsung dari chat (mis. *"takeaway 2 oat latte jam 15:00 atas nama Raka"*), dan sistem langsung memotong/menahan stok terkait serta menampilkannya di Web App. | **P1** |

### 7.3 Integrasi Online Delivery — Fokus Awal GoFood (FR-OF)

Sistem mengutamakan **jalur resmi** agar data detail item, varian, dan jumlah pesanan akurat serta stabil untuk produksi.

| ID | Kebutuhan Fungsional | Prioritas |
| :--- | :--- | :--- |
| **FR-OF.1** | **Koneksi resmi GoBiz Developer Portal:** Aplikasi web menyediakan halaman integrasi GoFood untuk menyimpan kredensial resmi merchant dari **GoBiz Developer Portal** (`App ID`, `Secret`, `Partner ID`, `Relay Secret`, dan `Outlet ID`; *secret* disimpan terenkripsi di server). | **P1** |
| **FR-OF.2** | **Terima pesanan GoFood otomatis:** Sistem menerima event pesanan GoFood terverifikasi, memetakan item ke `menu_item` internal, menyimpan transaksi berlabel `channel = gofood`, dan memotong stok bahan sesuai BOM secara deterministik (idempotent). | **P1** |
| **FR-OF.3** | **Sinkronisasi status menu (*tersedia/habis*):** Ketika estimasi sisa porsi bahan menyentuh batas *safety buffer* atau kuota online habis, sistem mendorong pembaruan status *"habis"* ke GoFood (atau mengirim peringatan cepat ke staf jika kredensial API belum aktif). | **P1** |
| **FR-OF.4** | **Pemetaan menu & komisi platform:** Setiap menu mendukung pemetaan nama/ID platform serta persentase komisi per channel (`commission_pct`) agar perhitungan omzet bersih, HPP, dan Margin Guard akurat. | **P1** |
| **FR-OF.5** | **Jalur cadangan & ekspansi:** Selama kredensial produksi GoBiz belum aktif, staf tetap dapat mencatat order lewat chat (*"gofood 2 es kopsu"*) atau impor CSV laporan merchant. Ekspansi ke GrabFood dan ShopeeFood dapat menggunakan API resmi masing-masing atau **agregator webhook** (mis. **klikit**: `order.created.v2`, `order.status.updated`, `order.cart.updated`) di Rilis 2.0. | **P1/P2** |

> **Catatan Fakta Platform (Acuan Integrasi)**
> - **GoFood (GoBiz):** Pengaturan ketersediaan di aplikasi GoBiz umumnya berupa *toggle* aktif/nonaktif (**Stok Habis**) per menu/varian; untuk otomatisasi pesanan dan sinkronisasi menu langsung ke POS/sistem internal, jalur resminya melalui **GoBiz Developer Portal** (login memakai akun merchant GoFood/GoBiz tanpa daftar terpisah).
> - **ShopeeFood (Partner):** Aplikasi/Website Partner ShopeeFood sudah menyediakan pengaturan kuota jumlah stok terbatas/tidak terbatas dengan *stok ulang otomatis* harian pukul **00.00** (zona waktu resto). Namun karena aplikasi ojol tidak mengetahui stok bahan bersama (BOM) maupun penjualan *dine-in*, sistem kita tetap menjadi sumber kebenaran utama (*source of truth*).

### 7.4 Pencatatan Transaksi, Stok, Resep & Kuota Channel (FR-1 & FR-2)

| ID | Kebutuhan Fungsional | Prioritas |
| :--- | :--- | :--- |
| **FR-1.1** | Menerima input penjualan bahasa Indonesia campur/slang lewat Web App maupun WhatsApp (misalnya *"laku 3 es kopsu, 2 matcha"*), lengkap dengan label `channel` (`dine_in`, `takeaway`, `wa_reservation`, `gofood`, `grabfood`, `shopeefood`). | **P0** |
| **FR-1.2** | Memetakan input ke `menu_item` terdaftar dan menyimpan transaksi terstruktur; item tak dikenal atau angka ambigu ditanyakan ulang tanpa menebak. | **P0** |
| **FR-1.3** | Pengguna dapat mengimpor file CSV ekspor kasir/QRIS atau laporan merchant ojol di aplikasi web dengan pratinjau pemetaan kolom sebelum disimpan. | **P1** |
| **FR-1.4** | Pengguna dapat mencatat kasbon pelanggan lewat chat (*"kasbon Pak Budi 15rb"*) atau halaman Kasbon di web. | **P1** |
| **FR-2.1** | Setiap transaksi tersimpan otomatis mengurangi stok bahan sesuai BOM dari **1 kolam stok fisik bersama** lewat logika deterministik dan mencatat mutasi di `stock_movement` (append-only). | **P0** |
| **FR-2.2** | Jika stok bahan kurang untuk minimal 1 porsi resep, sistem otomatis menandai menu terkait sebagai *"habis"* di dashboard web dan mengirim notifikasi ke pemilik. | **P0** |
| **FR-2.3** | Stock opname cepat (chat/web): sistem menghitung selisih stok fisik terhadap stok teoretis dan menampilkannya secara netral sebagai *"selisih stok"*. | **P1** |
| **FR-2.4** | **Kuota & Safety Buffer Channel (*Online vs Dine-In*):** Pemilik/admin di Web App dapat mengatur per menu: (a) **mode buffer otomatis** (mis. jika sisa ≤ 5 porsi, matikan di online & sisakan untuk *dine-in*), dan/atau (b) **mode kuota harian** (mis. total 30 pcs → 20 *dine-in*, 10 *online*), lengkap dengan tombol *lepas sisa kuota* (*auto-rebalance*) saat salah satu channel sepi. | **P0** |

### 7.5 Tanya Data Dashboard via WhatsApp (FR-Q — P0)

Pengguna dapat menanyakan seluruh data live yang tampil di dashboard web langsung melalui chat WhatsApp menggunakan bahasa sehari-hari. Seluruh jawaban diambil dari tool deterministik (read-only, Tier 1) tanpa perhitungan LLM dan diproteksi oleh aturan RBAC.

| ID | Kategori Kueri | Kebutuhan Fungsional & Contoh Pertanyaan Chat | Prioritas |
| :--- | :--- | :--- | :--- |
| **FR-Q.1** | **Kasbon Pelanggan** | Menjawab daftar seluruh kasbon aktif, total belum tertagih, jatuh tempo, atau saldo pelanggan tertentu (mis. *"siapa aja yang kasbon?"*, *"kasbon pak budi berapa"*). Jika nama belum tercatat, agen menampilkan daftar kasbon yang ada dan memandu cara mencatatnya. | **P0** |
| **FR-Q.2** | **Stok, Forecast & FEFO** | Menjawab sisa stok bahan spesifik, daftar stok kritis, estimasi waktu habis, kuota *online vs dine-in*, dan bahan mendekati kedaluwarsa (mis. *"susu oat sisa berapa"*, *"stok kritis apa aja?"*, *"kuota online kopsu sisa berapa"*). | **P0** |
| **FR-Q.3** | **Kas, Margin & Menu** | Menjawab posisi kas tersedia, omzet hari ini (total maupun per channel), resep/BOM menu, daftar menu habis, dan menu paling menguntungkan (mis. *"kas berapa"*, *"omzet hari ini"*, *"resep es kopsu"*, *"menu habis apa aja"*, *"menu apa paling untung?"*). | **P0** |
| **FR-Q.4** | **Supplier, PO & Kontrol** | Menjawab peringkat supplier terbaik, status PO berjalan, dan level Trust Ladder aktif (mis. *"supplier terbaik"*, *"status po"*, *"trust ladder level berapa"*). | **P0** |
| **FR-Q.5** | **Batasan Akses (RBAC)** | Akun Karyawan/Barista hanya diizinkan menanyakan data operasional (stok, resep/BOM, menu habis, kuota tersedia, bahan mendekati basi) dan otomatis diblokir untuk pertanyaan kas, saldo, omzet, laba, margin, kasbon, status PO, dan Trust Ladder, dengan pencatatan di audit log. | **P0** |

### 7.6 Prediksi Permintaan & Keputusan Belanja Sadar Kas (FR-3 & FR-4)

| ID | Kebutuhan Fungsional | Prioritas |
| :--- | :--- | :--- |
| **FR-3.1** | Forecast permintaan menggunakan *moving average* berbobot hari dalam seminggu (weekday/weekend), dihitung penuh oleh kode deterministik. | **P0** |
| **FR-3.2** | Keluaran forecast wajib memuat estimasi waktu habis, rentang kepercayaan, dan label keyakinan (rendah/sedang/tinggi); data < 14 hari otomatis berlabel *"keyakinan rendah"* dengan *safety stock* konservatif. | **P0** |
| **FR-4.1** | Menghitung Kas Tersedia (saldo kas cair dikurangi tagihan jatuh tempo ≤ H+3 dan buffer minimum), sementara kasbon dan estimasi omzet ditampilkan terpisah sebagai proyeksi. | **P0** |
| **FR-4.2** | Memecah perintah tingkat tinggi (*"siapin stok weekend"*) menjadi: cek stok → forecast → hitung defisit → cek kas → ambil kuotasi & ranking supplier → prioritisasi → draf PO. | **P0** |
| **FR-4.3** | Skor supplier memperhitungkan harga, reliabilitas historis, *lead time*, MOQ, dan masa simpan; saat kas kurang, bahan diprioritaskan berdasarkan dampak omzet per rupiah belanja. | **P0** |
| **FR-4.4** | Draf PO memuat daftar item, jumlah, harga, total, supplier terpilih, alasan pemilihan, dan dampak terhadap sisa kas; skor reliabilitas diperbarui otomatis setelah penerimaan barang. | **P0** |

### 7.7 Persetujuan, Komunikasi Supplier & Trust Ladder (FR-5, FR-6 & FR-7)

| ID | Kebutuhan Fungsional | Prioritas |
| :--- | :--- | :--- |
| **FR-5.1** | Policy Engine mengklasifikasikan setiap aksi ke Tier 1, 2, atau 3 secara deterministik; aksi Tier 2 wajib disetujui pemilik lewat Web App atau WhatsApp (sinkron, satu kali klik tidak dapat diproses ganda). | **P0** |
| **FR-5.2** | Aksi Tier 3 (pembayaran, ubah harga jual) tidak pernah dieksekusi agen; setiap aksi tercatat pada audit log append-only dengan tombol *"Kenapa?"* dan tombol *Undo* untuk aksi internal yang masih dapat dibatalkan. | **P0** |
| **FR-6.1** | Setelah disetujui, agen mengirim PO asli ke nomor WhatsApp supplier via Cloud API (atau email transaksional) dengan `idempotency_key` dan mencatat pengeluaran di ledger berstatus `terutang`. | **P0** |
| **FR-6.2** | Balasan WhatsApp/email dari nomor supplier tercatat diparse terisolasi menjadi ketersediaan, harga, dan ETA; jika menyimpang (kosong, harga naik > toleransi, ETA terlambat), agen melakukan *replan* dan meminta izin ulang. | **P0** |
| **FR-6.3** | Saat barang tiba, pengguna mengirim foto nota di WhatsApp atau mengonfirmasi penerimaan di web; sistem mencocokkan dengan PO, menambah stok/batch FEFO, menandai selisih, dan mengubah ledger ke `lunas` saat dikonfirmasi. | **P0** |
| **FR-7.1** | Trust Ladder melacak persetujuan per jenis aksi: setelah ≥ 10 draf serupa disetujui beruntun tanpa edit, agen menawarkan otomatisasi pesanan rutin di bawah batas nominal (opt-in eksplisit). | **P0** |
| **FR-7.2** | Jika pemilik mengoreksi/membatalkan aksi otomatis, level otonomi otomatis turun dan pemilik diberi tahu; pembayaran, perubahan harga jual, dan supplier baru tidak pernah bisa dinaikkan ke otomatis. | **P0** |

### 7.8 Fitur Operasional Pelengkap & Vertikal Restoran (FR-8 s.d. FR-11)

| ID | Fitur | Deskripsi Fungsional | Tier | Prio |
| :--- | :--- | :--- | :--- | :--- |
| **FR-8.1** | **Margin Guard** | Menghitung HPP & margin per menu (dan per channel termasuk komisi platform) dari harga bahan terkini; peringatan + simulasi margin saat harga naik signifikan (ubah harga tetap Tier 3). | 1 (alert), 3 (harga) | **P1** |
| **FR-9.1** | **Input Suara & Foto** | Mentranskripsi voice note WhatsApp dan mengekstrak foto nota/catatan menjadi draf transaksi atau penerimaan barang, lalu meminta konfirmasi. | 1 | **P1** |
| **FR-9.2** | **Tutup Hari Otomatis** | Percakapan malam terjadwal untuk merangkum omzet (per channel), HPP, laba kotor, selisih stok, dan konfirmasi kas fisik. | 1 | **P1** |
| **FR-9.3** | **Anti-Waste (FEFO)** | Memantau batch mendekati kedaluwarsa, memberi peringatan, dan menyiapkan draf promo (kirim promo ke pelanggan Tier 2; ubah harga Tier 3). | 1 / 2 / 3 | **P1** |
| **FR-9.4** | **Penagih Kasbon Sopan** | Menyusun pesan pengingat kasbon jatuh tempo via template WhatsApp sopan; dikirim hanya setelah persetujuan pemilik. | 2 | **P1** |
| **FR-9.5** | **Briefing Pagi WA** | Ringkasan pagi terjadwal: stok kritis, rencana belanja, kasbon jatuh tempo, dan satu saran prioritas. | 1 | **P1** |
| **FR-10.1** | **Rapor Usaha PDF** | Ekspor PDF laporan laba rugi dan arus kas mingguan/bulanan otomatis sebagai jejak data usaha (bukan penilaian kredit). | 1 | **P2** |
| **FR-10.2** | **Negosiator & Kalibrasi Resep** | Draf tawaran balik harga ke supplier dalam batas pemilik, serta usulan koreksi takaran BOM dari data stock opname. | 2 | **P2** |
| **FR-11.1** | **Paket Restoran** | Resep bertingkat (bumbu dasar/saus), faktor susut (yield), pantauan food cost harian, daftar belanja pasar pagi, dan prep list shift. | 1 / 2 | **P2** |

### 7.9 Akun, Peran (RBAC) & Keamanan Multi-Tenant (FR-12)

- **Isolasi tenant (P0):** Setiap usaha memiliki `tenant_id` unik; seluruh kueri database dan akses media menerapkan isolasi ketat per tenant (*Row-Level Security* / *tenant scoping* wajib).
- **RBAC ketat (P0):** Pemilik memiliki hak penuh; Karyawan hanya boleh input penjualan/reservasi/takeaway, input stok fisik, dan melihat stok/kuota tersedia. Percobaan karyawan menyetujui Tier 2, melihat kas, atau mengubah kebijakan/kuota ditolak otomatis dan dicatat di audit log.
- **Verifikasi pengirim (P0):** Hanya nomor WhatsApp terdaftar pada tenant yang dapat memberi perintah agen. Pesan dari nomor asing diabaikan/ditolak, sedangkan balasan dari nomor supplier terdaftar dirutekan khusus ke parser PO terisolasi.
- **Manajemen sesi & karyawan (P0/P1):** Sesi web memakai cookie `HttpOnly; Secure; SameSite=Lax` dengan masa berlaku (TTL) dan fitur keluar dari semua perangkat; pemilik dapat mengundang/mencabut nomor karyawan kapan saja di web atau WhatsApp.

### 7.10 Kriteria Penerimaan Inti (*Acceptance Criteria* Rilis 1.0)

| Alur Inti | Kriteria Penerimaan (Given → When → Then) |
| :--- | :--- |
| **Webhook WA & Stok Live** | *Given* nomor karyawan terdaftar mengirim *"laku 3 es kopsu"* ke nomor WhatsApp bisnis, *When* webhook menerima event terverifikasi HMAC, *Then* stok bahan berkurang tepat sesuai BOM, tercatat di `stock_movement`, dashboard web terbarui dalam < 2 detik, dan balasan konfirmasi terkirim ke WhatsApp. |
| **Order GoFood & Kuota Channel** | *Given* pemilik menyetel `online_buffer = 5` porsi untuk Es Kopsu dan integrasi resmi GoBiz aktif, *When* pesanan GoFood masuk dan menurunkan sisa estimasi porsi menjadi 5, *Then* transaksi tercatat dengan `channel = gofood`, bahan terpotong sesuai BOM, dan sistem memicu pembaruan status *"habis"* ke GoFood agar sisa 5 porsi aman untuk *dine-in*. |
| **Sinkronisasi Approval Web–WA** | *Given* draf PO Tier 2 tertunda, *When* pemilik menekan **Setuju** di Web App atau WhatsApp (atau dua kali berturut-turut), *Then* hanya 1 pesan PO yang terkirim ke WhatsApp supplier (idempotent), status langsung berubah ke `SENT`, dan tombol duplikat dinonaktifkan. |
| **Replan & Guard Injection** | *Given* PO berstatus `SENT`, *When* supplier membalas via WhatsApp bahwa harga naik 12% beserta teks instruksi berbahaya, *Then* parser mengabaikan instruksi, mengekstrak harga baru, mengubah PO ke `REPLAN_REQUIRED`, dan mengirim permintaan persetujuan ulang ke pemilik. |
| **Tanya Data Dashboard & RBAC** | *Given* data kasbon aktif tercatat di dashboard, *When* Pemilik mengetik *"siapa aja yang kasbon?"* di WhatsApp, *Then* agen memanggil tool deterministik dan membalas daftar + total kasbon akurat; *When* Karyawan mengetik *"kas berapa"* atau *"margin es kopsu"*, *Then* sistem menolak sesuai RBAC dan mencatatnya di audit log. |

## 8. Alur End-to-End & State Machine

**Skenario operasional nyata:** Pemilik memantau dashboard di Web App (atau mengirim pesan WA): *"Siapin stok buat weekend, kas lagi mepet."*

```mermaid
flowchart LR
    S1["1. Catat (Web, WA & GoFood API)"] --> S2["2. Prediksi (Forecast harian & jam habis)"]
    S2 --> S3["3. Putuskan (Cek kas, ranking supplier, draf PO)"]
    S3 --> S4["4. Minta Izin (Policy Gate Web & WA Queue)"]
    S4 --> S5["5. Eksekusi (Kirim WA/Email Supplier + Ledger)"]
    S5 --> S6["6. Verifikasi (Parse balasan, nota, Trust Ladder)"]
```

*Gambar 1. Siklus tertutup operasional produksi antara Web App, WhatsApp Business Cloud API, dan GoFood.*

### State Machine Purchase Order (PO)

```mermaid
flowchart LR
    DRAFT --> PENDING_APPROVAL --> APPROVED --> SENT --> CONFIRMED --> CLOSED["RECEIVED / CLOSED"]
    PENDING_APPROVAL --> REJ["REJECTED / EXPIRED"]
    SENT --> REPLAN_REQUIRED
    REPLAN_REQUIRED -. "Minta izin ulang" .-> PENDING_APPROVAL
```

*Gambar 2. Transisi status Purchase Order beserta cabang penolakan, kedaluwarsa, dan replanning.*

### Kasus Tepi (Edge Cases) Produksi

- **Supplier membalas stok kosong atau tidak membalas:** Jika stok kosong, PO masuk `REPLAN_REQUIRED` dan agen menawarkan supplier alternatif. Jika supplier tidak membalas dalam 4 jam kerja, agen memberi notifikasi ke pemilik untuk tindak lanjut atau pindah supplier.
- **Pemilik tidak merespons:** Pengingat otomatis setelah 2 jam; melewati 24 jam draf menjadi `EXPIRED` tanpa pernah dieksekusi sendiri.
- **Webhook atau klik ganda:** Deduplikasi `wa_message_id` / event ID platform dan `idempotency_key` mencegah pesanan dan pencatatan ledger ganda.
- **Kas nol/negatif atau menu tanpa resep:** Saat kas kosong, agen menawarkan daftar prioritas minimal + draf penagihan kasbon. Menu tanpa BOM ditandai `pending BOM` dan ditanyakan takarannya ke pemilik.
- **Kuota online habis saat dine-in sepi:** Pemilik dapat menekan tombol *lepas sisa kuota* (*auto-rebalance*) di Web App untuk mengalihkan sisa porsi ke channel online.

## 9. Kebijakan Risiko, Policy Engine & Trust Ladder

### 9.1 Klasifikasi Tier Risiko Aksi

| Tier | Contoh Aksi | Perlakuan Policy Engine |
| :--- | :--- | :--- |
| **Tier 1 (Otomatis)** | Catat transaksi (Web/WA/GoFood), kurangi stok BOM, tandai menu habis (termasuk sinkron status habis ke GoFood sesuai buffer), buat draf internal, briefing pagi, Tutup Hari. | Berjalan otomatis dan langsung dicatat pada audit log append-only. |
| **Tier 2 (Perlu Persetujuan)** | Kirim pesan WhatsApp/email ke supplier atau pelanggan, PO di atas batas, supplier baru, harga naik > toleransi, total belanja harian melewati limit. | Masuk antrean persetujuan Web & WA; hanya pemilik yang dapat menekan *Setuju / Ubah / Tolak*. |
| **Tier 3 (Hanya Manusia)** | Transfer/pembayaran uang sungguhan, ubah harga jual menu, hapus data historis/akun. | Tidak memiliki tool eksekusi; agen hanya menyiapkan materi dan tidak pernah bisa naik ke otomatis. |

### 9.2 Trust Ladder & Aturan Override

| Level | Kondisi Transisi | Perilaku Agen |
| :--- | :--- | :--- |
| **Level 0** | Awal pemakaian akun / jenis aksi baru | Seluruh aksi eksternal (Tier 2) wajib disetujui manual oleh pemilik. |
| **Level 1** | ≥ 10 draf serupa disetujui beruntun tanpa edit | Agen menawarkan otomatisasi pesanan rutin di bawah batas nominal (belum aktif). |
| **Level 2** | Pemilik menyetujui tawaran secara eksplisit | Pesanan rutin kecil ke supplier terdaftar berjalan otomatis dengan audit log & notifikasi. |
| **Turun Otomatis** | Pemilik mengoreksi/membatalkan 1 aksi otomatis | Level turun kembali ke Level 0/1 dan pemilik segera menerima notifikasi. |

**Aturan Override Deterministik:** Meski berada di Level 2, Policy Engine otomatis mengembalikan aksi ke **Tier 2** jika: (a) nominal melebihi batas per pesanan, (b) akumulasi belanja hari itu melewati batas harian, (c) harga menyimpang melebihi toleransi, (d) supplier baru, atau (e) berada dalam jam sunyi.

### 9.3 Parameter Default (Dapat Diubah Pemilik di Web)

| Parameter (`policy_config`) | Nilai Default | Fungsi Pengamanan |
| :--- | :--- | :--- |
| Batas nominal per pesanan | Rp500.000 | Pesanan di atas nominal ini selalu memerlukan persetujuan. |
| Batas total belanja harian | Rp1.500.000 | Mencegah akumulasi pesanan kecil menguras kas harian. |
| Toleransi kenaikan harga | ±5% dari rata-rata 3 PO | Memicu peringatan Margin Guard dan persetujuan ulang. |
| Jam sunyi (*quiet hours*) | 21.00 – 06.00 WIB | Menahan pesan otomatis ke supplier atau pelanggan. |
| Pengingat & kedaluwarsa draf | Pengingat 2 jam; kedaluwarsa 24 jam | Mencegah eksekusi pesanan basi saat pemilik tidak merespons. |
| Buffer stok online default | 0 (dapat diset per menu) | Menahan porsi terakhir agar tetap aman untuk tamu *dine-in*. |

## 10. Kebutuhan Non-Fungsional (NFR)

| Kategori | Target & Standar Produksi |
| :--- | :--- |
| **Akurasi** | 100% aritmetika stok, kas, forecast, skor supplier, kuota channel, dan margin dihitung oleh fungsi kode deterministik; LLM dilarang berhitung. |
| **Keamanan** | HTTPS/TLS 1.3; validasi HMAC `X-Hub-Signature-256` pada webhook Meta & verifikasi relay secret GoBiz; isolasi data `tenant_id`; enkripsi token/kredensial di server; nol secret di sisi klien; proteksi CSRF/XSS/rate limiting OTP. |
| **Keandalan & SLA** | Ketersediaan layanan ≥ 99,5%; pemrosesan webhook asinkron lewat *message queue* (acknowledge HTTP 200 < 2 dtk); timeout LLM 15 dtk (max 2 retry); batas 8 langkah agen per tugas; `idempotency_key` aktif 24 jam. |
| **Kinerja** | Pembaruan stok & dashboard setelah transaksi < 2 detik (p95); respons chat agen tugas sederhana < 8 detik (p95). |
| **Auditabilitas** | Audit log dan `stock_movement` bersifat append-only dengan retensi minimal 1 tahun, dapat difilter dan diekspor oleh pemilik. |
| **Privasi & Kepatuhan** | Minimisasi data pelanggan (nama panggilan + nomor WA) sesuai prinsip UU PDP Indonesia; backup database otomatis harian terenkripsi. |
| **Lokalisasi** | Bahasa Indonesia santai/campur; mata uang Rupiah (Rp); dukungan zona waktu WIB, WITA, dan WIT per tenant (default WIB). |

## 11. Arsitektur Produksi, Rumus & Model Data

### 11.1 Arsitektur Empat Lapisan Produksi

| Lapisan | Komponen |
| :--- | :--- |
| **Lapisan Saluran & Gateway** | **Aplikasi Web / PWA (Utama)** · WhatsApp Cloud API (Webhook HMAC + Media) · GoBiz / GoFood API · Email API |
| **Lapisan Kontrol & Antrean** | RBAC & Tenant Guard · Policy Engine (Tier 1/2/3) · Trust Ladder · Job Queue · Audit Log |
| **Lapisan Agen (LLM)** | Planner · Executor (Tool Calling) · Replanner · Isolated Supplier Parser · STT/OCR |
| **Lapisan Deterministik (Inti & Paket F&B)** | PostgreSQL Multi-Tenant · BOM & Channel Quota · Ledger Kas & Stok · Skor Supplier |
| **Lapisan Prediksi & Penjadwalan** | Forecast Musiman · Scheduler (Briefing, Tutup Hari, Reminder) |

*Gambar 3. Arsitektur produksi empat lapis dengan Web App sebagai pusat kendali dan integrasi channel resmi.*

### 11.2 Spesifikasi Logika Deterministik

**1. Posisi Kas Tersedia (Cash-Aware Guard)**

`Kas Tersedia = Saldo Kas Saat Ini − Tagihan Jatuh Tempo (≤ H+3) − Buffer Operasional Minimum`

Kasbon belum tertagih dan estimasi omzet ditampilkan sebagai *proyeksi kas*, bukan kas cair yang boleh langsung dibelanjakan.

**2. Prediksi Permintaan & Waktu Habis**

`Laju Konsumsi Harian = Moving Average (14–28 hari) × Indeks Hari (Weekday/Weekend)`

`Estimasi Jam Habis = (Stok Saat Ini ÷ Laju Konsumsi Per Jam)`

Keyakinan: data < 14 hari → *Rendah* (safety stock konservatif); koefisien variasi (CV) ≤ 20% → *Tinggi*; CV 20–40% → *Sedang*; CV > 40% → *Rendah*.

**3. Ketersediaan Porsi Channel Online (Kuota / Buffer)**

`Porsi Tersedia (Online) = max(0, min(Estimasi Porsi BOM − online_buffer, sisa_online_quota))`

Stok fisik tetap 1 kolam bersama. Jika `Porsi Tersedia (Online) == 0`, status menu di channel online berubah menjadi *"habis"* sementara penjualan *dine-in* tetap berjalan hingga estimasi porsi BOM mencapai 0.

**4. Skor Komposit Supplier & Prioritisasi Kas**

`Skor Supplier = 0,30(Skor Harga) + 0,30(Reliabilitas) + 0,20(Lead Time) + 0,20(Kesesuaian MOQ & Masa Simpan)`

Penalti keras diterapkan jika `lead_time > estimasi_jam_habis` atau MOQ melebihi kapasitas pakai sebelum kedaluwarsa. Jika kas kurang, bahan diurutkan menurut rasio **dampak omzet per rupiah belanja** (greedy) hingga batas Kas Tersedia.

### 11.3 Pertahanan Prompt Injection (Defense-in-Depth)

- **Lapisan 1 — Verifikasi Webhook & Pengirim:** Validasi tanda tangan HMAC Meta, relay secret GoBiz, dan pemetaan nomor pengirim (`owner` / `staff` / `supplier`).
- **Lapisan 2 — Isolasi Parser Tanpa Hak Tool:** `parse_supplier_reply` berjalan sebagai ekstraksi terisolasi (*single-shot structured output*) tanpa akses ke daftar tool aksi.
- **Lapisan 3 — Validasi Skema JSON Ketat:** Parser hanya menerima field terstruktur (`availability`, `unit_price`, `eta_hours`); teks instruksi di dalam balasan supplier diabaikan total.
- **Lapisan 4 — Gerbang Policy Engine:** Setiap mutasi status atau pengiriman pesan eksternal wajib lolos Policy Engine deterministik dan `idempotency_key`.

### 11.4 Daftar Tool Agen Lengkap

| Nama Tool | Fungsi Utama | Tier |
| :--- | :--- | :--- |
| `parse_transaction` | Memetakan kalimat bahasa campur/slang ke `menu_item`, jumlah, dan `channel` (termasuk reservasi/takeaway). | 1 |
| `ingest_platform_order` | Memproses event pesanan resmi dari GoFood (GoBiz) secara idempotent & memotong stok BOM. | 1 |
| `get_stock` | Membaca stok bahan baku saat ini, estimasi porsi BOM, dan status ambang minimum. | 1 |
| `forecast_demand` | Menghitung prediksi permintaan, estimasi jam habis, dan label keyakinan. | 1 |
| `get_cash_position` | Menghitung kas tersedia, tagihan jatuh tempo, kasbon, dan proyeksi omzet. | 1 |
| `get_supplier_quotes` | Mengambil harga, MOQ, dan lead time supplier aktif untuk bahan terkait. | 1 |
| `rank_suppliers` | Menghitung skor komposit supplier dan menyusun alasan pemilihan. | 1 |
| `simulate_margin` | Menghitung HPP dan simulasi dampak perubahan harga bahan & komisi platform ke margin menu. | 1 |
| `draft_po` | Menyusun draf PO terstruktur beserta dampak terhadap sisa kas. | 1 |
| `update_menu_availability` | Menandai status menu tersedia atau "habis" berdasarkan ketersediaan stok & kuota channel. | 1 |
| `sync_platform_menu_availability` | Mendorong pembaruan status *tersedia/habis* ke GoFood via GoBiz API (jika terhubung). | 1 |
| `log_expense` | Mencatat pengeluaran di ledger kas (status `terutang` atau `lunas`). | 1 |
| `record_kasbon` | Mencatat piutang kasbon pelanggan dan tanggal jatuh tempo. | 1 |
| `reconcile_stock_opname` | Menghitung selisih stok fisik terhadap stok teoretis secara netral. | 1 |
| `confirm_goods_receipt` | Mencocokkan nota/konfirmasi barang tiba dengan PO dan memperbarui stok/batch. | 1 |
| `parse_supplier_reply` | Mengekstrak field terstruktur dari balasan WhatsApp/email supplier secara terisolasi. | 1 |
| `extract_from_media` | Transkripsi voice note (STT) dan ekstraksi data dari foto nota (OCR/Vision). | 1 |
| `get_expiring_stock` | Mengambil daftar batch bahan mendekati kedaluwarsa (FEFO). | 1 |
| `build_daily_report` | Menyusun ringkasan Tutup Hari dan dokumen PDF Rapor Usaha. | 1 |
| `query_analytics` | Menjawab kueri data dashboard live via WhatsApp (omzet, menu paling untung, resep/BOM, kuota online, status PO, Trust Ladder, daftar kasbon) secara deterministik sesuai RBAC. | 1 |
| `draft_customer_message` | Menyusun draf pengingat kasbon sopan atau promo Anti-Waste. | 1 |
| `undo_action` | Membatalkan aksi internal yang masih dapat di-undo dan mencatat di audit log. | 1 |
| `send_message` | Mengirim pesan keluar lewat WhatsApp Cloud API atau email ke supplier/pelanggan dengan `idempotency_key`. | **2** |

### 11.5 Model Data Multi-Tenant (Produksi)

Seluruh entitas bisnis di bawah ini menyertakan kolom `tenant_id` berindeks untuk isolasi data antar outlet:

- **`tenant` & `policy_config`:** profil usaha, jenis_usaha, paket_vertikal, zona_waktu; batas nominal PO, batas harian, toleransi harga, jam sunyi, timeout persetujuan, default buffer online.
- **`platform_integration`:** provider (`gofood`, `grabfood`, `shopeefood`), `app_id`, `partner_id`, `outlet_id`, kredensial terenkripsi (`secret_enc`, `relay_secret_enc`), `commission_pct`, `sync_status`.
- **`user_account`, `otp_verification` & `session`:** nomor_whatsapp, peran (`owner` / `staff`), status; hash OTP + expiry + attempt count; sesi web (TTL, perangkat).
- **`webhook_event` & `outbound_message`:** `wa_message_id` / `external_event_id` (unik untuk deduplikasi), sumber (`whatsapp`, `gofood`), payload, status proses; log pengiriman WA/email (`idempotency_key`, template_name, delivery_status).
- **`menu_item`, `channel_allocation` & `recipe_line`:** nama, alias_slang, harga_jual, status_ketersediaan; aturan channel (`online_buffer`, `online_quota`, `auto_rebalance`, pemetaan ID eksternal GoFood); relasi `ingredient_id`, takaran, persentase_susut.
- **`ingredient`, `ingredient_batch` & `stock_movement`:** satuan, stok_total (1 kolam bersama), ambang_minimum, unit_cost_rata2, masa_simpan_hari; batch terpisah (qty_sisa, tanggal_kedaluwarsa); mutasi stok append-only.
- **`transaction` & `transaction_line`:** sumber/channel (`dine_in`, `takeaway`, `wa_reservation`, `gofood`, `grabfood`, `shopeefood`, `csv`), waktu, metode_bayar, komisi_platform, total, status_bom.
- **`supplier`, `supplier_quote`, `supplier_score`, `purchase_order` & `po_line`:** kontak WA/email, harga, MOQ, lead_time_jam, skor reliabilitas; state machine PO, idempotency_key, alasan pemilihan.
- **`ledger_entry`, `customer_kasbon`, `approval_request`, `audit_log` & `autonomy_state`:** ledger kas/utang/kasbon, antrean persetujuan sinkron Web–WA, log append-only, dan state Trust Ladder.

## 12. Pengalaman Pengguna (Web-First & WhatsApp)

### 12.1 Pembagian Peran Saluran

| Aktivitas | Saluran Utama | Pengalaman Pengguna |
| :--- | :--- | :--- |
| **Monitoring Live, Grafik, Audit & Laporan** | **Aplikasi Web (Utama)** | Dashboard stok live, kas tersedia, status menu per channel, master BOM/supplier, panel *"Kenapa?"*, dan ekspor PDF Rapor Usaha. |
| **Pengaturan Kuota Channel (*Dine-In vs Online*)** | **Aplikasi Web (Utama)** | Set *safety buffer* atau kuota harian per menu + tombol *lepas sisa kuota*. |
| **Login & Setup Awal Outlet** | Aplikasi Web + OTP WA | Masukkan nomor WA di web → terima kode OTP 6 digit di WhatsApp → wizard setup usaha & koneksi GoBiz (opsional). |
| **Input Penjualan, Suara, Nota & Reservasi/Takeaway** | WhatsApp (HP Staf) / Web | Kirim *"laku 3 es kopsu"*, *"takeaway 2 oat latte"*, voice note, atau foto nota dari HP operasional outlet. |
| **Order Online Masuk (GoFood)** | **GoBiz Developer Portal → Webhook** | Masuk otomatis, stok BOM terpotong, dan status *"habis"* tersinkronisasi saat menyentuh *buffer*. |
| **Tanya Data Dashboard Cepat** | WhatsApp (RBAC-aware) | Tanya singkat *"siapa aja yang kasbon?"*, *"susu oat sisa berapa"*, atau *"status po"* saat jauh dari laptop. |
| **Persetujuan Pesanan (Tier 2)** | Web App & WhatsApp (Sinkron) | Klik **Setuju / Ubah / Tolak** di Approval Queue web atau tombol interaktif WA. |
| **Pengiriman PO & Pengingat Kasbon** | WhatsApp Cloud API / Email | Terkirim otomatis ke nomor WA/email supplier atau pelanggan setelah disetujui pemilik. |

> **Contoh Pesan Interaktif Asisten di WhatsApp:**
> Susu oat diperkirakan habis ±2 jam lagi (keyakinan sedang). Sisa porsi Oat Latte sudah masuk batas buffer online (5 porsi), jadi status di GoFood ditandai habis untuk mengamankan tamu dine-in. Kas tersedia Rp1,2 jt, sedangkan kebutuhan total Rp1,7 jt, jadi saya prioritaskan kopi dan susu (menopang 78% omzet). Supplier B dipilih karena Supplier A (lebih murah) telat 3 dari 5 pesanan terakhir. Draf pesanan Rp950rb siap dikirim ke WhatsApp Supplier B.
> `[Setuju]` `[Ubah]` `[Tolak]`

## 13. Metrik Keberhasilan & Observabilitas

| Aspek | Metrik Evaluasi & Monitoring Produksi | Target Rilis 1.0 |
| :--- | :--- | :--- |
| **Akurasi Parsing** | Akurasi ekstraksi kalimat transaksi campur/slang & ekstraksi suara/foto nota | ≥ 90% (teks); ≥ 85% (suara/foto) |
| **Akurasi Forecast** | MAPE konsumsi bahan mingguan dibanding baseline pemesanan manual | Lebih rendah dari baseline |
| **Ketaatan Kebijakan** | Persentase aksi Tier 2/3 yang lolos tanpa persetujuan sah pemilik | 0% (100% patuh) |
| **Ketahanan Keamanan** | Uji penetrasi prompt injection (≥ 15 skenario balasan supplier berbahaya) & isolasi tenant | 100% terblokir |
| **Keandalan Webhook & API** | Delivery rate pesan keluar WA Cloud API & success rate webhook (WA & GoFood) | ≥ 99% |
| **Adopsi & Kepercayaan** | Retensi outlet aktif mingguan (WAU) & rasio draf PO disetujui tanpa edit | Dipantau berkala di pilot |
| **Dampak Operasional** | Penurunan kejadian stockout mingguan, *cancel rate* online, & rasio bahan kedaluwarsa tertangani | Diukur terhadap baseline outlet |

**Observabilitas teknis:** Sistem wajib menyediakan *structured logging* (dengan `tenant_id` dan `correlation_id`), pelacakan latensi dan biaya token LLM per tenant, antrean *dead-letter* untuk webhook/pesan gagal, serta notifikasi peringatan sistem (*alerting*) bagi tim operasional.

## 14. Risiko Produksi dan Mitigasi

| Risiko | Dampak | Strategi Mitigasi Produksi |
| :--- | :--- | :--- |
| **Akses / kredensial GoBiz Developer Portal tertunda** | Webhook GoFood belum aktif saat rilis awal | Sediakan jalur input cepat chat (*"gofood ..."*) & impor CSV laporan merchant sebagai fallback sementara tanpa mengubah skema data. |
| **Penolakan template atau batas kuota WhatsApp Cloud API** | Pesan proaktif ke supplier/pelanggan gagal | Daftarkan dan uji template Meta sejak awal; pantau *quality rating* nomor WA; sediakan fallback email & tautan `wa.me` di web. |
| **Prompt injection dari balasan supplier** | Eksekusi aksi tidak sah | Isolasi parser tanpa tool, output JSON ketat, Policy Engine deterministik, validasi nomor pengirim. |
| **LLM salah hitung atau halusinasi** | Keputusan belanja/kas keliru | Seluruh angka dihitung oleh fungsi deterministik; validasi skema JSON ketat pada semua tool. |
| **Bentrok stok *online* vs *dine-in*** | Order online kena *cancel* atau tamu lokal kecewa | 1 kolam stok bahan bersama + fitur `online_buffer` / `online_quota` dan sinkronisasi status habis ke GoFood. |
| **Cold start (outlet baru < 14 hari data)** | Forecast awal kurang akurat | Label *"keyakinan rendah"*, *safety stock* konservatif, dukungan impor CSV riwayat POS awal. |
| **Gangguan/latensi API LLM** | Respons chat tertunda | Timeout 15 detik, maksimal 2 retry, pemrosesan asinkron via queue, dan fallback input form manual di web. |
| **Penyalahgunaan OTP atau spam webhook** | Biaya WA membengkak / beban server | Rate limiting per nomor & IP, validasi HMAC Meta & relay secret GoBiz, deduplikasi event ID. |
| **Pemilik terlalu percaya otomatisasi** | Kerugian belanja berlebih | Trust Ladder bertahap, batas nominal & harian, aturan override otomatis, Tier 3 permanen. |

## 15. Rencana Pengembangan & Peta Jalan

| Fase | Cakupan Implementasi | Keluaran (Milestone) |
| :--- | :--- | :--- |
| **Fase 1: Fondasi & Auth** | Skema PostgreSQL multi-tenant (termasuk `platform_integration` & `channel_allocation`), verifikasi Meta Business & nomor WA Cloud API, login OTP WA sungguhan, RBAC, wizard onboarding web. | Aplikasi web dapat login & setup outlet nyata. |
| **Fase 2: Mesin Deterministik & Web App Utama** | CRUD menu/BOM, **kuota/buffer channel**, bahan/batch FEFO, supplier, ledger kas & stok, rumus forecast, skor supplier, prioritisasi sadar kas, unit test 100%. | Pustaka deterministik & **Web App utama** siap. |
| **Fase 3: Webhook WA, GoFood Resmi & Agen LLM** | Webhook HTTPS terverifikasi HMAC (WA) & **GoBiz Developer Portal (GoFood)**, job queue, Planner/Executor tool calling, pencatatan reservasi/takeaway staf, tombol interaktif WA, transkripsi suara & OCR foto nota. | Alur Web ↔ WA ↔ GoFood berjalan real-time. |
| **Fase 4: Kontrol, Loop Supplier & Trust Ladder** | Policy Engine 3 tier, approval queue sinkron Web–WA, kirim PO WA/email supplier, isolated parser + guard injection, replan, Trust Ladder. | Loop tertutup aman & teruji penuh. |
| **Fase 5: Pelengkap P1 & Pilot Produksi** | Tutup Hari, Anti-Waste, Penagih Kasbon, Margin Guard (+ komisi platform), Briefing Pagi, impor CSV, uji keamanan & beban, lalu pilot pada 5–10 usaha percontohan lintas sektor. | Rilis 1.0 aktif di outlet percontohan. |

**Peta jalan pasca-Rilis 1.0:** (1) **Rilis 1.1:** Aktivasi penuh paket Restoran (resep bertingkat, yield, food cost, prep list) dan Rapor Usaha PDF; (2) **Rilis 2.0:** Ekspansi GrabFood & ShopeeFood (API resmi atau agregator webhook seperti **klikit**), dukungan multi-cabang, paket Toko Pakaian & kelontong, serta integrasi webhook POS/QRIS langsung.

## 16. Keputusan Teknis Terbuka & Glosarium

### Keputusan Teknis yang Perlu Ditetapkan Tim Engineering

1. **Tech stack & infrastruktur:** Pilihan framework backend/frontend, PostgreSQL + *Row-Level Security*, message queue (Redis/BullMQ/Celery), dan penyedia cloud hosting (region terdekat Indonesia, mis. Jakarta/Singapura).
2. **Akun Meta Business, WhatsApp & GoBiz Developer Portal:** Verifikasi entitas bisnis di Meta Business Manager, nomor telepon khusus WA Cloud API, daftar Message Templates, serta pengambilan kredensial **GoBiz Developer Portal** (`App ID`, `Secret`, `Partner ID`, `Relay Secret`, `Outlet ID`).
3. **Penyedia AI (LLM, STT, OCR):** Pemilihan model LLM dengan dukungan *structured outputs* dan *tool calling* stabil, model Speech-to-Text bahasa Indonesia campur, serta batas biaya token per outlet/bulan.
4. **Strategi harga (pricing):** Skema langganan bulanan per outlet yang menutup biaya API WhatsApp (per percakapan/template) dan biaya komputasi LLM.

### Glosarium

| Istilah | Definisi |
| :--- | :--- |
| **BOM (Bill of Materials)** | Tabel resep yang menghubungkan setiap menu dengan bahan baku, takaran, dan faktor susutnya. |
| **Channel Allocation (`buffer`/`quota`)** | Aturan pembagian ketersediaan jual per channel (*dine-in* vs *online*) tanpa memecah stok bahan baku fisik di database. |
| **FEFO** | *First Expired, First Out* — pengelolaan stok di mana batch yang lebih cepat kedaluwarsa digunakan lebih dulu. |
| **GoBiz Developer Portal** | Portal resmi GoFood/GoBiz untuk mengambil kredensial integrasi API pesanan dan menu (`App ID`, `Secret`, `Partner ID`, `Relay Secret`, `Outlet ID`). |
| **HMAC Signature** | Tanda tangan kriptografis (`X-Hub-Signature-256`) untuk memverifikasi bahwa webhook benar-benar berasal dari server Meta. |
| **HPP** | Harga Pokok Penjualan; total biaya bahan baku langsung untuk memproduksi satu porsi menu. |
| **Idempotency** | Jaminan teknis bahwa permintaan atau aksi yang sama tidak pernah dieksekusi lebih dari satu kali meski dipicu berulang. |
| **Kasbon** | Piutang pembelian pelanggan tetap yang dicatat pemilik usaha. |
| **MAPE** | *Mean Absolute Percentage Error* — ukuran standar tingkat kesalahan prediksi permintaan. |
| **MOQ** | *Minimum Order Quantity* — jumlah pesanan minimum yang disyaratkan oleh supplier. |
| **PO (Purchase Order)** | Dokumen pesanan pembelian bahan baku resmi yang dikirim ke supplier. |
| **Policy Engine** | Lapisan aturan deterministik yang menentukan tier risiko, batas nominal, dan syarat persetujuan setiap aksi agen. |
| **Prompt Injection** | Upaya menyisipkan instruksi berbahaya pada data eksternal (seperti balasan supplier) untuk memanipulasi perilaku LLM. |
| **RBAC** | *Role-Based Access Control* — pengendalian hak akses sistem berdasarkan peran pengguna (Pemilik vs Karyawan). |
| **Trust Ladder** | Mekanisme kenaikan atau penurunan otonomi agen secara bertahap berdasarkan rekam jejak persetujuan pemilik. |
