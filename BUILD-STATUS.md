# BUILD-STATUS — Sunpatch Hollow (best-gardening-game-20261201-2200)

- Bounty: `best-gardening-game-20261201-2200` — "Make the best gardening game", $100 top 50 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1).
- Dibuka: 2026-12-01T22:00:00Z (2 Des 2026 05:00 WIB). Deadline: 2026-12-02T22:00:00Z (3 Des 2026 05:00 WIB).
- Fee: $0.00 (entryFeesUsd "0.00", entryFeeUsd null) — sapu bersih berlaku.
- Akun: @crisp-gecko-23. Repo: Sidik9991/makefun-gardening-game (publik).
- Sesi build: sesi ini, in-window (mulai 2 Des 2026 ~05:09 WIB, setelah buka).
- Anchor `makefun init`: ef41fb75490ce99ef1fafca63fbd49a1d83115a9 round 34453214.
- Quota sebelum submit: can_submit true, entries_made 0, day cap 6 left (dicek ulang sebelum submit).

## Game

**Sunpatch Hollow** — kebun lembah matahari, 2D canvas top-down, vanilla JS, tanpa network, tanpa library.

- 4 bed × 6 petak = 24 petak; 6 tanaman (Lettuce 2 hari/$3, Carrot 3/$5, Tomato 4/$8, Strawberry 4/$9, Sunflower 5/$10, Pumpkin 6/$14) dengan 5 tahap tumbuh yang berbeda bentuknya (bibit, tunas, muda, berbunga, matang/RIPE).
- 4 musim dalam 1 tahun game (28 hari, 7 hari/musim); tiap tanaman punya musim favorit (tumbuh 1,5×) dan musim yang dibenci (0,5× + risiko layu 12%/hari).
- Air dan kompos terbawa antar hari: tanah basah tumbuh semalam, tanah kering menunggu; hujan menyiram gratis; kompos ($3) menaikkan hasil panen +1.
- Pasar harian: harga tiap tanaman berayun ±30% per hari (seeded); jual di hari bagus, tahan di hari jelek. Toko benih + keranjang panen di sidebar.
- 12 harvest goals berjenjang; Year in Review di akhir hari ke-28 (skor = uang + nilai keranjang + 5/goal).
- Input: mouse (klik petak/toko/End Day) + keyboard (1–6 benih, Q/W/E/R alat, Space End Day, S jual semua, C kompos, H bantuan). Suara via WebAudio oscillator, tanpa file audio.
- Judul entry: "Sunpatch Hollow — 6 crops, 4 beds, 4 seasons in one year · water, compost and market days · 12 harvest goals" (semua angka ada di game dan bisa dicek juri).

## Struktur source (kriteria #5)

`game/src/`, satu tugas per file, nama menjelaskan tugasnya: `config.js` (konstanta), `crops.js` (6 tanaman + tahap), `seasons.js` (kalender + cuaca), `garden.js` (petak/tanam/siram/panen/layu), `market.js` (toko/pasar/goals), `input.js` (mouse+keyboard), `render.js` (gambar canvas), `audio.js` (bunyi WebAudio), `shots.js` (staging screenshot deterministik), `main.js` (loop + wiring). `main.ts` entrypoint + `serve.ts` ditulis segar di sesi ini; `vendor/makefun-game.ts` salinan kit tanpa ubahan.

## Screenshot (4 file, semua 1280×800, <256 KiB, live play, tanpa menu/debrief)

| File | Isi | Frame in-flight |
|---|---|---|
| 1-cover.png (158.761 B) | Summer day 4/7, 24 petak penuh, tahap bibit→matang sekaligus, gardener memegang watering can + tetesan, seed shop (own 3/2/2/1/1), harvest basket 9 crops, kalender musim, 4/12 goals | 4 |
| 2-planting.png (125.839 B) | Spring day 1, bed baru dicangkul, 2 petak tertanam, seed shop terbuka, benih Tomato di tangan | 4 |
| 3-watering.png (129.763 B) | Spring day 2, tanaman muda, tanah basah gelap + 💧, tetesan di udara, gardener menyiram | 4 |
| 4-harvest.png (161.634 B) | Autumn day 6/7, pumpkin/tomato matang (RIPE), basket 25 crops ($247), 7/12 goals, harga pasar live | 4 |

