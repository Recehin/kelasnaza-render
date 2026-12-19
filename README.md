# Kelas Naza Render

Pipeline render publik untuk video pendek Matematika SD Kelas Naza memakai Remotion dan GitHub Actions.

## Hasil render

- Format vertikal 720×1280
- 30 fps
- MP4 H.264
- Cover PNG dari frame pertama
- Artifact GitHub Actions disimpan selama 7 hari

## Cara menjalankan

1. Buka tab **Actions**.
2. Pilih **Render Kelas Naza video**.
3. Klik **Run workflow**.
4. Isi label, soal, jawaban jebakan, jawaban benar, dan penjelasan.
5. Setelah selesai, unduh artifact `kelasnaza-render-*`.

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
