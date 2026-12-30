# Portofolio Anggi Prayoga

[Situs portofolio](https://anggi-prayoga.vercel.app/) · [Unduh CV (PDF)](https://anggi-prayoga.vercel.app/assets/CV-Anggi-Prayoga.pdf)

Buka `index.html` di browser setelah mengekstrak ZIP. Foto, font, animasi, musik, video proyek, dan CV bisa digunakan tanpa internet. Koneksi diperlukan untuk membuka situs proyek, LinkedIn, dan GitHub.

Untuk pratinjau melalui server lokal, jalankan perintah berikut dari folder ini dan buka [halaman awal](http://127.0.0.1:4173/).

```sh
python3 tools/preview.py
```

Server ini hanya berjalan di komputer sendiri dan mendukung permintaan HTTP Range agar video bisa digeser ke waktu tertentu. Gunakan opsi `--port 4175` untuk memilih port lain.

## Menjelajahi situs

- Buka **Karier** atau **Pengalaman** untuk melihat [enam pengalaman kerja](http://127.0.0.1:4173/#pengalaman) dan [tiga riwayat pendidikan](http://127.0.0.1:4173/#pendidikan). Klik judul pekerjaan atau tanda tambah untuk membuka rincian. Tombol **CV** mengunduh CV lengkap enam halaman. Tautan **Portfolio** di header PDF membuka situs ini.
- Pada posisi **Software Engineer** di PT Optimal Untuk Negeri, pilih **Rincian 7 proyek**. Tab **Dari awal** memuat lima aplikasi, **Tim CBT** memuat pekerjaan di dua platform, dan **Rilis** menjelaskan proses pengujian serta deployment. Gunakan tombol ← dan → saat fokus berada di tab. Tautan proyek membuka detail di galeri. Anda juga bisa menyalin alamat tautannya untuk dibuka di tab baru, misalnya [LMS Optimal](http://127.0.0.1:4173/#karya-lms) dan [Optimal Penerbit](http://127.0.0.1:4173/#karya-penerbit).
- Pilih [Rekomendasi](http://127.0.0.1:4173/#rekomendasi) untuk menelusuri 14 catatan dari LinkedIn. Gunakan panah atau geser ke samping. Pilih **Baca lengkap** untuk membaca tulisan asli beserta penulis dan tanggal.
- Saat kartu atau jendela rekomendasi aktif, tombol ← dan → berpindah ke catatan lain. Esc menutup jendela dan mengembalikan fokus ke kartu yang terakhir dibaca.
- Tekan piringan hitam untuk memutar atau menjeda instrumental orisinal *Sore di Jakarta* yang dibuat dengan Sound.
- Pilih **Semua 10 projek** untuk langsung membuka salah satu karya. Panah dan angka di bawah foto membuka halaman lain. Di ponsel, geser foto ke samping untuk berganti halaman.
- Klik foto di [galeri proyek](http://127.0.0.1:4173/#projek) atau pilih judul di daftar lengkap. Jika proyek memiliki video, rekaman langsung diputar tanpa suara di samping deskripsi atau di atasnya pada ponsel. Gunakan kontrol video untuk menjeda, menggeser waktu, atau masuk ke layar penuh. Jika browser membatasi pemutaran otomatis, tekan putar di dalam video.
- Pilih **Berikutnya** atau gunakan tombol panah untuk berpindah proyek. Jika pemutar sedang menerima fokus, tombol panah mengatur posisi video. Tekan **Kembali ke galeri** atau Esc untuk kembali ke halaman yang memuat proyek tersebut. Video dijeda saat Anda membuka gambar atau menggulir keluar dari tampilan video. Setiap kali pindah proyek atau kembali ke galeri, video sebelumnya berhenti.
- Gunakan **Lihat gambar**, **Perbesar**, atau ikon kaca pembesar untuk melihat tangkapan layar. Ikon ↗ pada kartu dan daftar lengkap membuka situs proyek di tab baru. Tombol **Buka situs** dan tautan GitHub tersedia di detail proyek terkait.
- Situs mengikuti pengaturan pengurangan gerakan di perangkat.

## Isi galeri

| Halaman | Karya |
| --- | --- |
| 1 | Company Profile Optimal, [CBT Klinik UKOM](https://cbt.klinikukom.id/), [CBT Optimal](https://www.cbtoptimal.com/) |
| 2 | [Presensi Webinar Klinik UKOM](https://cbt.klinikukom.id/sertifikat/d/keperawatan), LMS Optimal, Absensi Webinar Optimal |
| 3 | Optimal Penerbit, [Nuansa Fajar Cemerlang](https://nuansafajarcemerlang.com/) |
| 4 | [Tickitz Cinema](https://tickitz-cinema-react.vercel.app/), [Wazwez](https://koda-b4-html.vercel.app/) ([kode sumber](https://github.com/Anggiprayoga28/Koda-B4-HTML)) |

Untuk aplikasi yang memiliki folder frontend dan backend, keduanya ditampilkan sebagai satu proyek. Gambar aplikasi menggunakan antarmuka lokal atau halaman publik. Folder kerja perusahaan, data peserta, dan konfigurasi aplikasi tidak disertakan.

## Video proyek

| Proyek | Durasi | Berkas di `assets/videos/` |
| --- | --- | --- |
| Company Profile Optimal | 0:40 | `company-profile-optimal.mp4` |
| CBT Klinik UKOM | 1:45 | `cbt-klinik.mp4` |
| CBT Optimal | 1:21 | `cbt-optimal.mp4` |
| Presensi Webinar Klinik UKOM | 0:33 | `presensi-klinik.mp4` |
| Optimal Penerbit | 0:48 | `optimal-penerbit.mp4` |

Kelima rekaman layar menggunakan MP4 H.264 tanpa audio. Sejumlah nomor kontak dan kolom akun, transaksi, serta presensi telah diburamkan pada salinan ini. Galeri hanya memuat rekaman saat detail proyek tersebut dibuka. Pada ekspor HTML satu berkas, seluruh video tersimpan di dalam halaman untuk diputar tanpa koneksi internet.

## Mengubah isi

- Edit nama, pengalaman, pendidikan, rekomendasi, proyek, dan kontak di `index.html`. Data disimpan secara lokal. Perubahan profil di LinkedIn perlu disalin secara manual.
- Tiap `details` dalam `.workbook` berisi satu pengalaman. Kartu pendidikan menggunakan `article.school`. Koda memiliki dua periode berbeda di LinkedIn. Pendidikan dimulai Juni 2025 dan masih tercatat berlangsung. Peran trainee berlangsung Juli–Desember 2025.
- Detail pengalaman di Optimal ada di `#optimal-record` dalam `index.html`. Saat mengubah tautan proyek di sana, cocokkan tujuan tautan dengan ID `article.project-detail` di galeri. Perbarui pula ringkasan di `src/cv.html` jika diperlukan.
- Rekomendasi bersumber dari 14 tulisan dalam tangkapan layar LinkedIn milik Anggi. Salin satu `article.letter` di dalam `.letters` untuk menambahkan tulisan lain. Isi nama, peran, hubungan kerja, tanggal, dan paragraf asli. Tandai satu kalimat sebagai `span.excerpt` untuk cuplikan kartu. Tetapkan bahasa kutipan dengan atribut `lang` pada `blockquote`. Urutan kartu dan jumlah rekomendasi mengikuti daftar ini.
- Setiap elemen `article.project-detail` mewakili satu proyek. Urutannya menentukan nomor foto dan halaman. Salin satu artikel untuk menambahkan proyek, lalu perbarui ID, judul, deskripsi, atribut `data-*`, gambar, dan tautan yang relevan. Gunakan ID unik untuk artikel dan judul. Atribut `aria-labelledby` harus sesuai dengan ID judul.
- Tautan situs pada kartu dan daftar lengkap mengikuti alamat `a` di dalam `.detail-links`. Tambahkan tautan di sana jika situs proyek sudah tersedia.
- Untuk menambah video, simpan MP4 di `assets/videos/`. Salin elemen `a.project-movie` ke dalam `.detail-copy` proyek yang sesuai, di luar `.detail-links`. Perbarui `href`, nama unduhan di `download`, deskripsi singkat di `data-description`, dan durasi di `span`. Situs membuat pemutar dari templat `#film-layout` saat detail dibuka. Tautan unduh tetap berfungsi jika JavaScript dimatikan. Periksa rekaman untuk memastikan tidak ada data pribadi yang ikut ditampilkan. Untuk menjaga kompatibilitas dengan pemutaran offline di WebKit, kelima video ini memakai MP4 terfragmentasi, H.264 High Level 4.0, dan piksel yuv420p.
- Gunakan `data-card-src` untuk gambar kartu dan `img` di dalam artikel untuk gambar detail. Tanpa `data-card-src`, keduanya menggunakan gambar detail.
- LMS Optimal menggunakan `assets/images/lms.png` untuk kartu, detail, daftar, dan tampilan perbesar. Berkas ini menampilkan halaman kursus tanpa nomor ponsel. Saat menggantinya, pastikan gambar aman untuk dibagikan sebelum menyimpannya di repositori.
- Gambar ada di `assets/images/`. Jika mengganti foto utama, sesuaikan garis potong `#silhouette` di `index.html`.
- Gaya kertas, tata letak, tampilan ponsel, dan animasi ada di `src/*.css`. Interaksi dan garis penghubung ada di `src/scrapbook.js`.
- Untuk memperbarui CV yang diunduh pengunjung, ganti `assets/CV-Anggi-Prayoga.pdf` dengan PDF terbaru. Berkas `src/cv.html` adalah versi ringkas satu halaman untuk dicetak secara terpisah.
- Setelah mengganti PDF, jalankan `node tools/offline-cv.mjs` untuk memperbarui salinan unduhan lokal.
- Jalankan `node tools/standalone.mjs` untuk menyatukan situs dan semua aset dalam `Portofolio-Anggi-Prayoga.html` di folder induk. Perintah ini menimpa hasil ekspor sebelumnya.

## Referensi

Desain mengikuti tema scrapbook dalam [video @ahmdstwan0](https://www.tiktok.com/@ahmdstwan0/video/7724237536440290568). Isi profil dirangkum dari [LinkedIn Anggi Prayoga](https://www.linkedin.com/in/anggi-prayoga/), CV, portofolio sebelumnya, dan [GitHub](https://github.com/Anggiprayoga28). Riwayat kerja dan pendidikan mengikuti tangkapan layar profil LinkedIn yang diberikan Anggi. Teks [rekomendasi](https://www.linkedin.com/in/anggi-prayoga/details/recommendations/) mempertahankan bahasa penulis masing-masing. Lihat di LinkedIn mungkin memerlukan login. Tangkapan layar akun tidak disertakan dalam situs.

Rincian teknis PT Optimal Untuk Negeri bersumber dari rangkuman Anggi. Portal webinar Optimal dan Klinik UKOM dihitung sebagai satu sistem. Angka 1.000 pendaftaran serentak merujuk pada simulasi uji beban. Sistem OBE dan akreditasi LAM-PTKes tercantum di pengalaman dan CV saja.

Font disimpan secara lokal bersama lisensinya di `assets/fonts/`.
# new-porto
