# LABTRACK — Inventaris Laboratorium Komputer

Aplikasi frontend React + Vite untuk pengelolaan inventaris laboratorium komputer.

## Fitur
- Inventaris per perangkat dengan kode unik, merek, model, serial, CPU, RAM, penyimpanan, OS, lokasi, kondisi.
- Pengajuan peminjaman dan persetujuan Laboran.
- Pelaporan kerusakan dan status tindak lanjut.
- Riwayat pemeliharaan dan servis.
- Ekspor Excel (inventaris, peminjaman, kerusakan, pemeliharaan).
- Ekspor PDF inventaris.
- QR Code untuk setiap aset.
- Penyimpanan prototipe menggunakan localStorage browser.
- Animasi GSAP, Motion, dan smooth scroll Lenis.

## Persyaratan
- Windows 10
- Node.js versi LTS
- Visual Studio Code

## Instalasi
1. Ekstrak ZIP.
2. Buka folder `LABTRACK-Komputer` melalui VS Code (File > Open Folder).
3. Buka Terminal > New Terminal.
4. Jalankan:
   ```powershell
   npm.cmd install
   ```
5. Jalankan:
   ```powershell
   npm.cmd run dev
   ```
6. Buka URL yang tampil, biasanya `http://localhost:5173/`.

Biarkan terminal tetap berjalan selama aplikasi dipakai. Tekan `Ctrl+C` untuk menghentikan server.

## Akun demo
- Laboran: `laboran@sekolah.sch.id`
- Siswa: `siswa@sekolah.sch.id`
- Password demo: isi apa saja.

## Catatan penting keamanan
Ini masih prototipe frontend. Login demo hanya menentukan tampilan peran berdasarkan email, bukan autentikasi aman. Data disimpan di browser melalui localStorage dan hanya tersedia di browser/perangkat yang sama. Untuk pemakaian resmi sekolah, tambahkan backend/API, database terpusat, autentikasi dan otorisasi server, pencadangan, serta audit log. Jangan gunakan data sensitif atau menganggap prototipe ini sebagai sistem produksi yang aman.
