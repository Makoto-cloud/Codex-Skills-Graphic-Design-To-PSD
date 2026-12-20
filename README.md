<p align="center">
  <img src="docs/images/banner.png" alt="Skills — Graphic Design" width="720">
</p>

<h1 align="center">Design to PSD for Codex</h1>

<p align="center">
  Dari satu gambar referensi ke PNG siap pakai dan PSD berlapis untuk Photoshop.<br>
  <strong>Skill Codex karya EHANZ</strong>
</p>

<p align="center">
  <a href="#contoh-hasil">Contoh hasil</a> ·
  <a href="#mulai-di-codex">Mulai di Codex</a> ·
  <a href="#mengedit-di-photoshop">Mengedit di Photoshop</a> ·
  <a href="docs/README.en.md">English</a>
</p>

**Remotion Graphic Still** membantu kamu membangun ulang poster, flyer, thumbnail, atau konten media sosial dari gambar statis. Codex menyusun kembali latar, judul, objek, dan ornamen sebagai elemen terpisah. Kamu bisa mempertahankan komposisi referensi sambil mengganti tema, ukuran, dan isi desain.

## Contoh hasil

![Poster Wisuda berwarna magenta di kiri dan adaptasi bertema Kerja berwarna jingga di kanan](docs/images/result.png)

Pada contoh ini, posisi judul dan sudut lampu lalu lintas tetap serupa. Tema berubah dari **Wisuda** menjadi **Kerja**. Ikon toga berganti menjadi tas kerja, sementara warna magenta berganti menjadi jingga.

## Mulai di Codex

Siapkan **Codex CLI atau ekstensi IDE**, **Node.js**, dan **npm**. Codex memerlukan akses untuk menjalankan perintah lokal serta mengunduh dependensi dan browser render jika belum tersedia.

1. Unduh repositori melalui **Code → Download ZIP** di GitHub, lalu ekstrak. Kamu juga bisa menggunakan Git untuk mengkloningnya.
2. Buka folder yang berisi `README.md` dan `.agents` di Codex. Skill sudah berada di [`.agents/skills/remotion-graphic-still/`](.agents/skills/remotion-graphic-still/).
3. Ketik `/skills` atau `$` untuk mencari **Remotion Graphic Still**. Jika belum muncul, mulai ulang Codex dari folder tersebut.
4. Lampirkan gambar referensi beserta aset yang ingin digunakan, lalu kirim prompt berikut.

```text
$remotion-graphic-still
Buatkan desain berdasarkan referensi ini.
```

Codex akan menanyakan detail yang belum tersedia. Untuk memberi arahan lengkap dalam satu pesan, coba contoh berikut.

```text
$remotion-graphic-still
Adaptasi poster terlampir untuk tema lingkungan kerja.
Gunakan ukuran 1080 × 1350 piksel (4:5) dan palet jingga.
Pertahankan sudut lampu lalu lintas. Ganti ikon toga dengan tas kerja.
Gunakan judul “Kerja”, label “Lingkungan”, dan teks “Kerja Nyaman, Hasil Maksimal”.
Pisahkan latar, judul, label, lampu, dan teks pendukung ke layer masing-masing.
Kirim PNG final, PSD berlapis, dan sumber React agar teks bisa saya revisi.
```

<details>
<summary><strong>Memakai skill di proyek lain</strong></summary>

Salin seluruh folder [`remotion-graphic-still`](.agents/skills/remotion-graphic-still/) ke salah satu lokasi berikut. Sertakan subfolder `agents`, `references`, dan `scripts`.

| Cakupan | Folder tujuan |
| --- | --- |
| Satu proyek | `.agents/skills/` di dalam proyek tersebut |
| Semua proyek di Windows | `%USERPROFILE%\.agents\skills\` |
| Semua proyek di macOS atau Linux | `~/.agents/skills/` |

Pastikan struktur akhirnya berupa `.agents/skills/remotion-graphic-still/SKILL.md`. Lihat [panduan skill Codex](https://developers.openai.com/codex/skills/) untuk opsi pemasangan lainnya.

</details>

## Mengedit di Photoshop

Secara default, Codex menghasilkan dua file dengan ukuran kanvas yang sama.

| File | Penggunaan |
| --- | --- |
| **PNG** | Lihat komposisi lengkap atau langsung gunakan gambar untuk publikasi. |
| **PSD** | Pilih layer di panel **Layers** untuk memindahkan, menyembunyikan, atau mengedit piksel satu elemen. |

> [!IMPORTANT]
> **PSD menggunakan layer raster.** Kamu bisa menggeser judul dengan **Move Tool**, tetapi hurufnya tidak bisa diketik ulang dengan **Type Tool**. Untuk mengubah tulisan, minta Codex merevisi sumber React lalu mengekspor ulang desain. Minta juga sumber React jika ingin menyimpannya untuk revisi berikutnya.

Skill membangun ulang elemen yang terlihat pada gambar. Layer asli dari file sumber, bagian objek yang tertutup, dan font yang tidak tersedia mungkin perlu dibuat ulang. Sertakan logo, foto, dan font asli jika ingin hasil yang lebih dekat dengan referensi.

## Cara kerja

1. [**Analisis referensi**](.agents/skills/remotion-graphic-still/SKILL.md) — Codex memeriksa rasio, tata letak, tipografi, warna, dan urutan elemen.
2. [**Render gambar**](.agents/skills/remotion-graphic-still/references/remotion-still.md) — React dan Remotion Still menghasilkan PNG final serta PNG terpisah untuk setiap layer.
3. [**Ekspor PSD**](.agents/skills/remotion-graphic-still/references/psd-export.md) — [Skrip ekspor](.agents/skills/remotion-graphic-still/scripts/export-psd.cjs) menyusun layer dari bawah ke atas, membandingkan gabungannya dengan PNG final, lalu memeriksa ukuran, jumlah, dan nama layer dalam PSD.

Repositori ini berisi skill, panduan teknis, skrip ekspor, dan gambar contoh. Proyek React serta file PSD dibuat saat skill dijalankan.