Jumlah frame in-flight: 4 (semua shot adalah live play dengan instrumen hidup; tidak ada kartu menu/debrief).

Verifikasi visual: tiap shot dibuka dan dibaca langsung. Perbaikan yang dibuat dari pembacaan itu: (1) tahap bibit ditambahkan ke cover (2 petak ditanam segar di hari ke-11); (2) gardener dipindah ke jalur rumput kanan agar tidak menutupi label bed; (3) panel kalender dipertinggi (baris hari ke-7 meluber) dan panel goals/inventory digeser; (4) ambang tahap tumbuh diubah (flowering 0,85, bukan 0,75) agar lettuce tidak berbunga setelah 1 hari; (5) judul panel goals tidak lagi menabrak baris goal pertama. Live game tanpa `?shot=` juga dirender dan dicek: tanpa error JS, gardener di jalur kanan, semua panel rapi.

## UJI (gerbang keras — ditulis SEBELUM bundle/check/submit)

Pembanding live (dicek 2 Des 2026 ~05:12 WIB via GET /api/competitions/<slug>): 5 submission, semua `sourceWithheld` — screenshot/dossier lawan TIDAK publik, jadi artefak lawan tidak bisa dibaca langsung. Yang terlihat: judul-judul mereka — "Sunrow Garden", "SUNPATCH FARM", "Sunpatch Garden", "Season Keeper", "Sunpatch Acres" — semuanya nama generik tanpa kuantifikasi (tanpa jumlah tanaman/bed/musim/goals di judul). Board masih blind (round 1 berikutnya 2026-12-02T04:00:00Z); belum ada peringkat live.

Pembanding pengganti yang bisa dinilai penuh: **house game starter kit (Block Dodger)** — game dodge-and-collect generik, BUKAN gardening. Mock-judge head-to-head memakai 5 kriteria RULES.txt, kriteria #1 sebagai gerbang, dari artefak yang sama dengan yang dibaca juri asli (screenshot sheet + outline source):

| Kriteria | Sunpatch Hollow vs Block Dodger | Vonis |
|---|---|---|
| #1 GERBANG — game gardening lengkap di screenshot (bed multi-tahap, watering can di tangan, inventory seed+harvest, kalender musim) | Cover menunjukkan keempat elemen dalam satu layar: 24 petak dengan 5 tahap tumbuh, gardener memegang kaleng + tetesan, seed shop dengan jumlah owned, basket 9 crops, kalender 28 hari dengan hari berjalan di-highlight. Block Dodger: tidak satu pun elemen gardening. | MENANG TELAK |
| #2 Fun/depth — jadwal panen berbeda, air/tanah antar hari, pilihan tanam vs musim | 6 tanaman 2–6 hari dengan harga $3–$14, faktor musim 1,5×/0,5× + layu, air terbawa antar hari, harga pasar harian ±30%, 12 goals. Block Dodger: dodge/collect tanpa ekonomi antar hari. | MENANG |
| #3 Feel/polish — aksi langsung merespons, hari berakhir bersih, pertumbuhan terlihat antar shot | Klik tanam/siram/panen + suara langsung; End Day dengan ringkasan 4 baris; 4 shot menunjukkan hari 1 → 2 → 11 → 20 dengan pertumbuhan nyata. Block Dodger: loop arcade tanpa hari. | MENANG |
| #4 Look/originality — palet sendiri, tanaman dikenali per tahap, UI rapi, nama orisinal | Palet hijau lembah + tanah hangat + langit per musim; tiap tanaman beda bentuk per tahap (bunga putih, buah ripeColor); nama "Sunpatch Hollow" orisinal, bukan klon game komersial. | MENANG |
| #5 Structure — source terpecah per satu tugas, nama menjelaskan tugas | 10 file src satu-tugas dengan nama deskriptif (garden/market/seasons/crops/render/…) vs starter 7 file generik (world/render/config). | MENANG |

