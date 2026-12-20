# Implementasi gambar statis dengan Remotion

## Proyek dan dependensi

Periksa proyek yang ada terlebih dahulu. Gunakan package manager dan lockfile proyek tersebut. Untuk proyek baru, buat folder terpisah, lalu pasang `react`, `react-dom`, `remotion`, dan `@remotion/cli`, serta tipe React/TypeScript bila diperlukan. Pilih versi React yang kompatibel menurut peer dependencies versi Remotion yang dipakai.

Semua paket `remotion` dan `@remotion/*` harus memakai versi persis sama. Pada proyek baru, resolve satu versi Remotion yang tersedia lalu pin versi itu untuk seluruh paket Remotion; jangan memasang paket `latest` terpisah sehingga versinya bisa berbeda. Pertahankan versi dan lockfile proyek yang sudah bekerja. Tidak perlu menambahkan dependensi video atau generator proyek video hanya untuk satu gambar.

Jika perlu menginstal dependensi atau mengunduh browser dan jaringan dibatasi, gunakan mekanisme izin lingkungan. Jangan melaporkan komposisi sudah dirender jika instalasi/render sebenarnya gagal.

Struktur minimal:

```text
project/
  package.json
  src/
    index.ts
    Root.tsx
  public/
    assets/
    fonts/
```

Kode berikut hanya contoh registrasi yang dapat diadaptasi, bukan template visual yang harus dipaksakan pada setiap referensi.

`src/index.ts`:

```ts
import {registerRoot} from 'remotion';
import {RemotionRoot} from './Root';

registerRoot(RemotionRoot);
```

`src/Root.tsx`:

```tsx
import React from 'react';
import {AbsoluteFill, Still} from 'remotion';

type PosterProps = {
  title: string;
  subtitle: string;
  background: string;
  foreground: string;
};

const Poster: React.FC<PosterProps> = ({
  title,
  subtitle,
  background,
  foreground,
}) => (
  <AbsoluteFill
    style={{
      backgroundColor: background,
      color: foreground,
      fontFamily: 'Arial, sans-serif',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 120,
        width: 940,
        fontSize: 150,
        fontWeight: 900,
        letterSpacing: -6,
        lineHeight: 0.92,
        whiteSpace: 'pre-wrap',
      }}
    >
      {title}
    </div>
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom: 90,
        fontSize: 34,
      }}
    >
      {subtitle}
    </div>
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <Still
    id="GraphicStill"
    component={Poster}
    width={1080}
    height={1350}
    defaultProps={{
      title: 'Judul desain',
      subtitle: 'Teks pendukung',
      background: '#1249C6',
      foreground: '#D4FF00',
    }}
  />
);
```

Ganti copy, warna, ukuran, font, dan seluruh layout sesuai brief. Untuk beberapa rasio gunakan registrasi `<Still>` terpisah; adaptasi komponen agar layout tiap rasio benar, bukan hanya mengubah ukuran registrasinya.

Contoh di atas hanya kerangka registrasi. Untuk dua output PNG + PSD, tambahkan mode render per layer sesuai [panduan PSD](psd-export.md) sebelum membangun desain. Latar di root contoh tersebut perlu dipindahkan ke layer latar tersendiri agar ekspor layer lain transparan.

## Aset dan font

Foto/logo lokal di `public/assets/` dapat dimasukkan dengan:

```tsx
import {Img, staticFile} from 'remotion';

<Img
  src={staticFile('assets/hero.png')}
  style={{
    position: 'absolute',
    left: 380,
    top: 400,
    width: 650,
    height: 850,
    objectFit: 'contain',
    zIndex: 3,
  }}
/>
```

`hero.png` harus benar-benar tersedia sebelum contoh ini digunakan. `staticFile()` mengacu ke `public/`, bukan path absolut Windows. Hindari hotlink untuk file final bila bahan dapat disimpan lokal. Periksa tepi cutout, halo latar, orientasi cahaya, titik kontak objek dengan lantai, dan ketajaman pada ukuran ekspor.

Gunakan `@remotion/fonts` untuk font lokal jika diperlukan dan pin versinya sama dengan `remotion`. Jalankan `loadFont({family, url: staticFile('fonts/nama-font.woff2'), weight})` di modul yang dimuat oleh entry point, lalu pakai family tersebut di CSS. Pastikan varian weight yang dipakai benar-benar tersedia. Tunggu font siap sebelum mengukur atau merender teks. Untuk loader khusus, gunakan mekanisme `delayRender`/`continueRender` dan tangani kegagalan agar render tidak diam menunggu.

## Ekspor gambar

Dari direktori proyek, dengan CLI lokal yang sudah terpasang:

```sh
npx remotion still src/index.ts GraphicStill "PATH_OUTPUT/poster.png" --image-format=png
```

Ganti `PATH_OUTPUT` dengan folder output sesungguhnya dan buat foldernya bila belum ada. Perintah ini menghasilkan file gambar, tanpa proses ekspor video. Gunakan CLI lokal agar `npx` tidak memasang versi lain secara diam-diam.

Untuk copy yang dibaca dari input props, simpan objek JSON ke file dan tambahkan `--props=brief.json`. Ini menghindari masalah escaping kutip JSON di shell Windows.

PNG adalah default. Untuk JPEG gunakan ekstensi `.jpg`, `--image-format=jpeg`, dan kualitas yang sesuai. Untuk PNG transparan, hilangkan latar opak dari komposisi, periksa opsi transparansi renderer versi terpasang jika diperlukan, lalu verifikasi alpha file hasilnya. Jangan menambahkan opsi codec/pixel format video untuk mengekspor gambar.

Jangan menggunakan `remotion render`, MP4, atau capture screenshot browser sebagai jalur hasil final skill ini. CLI Still sudah menghasilkan ukuran kanvas yang ditentukan, tidak tergantung ukuran jendela Studio. Jika browser bawaan belum tersedia, ikuti mekanisme unduh browser Remotion yang cocok dengan versi terpasang; jangan langsung mengganti browser tanpa alasan konkret.

Remotion Still tidak menyediakan ekspor PSD langsung. Setelah PNG final lolos pemeriksaan visual, lanjutkan ke [ekspor PSD berlapis](psd-export.md) untuk menyelesaikan output kedua.

## Perbandingan dengan referensi

Untuk poster dengan headline besar dan objek cutout, cocokkan terlebih dahulu: warna latar, blok headline, skala/posisi objek, lalu label, logo, dan footer. Gunakan garis dasar serta landmark visual, bukan perkiraan gaya secara umum. Teks outline dapat dibuat sebagai duplikat dekoratif di belakang teks utama; tetap pertahankan copy utama sebagai teks yang bisa diedit.

Foreground blur, bayangan kontak, dan elemen yang keluar sebagian kanvas dapat memberi kedalaman tanpa Three.js. Sesuaikan dengan referensi; jangan selalu menambahkan efek yang sama. Hindari meniru foto kompleks dengan SVG sederhana ketika foto tersebut merupakan pusat perhatian.

## Dokumentasi resmi

Periksa dokumentasi yang sesuai versi terpasang untuk opsi yang belum jelas:

- [Still](https://www.remotion.dev/docs/still): registrasi komposisi gambar.
- [CLI Still](https://www.remotion.dev/docs/cli/still): ekspor langsung gambar.
- [Fonts](https://www.remotion.dev/docs/fonts): pemuatan font yang konsisten.
