# Ekspor PNG dan PSD berlapis

## Kontrak hasil

Hasil default: `nama-desain.png` dan `nama-desain.psd` dengan kanvas sama. PSD berisi layer raster yang terpisah, bukan satu poster flattened. Layer judul dapat dipindah atau disembunyikan di Photoshop, tetapi isi teksnya belum bisa diketik ulang dengan Type Tool. Teks, vector shape, smart object, dan layer effect native Photoshop tidak dibuat oleh skrip ini. Untuk mengubah copy, edit sumber React lalu render ulang.

Jika user meminta hanya PNG, lewati ekspor PSD. Jika meminta PSD saja, PNG komposit tetap dibuat sebagai bahan kerja tanpa perlu diserahkan. Jika meminta JPEG + PSD, buat komposit PNG lossless sebagai bahan kerja untuk manifest; jangan memakai JPEG yang sudah terkompresi untuk memeriksa kecocokan layer.

Jangan mengklaim dukungan teks native kecuali benar-benar membuat dan mengujinya melalui workflow lain. Pembuatan teks native dengan library PSD dapat memerlukan font serta metadata khusus dan regenerasi tampilan teks di Photoshop; tidak sama dengan mengekspor piksel React.

## Siapkan layer sejak awal

Gunakan layer logis sesuai komposisi, misalnya Background, Headline, Hero, Foreground, Label, Logo, Footer. Pecah teks terpisah bila user perlu menggeser masing-masing teks. Satukan efek yang bergantung satu sama lain, seperti group opacity atau backdrop filter, ke satu layer logis dan jelaskan komprominya bila mengurangi fleksibilitas.

Semua layer ekspor harus memakai blend normal dan opacity PSD 100%; opacity, shadow, blur, mask, dan transform sudah dirender ke piksel layer. Efek yang membutuhkan warna latar dari layer lain perlu dibangun ulang sebagai layer mandiri atau dirender bersama elemen terkait. Jangan memasukkan latar utuh ke setiap layer karena layer atas akan menutupi layer bawah.

Contoh pola isolasi, untuk ditambahkan ke komponen poster:

```tsx
type ExportProps = {renderLayer: string | null};

const Poster = ({renderLayer}: ExportProps) => {
  const layerStyle = (id: string, zIndex: number): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    zIndex,
    visibility: renderLayer === null || renderLayer === id ? 'visible' : 'hidden',
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{...layerStyle('background', 0), background: '#1249C6'}} />
      <div style={layerStyle('headline', 1)}>{/* teks React */}</div>
      <div style={layerStyle('hero', 2)}>{/* Img objek */}</div>
    </AbsoluteFill>
  );
};
```

Pola ini hanya potongan kode; gunakan import `React`, `AbsoluteFill`, dan `Img` sesuai komponen. Tambahkan `renderLayer: null` pada `defaultProps` Still dan pertahankan copy/palet user yang sama pada setiap render. Jangan mengandalkan nilai undefined untuk mode semua layer jika prop ini bisa ditimpa.

Sembunyikan layer tanpa mengubah geometri. Hindari nested layer dengan `visibility: visible` yang menimpa visibility parent tersembunyi. Semua elemen dengan ID logis yang sama harus diekspor bersama, termasuk shadow. Jangan mengukur ulang atau memindahkan teks saat mode ekspor berubah.

## Render PNG final dan layer

1. Render PNG final dengan `renderLayer: null`.
2. Buat file props JSON untuk setiap layer, dengan copy/palet sama dan `renderLayer` berisi ID layer.
3. Render dengan kanvas dan skala persis sama ke `work/layers/<id>.png`, memakai `remotion still ... --image-format=png --props=<file-props.json>`.
4. Periksa alpha PNG layer selain latar. Root, CSS global, atau wrapper tidak boleh menyisipkan background opak.
5. Jangan gunakan layer kosong; hapus dari manifest jika dekorasi memang tidak dipakai.

## Jalankan skrip penyusun PSD

Dependensi yang diuji untuk skrip: `ag-psd@34.2.3` dan `pngjs@7.0.0`, tanpa `node-canvas`. Pasang di direktori proyek/kerja yang dipakai untuk menjalankan skrip:

```sh
npm install --save-dev --save-exact ag-psd@34.2.3 pngjs@7.0.0
```

Buat manifest JSON. Seluruh path input relatif terhadap lokasi manifest; output PSD diberikan sebagai argumen CLI. Urutan `layers` adalah **paling bawah ke paling atas**, sama dengan urutan render CSS. Semua PNG input harus sebesar kanvas final.

```json
{
  "composite": "final.png",
  "layers": [
    {"name": "Background", "file": "layers/background.png"},
    {"name": "Headline", "file": "layers/headline.png"},
    {"name": "Hero", "file": "layers/hero.png"}
  ]
}
```

Dari direktori proyek tempat dependensi terpasang:

```sh
node "PATH_SKILL/scripts/export-psd.cjs" "PATH_WORK/layers.json" "PATH_OUTPUT/nama-desain.psd"
```

Ganti path contoh dengan lokasi sebenarnya dan beri kutip pada path yang memiliki spasi. Skrip mencari dependensi dari working directory, sehingga tidak perlu memasang `node_modules` di dalam folder skill. Jangan menambahkan `node_modules` atau file tes sementara ke paket skill/repository.

Skrip memvalidasi ukuran, nama layer unik, minimal dua layer, dan layer tidak kosong. Skrip menyusun ulang PNG layer dengan alpha normal lalu membandingkannya dengan PNG final: rata-rata selisih kanal premultiplied harus <= 0.5/255, dan paling banyak 0.5% piksel boleh berselisih > 8/255. Angka toleransi ini menampung perbedaan pembulatan, bukan perbedaan layout. Jika gagal, perbaiki urutan, isolasi latar, opacity, atau efek yang bergantung layer lain; jangan mengganti PNG final dengan komposit yang salah agar cek lolos.

PSD menyimpan PNG final sebagai merged preview dan layer terpisah dengan bounds yang dipangkas ke piksel tidak transparan. File hasil dibaca ulang sebelum disimpan untuk memeriksa dimensi, jumlah, dan nama layer. Skrip tidak menghasilkan teks native maupun profil CMYK.

## Verifikasi dan serahkan

- Buka PNG final dan hasil rekonstruksi layer untuk perbandingan visual bila perlu; jangan menyamakan merged preview dengan bukti bahwa semua layer benar.
- Jika Photoshop tersedia, buka PSD, periksa susunan layer, dan coba sembunyikan/pindahkan satu elemen. Jika hanya memakai parser, katakan itu; jangan mengklaim pengujian Photoshop.
- Tautkan PNG dan PSD final, jelaskan singkat bahwa PSD memakai layer raster. Layer PNG dan manifest adalah bahan kerja, bukan pengganti PSD final.

Rujukan implementasi: [ag-psd](https://github.com/Agamnentzar/ag-psd), [struktur PSD](https://github.com/Agamnentzar/ag-psd/blob/master/README_PSD.md), dan [PNGJS](https://github.com/pngjs/pngjs).