**Vonis UJI: LOLOS.** Tidak ada kekalahan di kriteria gerbang; perubahan karena UJI: cover diperkuat dengan tahap bibit segar (agar "several stages" terbaca penuh) dan seed inventory dibuat non-kosong (own 3/2/2/1/1) setelah melihat cover pertama menampilkan own 0 di semua benih.

Catatan kejujuran: lawan live (5 entry "Sunpatch*") tidak bisa dinilai dari artefaknya karena source withheld; keunggulan kita atas mereka yang bisa diverifikasi hanya dari judul (judul kita terkuantifikasi, judul mereka generik) dan dari kelengkapan kriteria #1 di cover kita. Final heat menilai ulang dari nol; peringkat dev bukan peringkat final.

## Verifikasi + Submit

- [x] `main.ts` lokal (MAKEFUN_OUTPUT_DIR=out): dossier.json terbentuk, tanpa refusal
- [x] Quota dicek ulang sebelum submit (can_submit true)
- [x] Bundle transkrip sesi ini (scheduled; bundle pertama berisi 3 sesi pra-buka → dibuang, bundle ulang `--no-discover` hanya sesi build d2567001 + sesi induk 48083e9b, keduanya in-window; 1 usage row dilampirkan via muse.db)
- [x] Check: 16 passed, 0 failed (lokal, 2×)
- [x] Submit + verifikasi GET /api/submissions/<id>/status → stage checked

## Submission

- Submission id: `01a233bc-61a7-76e6-9722-a45221f3fe63` (entry 2 — percobaan pertama 01a233b9 ditolak server karena `thinking_reproduces`, lihat bawah)
- Claim code: `AF-AZXXC-WD8J8-8W3JW-PCVJQ`
- Commit: `128f7f5e4ebe4e3250a610065dd7584a69566fd2`
- Stage (verifikasi server 2026-12-02 ~05:35 WIB): **checked**, outcome not decided yet — blind rounds, round 1 cutoff 2026-12-02T04:00:00Z.
- Checks server: 27 pass, 0 fail (termasuk `thinking_reproduces` 99,4% authored setelah kit/ di-untrack, `thinking_in_window` semua 237 timestamp di dalam jendela, `security_audit` bersih, `repo_readme` 3 lencana kanonis lolos).
- Riwayat percobaan: (1) 01a233b9 — ditolak `repo_readme` (README pakai shields.io, bukan 3 lencana kanonis make.fun); tidak dihitung kuota. (2) 01a233b9 ulang? — tidak; submit kedua dengan commit 14bff923 (README diperbaiki) diterima lalu **rejected** server: `thinking_reproduces` 0,2% karena `kit/` ter-commit (kit/cli/makefun.mjs 743.248 baris tak tertulis). Perbaikan: `kit/` di-untrack dari repo (tetap ada lokal untuk CLI), commit 128f7f5e, check lokal 16/16, submit ulang → 01a233bc, stage checked. Pelajaran: JANGAN pernah commit `kit/` ke repo entry — kit bukan deliverable dan menenggelamkan rasio authored di bawah 30%.

## Verifikasi + Submit

- [x] `main.ts` lokal (MAKEFUN_OUTPUT_DIR=out): dossier.json terbentuk, tanpa refusal
- [x] Quota dicek ulang sebelum submit (can_submit true)
- [x] Bundle transkrip sesi ini (scheduled, parent e11e88c9; bundle pertama berisi 3 sesi pra-buka → dibuang, bundle ulang `--no-discover` hanya sesi build d2567001 + sesi induk 48083e9b, keduanya in-window; 1 usage row dilampirkan via muse.db)
- [x] Check: 16 passed, 0 failed (lokal, 2×)
- [x] Submit + verifikasi GET /api/submissions/<id>/status → stage checked
