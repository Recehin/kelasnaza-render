# Kelas Naza Render

Pipeline render publik untuk video pendek Matematika SD Kelas Naza memakai Remotion dan GitHub Actions.

## Komposisi saat ini

Proof standar Kelas Naza (bukan flagship bernomor baru): Kelas 5,
`1/2 + 1/3 = ? Bukan 2/5!` — frame 0 langsung soal dan jawaban jebakan
dicoret, kue pecahan dibelah jadi per enam lalu dihitung, pose Kelci dan
Kak Naza berganti per fase, kartu simpan, dan pertanyaan penonton dengan
countdown berpikir 3 detik. Sapaan di dalam video: Teman Kelci.

- Format vertikal 720×1280, 30 fps, MP4 H.264
- Cover PNG dari frame pertama
- Artifact GitHub Actions disimpan selama 7 hari

## Audio: visual senyap di GitHub, VO lokal

Workflow GitHub merender **visual senyap** (`withAudio: false`). Voiceover
Kak Naza yang baru tidak dimasukkan ke repository publik ini. Timing animasi
tetap dikunci ke durasi segmen VO yang terukur, jadi proof lokal dengan
`withAudio: true` (file VO di `public/local-audio/`, tidak ikut ter-commit)
sinkron dengan visual yang sama.

## Cara menjalankan

1. Buka tab **Actions**.
2. Pilih **Render Kelas Naza video**.
3. Klik **Run workflow**.
4. Setelah selesai, unduh artifact `kelasnaza-render-*`.

Workflow juga berjalan otomatis ketika kode render di branch `main` berubah.

## Pengembangan lokal

```bash
npm ci
npx remotion browser ensure
npm run render:sample
```

Hasil lokal berada di `renders/kelasnaza-sample.mp4`.

## Catatan

Repository ini publik. Jangan masukkan token, kata sandi, data pribadi, audio yang belum boleh dipublikasikan, atau aset internal ke repository ini.
Pose karakter dan font Fredoka/Nunito (OFL) disertakan sebagai data URI
terkompresi di `src/` agar visual render GitHub sama dengan lokal.
