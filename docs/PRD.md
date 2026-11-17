# PRD: A Little Birthday Journey

**Versi:** 1.1 (revisi dari 1.0) **Status:** Siap dikerjakan AI agent (Antigravity) **Platform:** Responsive web app, mobile-first **Stack:** React + Vite, Motion (`motion/react`), Supabase (PostgreSQL)

Dokumen ini menggantikan PRD v1.0. Perubahan utama: 8 layar sesuai mockup, schema dan RLS yang sudah diperbaiki, konten dipisah ke `content.js`, aturan privasi, daftar aset, dan prompt per milestone.

## 1. Overview

### 1.1 Deskripsi

Website hadiah ulang tahun interaktif berbentuk perjalanan bertahap. Karakter kucing memandu pengunjung lewat pertanyaan ringan, mini game, hadiah berupa scrapbook, pertanyaan personal, guestbook, dan ucapan penutup. Pengunjung tidak melihat seluruh konten sekaligus; setiap tahap harus diselesaikan lewat interaksi.

### 1.2 Tujuan

1. Memberi pengalaman ulang tahun digital yang personal dan menyenangkan.
2. Menyampaikan perhatian lewat scrapbook berisi memori nyata.
3. Memberi ruang bagi penerima untuk membalas lewat guestbook yang privat.
4. Nyaman dipakai di HP, termasuk lewat in-app browser (WhatsApp, Instagram).

### 1.3 Pengguna

- **Penerima:** satu orang, membuka lewat link pribadi.
- **Pemilik:** pembuat hadiah; membaca data lewat Supabase Dashboard.

### 1.4 Prinsip Produk

**Simple to explore, personal to remember.** Setiap keputusan desain harus mendukung dua hal ini.

## 2. Keputusan yang Dikunci

Hal-hal yang sebelumnya terbuka diberi nilai default. Ubah di sini sebelum development bila perlu.

| Topik | Keputusan default | Catatan |
| --- | --- | --- |
| Jumlah layar | 8 | Stage Curiosity bisa dimatikan lewat `config.features.curiosity = false` |
| Bahasa UI | Inggris, dengan konten di `content.js` | Ganti isi `content.js` untuk bahasa lain |
| Replay | Tidak merekam ulang jawaban | Session baru dibuat dengan `is_replay = true`, hanya guestbook yang tetap diperbolehkan |
| Musik | Ada, opsional, mulai setelah tap pertama | Tombol mute selalu terlihat |
| Admin page | Tidak dibangun | Baca data lewat Supabase Dashboard |
| Foto scrapbook | Ditaruh di `/public/photos` format WebP | Tidak memakai Supabase Storage |
| Routing | Tanpa react-router | State machine tunggal |

## 3. User Journey (8 Layar)

### Layar 1: Welcome

**Tujuan:** menyambut dan memperkenalkan kucing.

- Elemen: ilustrasi kucing tidur, bubble "Zzz…", headline "Hey, you!" (atau "Hey, {name}!"), deskripsi singkat.
- Setelah 2–3 detik tanpa interaksi, bubble "tap me?" berdenyut di dekat kucing.
- Tap kucing: animasi bangun, lalu tombol "Let's Start" muncul.
- **Fallback:** bila 6 detik tanpa tap, tombol tetap muncul.
- Tap "Let's Start" juga memulai musik (bila diaktifkan) dan membuat session di Supabase.

### Layar 2: A Little Question

**Headline:** "Before we continue… How's your day going?"

- 4 pilihan: Pretty good! / A little tiring. / Just another ordinary day. / Better than yesterday.
- Kucing merespons sesuai jawaban (teks per jawaban ada di `content.js`).
- Tombol Continue muncul setelah memilih.
- Satu baris transparansi: "Only I can read your answers."
- Jawaban disimpan sebagai `question_type = 'daily_mood'`. Kegagalan simpan **tidak memblokir** journey.

### Layar 3: Find the Hidden Cat

**Tujuan:** mini game hidden object.

- Satu ilustrasi ruangan dalam container dengan aspect ratio tetap. **Hanya ada satu kucing tersembunyi** di scene.
- Hotspot dalam persen terhadap container, hit area minimal 44×44px.
- Klik salah: kucing menampilkan salah satu dari 3–5 pesan acak ("Nope! I'm not here hehe.", "Try somewhere else!", "Brrr, cold! ❄", dst.). Game tidak pernah macet.
- Hint bertingkat: 3 kali salah memunculkan hint teks yang tidak spoiler; 6 kali salah membuat area sekitar kucing berkilau.
- Klik benar: kucing muncul dengan animasi, pesan "You found me! Thank you for playing with me!", tombol Continue.
- Counter "0/1" diganti indikator hint (ikon lampu).
- Disimpan: `game_attempts`, `hint_used`.

### Layar 4: A Gift for You

- Kotak hadiah tertutup dengan efek berkilau.
- Tap kotak **atau** tombol "Open the Gift" (fallback aksesibilitas).
- Animasi tutup terbuka, lalu transisi ke Layar 5.

### Layar 5: Scrapbook

**Tujuan:** inti emosional produk.

- Struktur: 1 cover, 3–5 halaman, 1 halaman penutup berisi pesan personal panjang bertanda tangan "— from {sender}".
- **Mobile:** satu halaman per layar, navigasi swipe plus tombol Next/Prev, indikator halaman.
- **Desktop (≥ 900px):** tampil spread dua halaman seperti buku.
- Polaroid: tap untuk zoom (lightbox) dengan caption.
- Sticky note: tap untuk flip/buka, isi pesan pendek.
- Seluruh isi dibaca dari `content.js`.
- Tombol Next ke Layar 6 aktif setelah halaman terakhir dilihat.

### Layar 6: A Little Curiosity (opsional)

**Headline:** "How would you describe the little connection we have?"

- Opsi default ditulis di `content.js`. **Wajib disesuaikan dengan status hubungan** (lihat bagian 11).
- Tombol Skip selalu tersedia.
- Respons netral dan positif: "Thank you for being honest! No pressure, just a little curiosity."
- Disimpan sebagai `question_type = 'connection'`.
- Bila fitur dimatikan, layar ini dilewati.

### Layar 7: Guestbook

**Headline:** "Would you like to leave me a little note?"

- Field: Nickname (opsional, maks 40 karakter), Message (wajib, 1–1000 karakter), penghitung karakter.
- Honeypot field tersembunyi untuk anti-bot.
- Tombol "Send Message" dengan state loading.
- **Sukses:** layar berubah menjadi success state ("Your little note has been saved! Thank you for leaving something here."). **Tidak ada daftar pesan.**
- **Gagal:** tampilkan error ramah, teks yang sudah diketik **tidak hilang**, tombol coba lagi.
- Tombol "Skip" boleh ada agar tidak memaksa.
- Satu baris: "Only I can read this."

### Layar 8: Happy Birthday

Urutan animasi:

1. Background berubah hangat.
2. Kucing berjalan masuk membawa kue.
3. Lilin menyala.
4. Prompt "Make a wish… then tap to blow the candle" (tap atau tahan).
5. Lilin padam, confetti meledak.
6. Ucapan ulang tahun tampil (menyebut nama).
7. Tombol "Replay the Journey" muncul.

Replay kembali ke Layar 1, membuat session baru `is_replay = true`, dan tidak menyimpan ulang jawaban Layar 2 dan 6.

## 4. Functional Requirements

| ID | Requirement | Prioritas |
| --- | --- | --- |
| FR-01 | 8 layar berurutan dengan state machine tunggal | Must |
| FR-02 | Navigasi lewat tombol Continue/Next | Must |
| FR-03 | Animasi kucing tidur, bangun, idle, senang, bawa kue | Must |
| FR-04 | Pertanyaan interaktif Layar 2 dengan respons per jawaban | Must |
| FR-05 | Mini game dengan hint bertingkat dan pesan salah bervariasi | Must |
| FR-06 | Animasi kotak hadiah | Must |
| FR-07 | Scrapbook swipeable dengan polaroid zoom dan sticky note | Must |
| FR-08 | Pertanyaan perasaan dengan Skip | Should |
| FR-09 | Guestbook dengan validasi | Must |
| FR-10 | Simpan jawaban dan session ke Supabase | Must |
| FR-11 | Simpan pesan guestbook, tidak kehilangan teks saat gagal | Must |
| FR-12 | Finale dengan momen make a wish dan confetti | Must |
| FR-13 | Replay tanpa menggandakan data | Should |
| FR-14 | Musik latar dengan tombol mute | Could |
| FR-15 | Simpan progress di `localStorage` (hanya nomor tahap dan session id) | Should |
| FR-16 | Notifikasi ke pemilik saat guestbook terkirim dan journey selesai | Should |
| FR-17 | Tombol back halus di layar 2, 4–7 | Could |
| FR-18 | Indikator progres titik di bagian atas | Should |

## 5. UI/UX Requirements

### 5.1 Arah Visual

Minimalist cute, hand-drawn, hangat dan bersahabat, personal tapi tidak berlebihan romantis. Tampilan aplikasi **tanpa window chrome** browser seperti di mockup.

### 5.2 Warna

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--cream` | `#F7F3EB` | Background utama |
| `--beige` | `#E8D9CE` | Kartu, panel |
| `--rose` | `#D9A9A0` | Dekorasi, border, hover |
| `--rose-strong` | `#A9645A` | **Background tombol utama** (kontras teks putih ≈ 4.5:1) |
| `--sage` | `#777C69` | Aksen sekunder, ikon |
| `--brown` | `#594638` | Teks utama |

Semua teks informatif minimal kontras 4.5:1 terhadap background. Placeholder dan teks kecil memakai `--brown` dengan opacity tidak kurang dari 0.7.

### 5.3 Tipografi

- Heading: **Playfair Display**
- Body: **Nunito Sans**
- Handwriting (sticky note, caption, polaroid): **Caveat**
- Ukuran body minimal 16px. Input minimal 16px agar iOS tidak zoom otomatis.

### 5.4 Layout dan Responsif

- Mobile-first. Konten utama max-width ≈ 430px di tengah layar pada tablet dan desktop, kecuali spread scrapbook (≥ 900px).
- Gunakan `dvh` bukan `vh`. Hormati safe-area inset.
- Diuji pada viewport 390×844 dan 1280×800, serta in-app browser WhatsApp dan Instagram.

### 5.5 Animasi

- Motion (`motion/react`) dengan `AnimatePresence mode="wait"` untuk transisi antar layar.
- Durasi transisi 300–500 ms. Animasi kucing tidak memblokir tombol navigasi.
- Hormati `prefers-reduced-motion`: ganti animasi besar dengan fade sederhana.

### 5.6 Aksesibilitas

- Semua tombol dan hotspot dapat disentuh dan difokus keyboard, target minimal 44×44px.
- Alt text untuk foto dan ilustrasi penting.
- Aksi tap penting memiliki tombol alternatif (mis. Open the Gift).
- Pesan status (salah, sukses, error) dibaca screen reader lewat `aria-live`.

## 6. Konten

Semua teks, foto, dan nama berada di satu file `src/content.js`. Komponen tidak boleh menulis teks hardcode.

```js
export const config = {
  recipientName: "NAMA",
  senderName: "NAMA KAMU",
  features: { curiosity: true, music: true },
  musicSrc: "/audio/bgm.mp3",
};

export const copy = {
  welcome: {
    title: "Hey, {name}!",
    body: "Someone made a little something for you.",
    hint: "I hope you have a few minutes to explore it.",
  },
  mood: {
    question: "Before we continue… How's your day going?",
    options: [
      { id: "good", label: "Pretty good!", reply: "Yay! Let's keep that going." },
      { id: "tired", label: "A little tiring.", reply: "Then consider this your little break ☕" },
      { id: "ordinary", label: "Just another ordinary day.", reply: "Let's make it a little less ordinary." },
      { id: "better", label: "Better than yesterday.", reply: "Progress! I'm proud of you." },
    ],
  },
  game: {
    wrong: ["Nope! I'm not here hehe.", "Try somewhere else!", "Brrr, cold!", "Hmm, not even close."],
    hintText: "Cats love cozy places…",
    found: "You found me! Thank you for playing with me!",
  },
  scrapbook: {
    cover: { title: "For {name}", subtitle: "A few little memories" },
    pages: [
      { type: "photo", src: "/photos/01.webp", alt: "", caption: "..." },
      { type: "note", text: "..." },
    ],
    closing: { message: "PESAN PERSONAL PANJANG", signature: "— from {sender}" },
  },
  curiosity: {
    question: "How would you describe the little connection we have?",
    options: ["A comfortable little friendship.", "Something that makes me smile.", "Something interesting.", "Still figuring it out.", "I don't know yet."],
    reply: "Thank you for being honest! No pressure, just a little curiosity.",
  },
  guestbook: {
    title: "Would you like to leave me a little note?",
    success: "Your little note has been saved! Thank you for leaving something here.",
    privacy: "Only I can read this.",
  },
  finale: { wish: "Make a wish… then tap to blow the candle.", greeting: "Happy Birthday, {name}!" },
};
```

## 7. Arsitektur Teknis

### 7.1 Struktur Proyek

```
src/
  main.jsx, App.jsx
  content.js
  state/journeyReducer.js     # state machine tahap
  lib/supabase.js, lib/session.js, lib/storage.js
  components/
    JourneyShell, ProgressDots, CatCharacter
    screens/ Welcome, Mood, HiddenCat, Gift, Scrapbook, Curiosity, Guestbook, Finale
  styles/tokens.css
public/ photos/, cats/, audio/, og-image.png
AGENTS.md
```

### 7.2 State Machine

`useReducer` dengan state `{ stage, sessionId, isReplay, answers, gameAttempts, hintUsed }`. Aksi: `NEXT`, `BACK`, `ANSWER`, `GAME_MISS`, `GAME_FOUND`, `RESET`. `localStorage` hanya menyimpan `stage` dan `sessionId`, tidak menyimpan jawaban atau pesan.

### 7.3 Aturan Penyimpanan

- Client membuat UUID sendiri (`crypto.randomUUID()`) untuk setiap record.
- Insert **tanpa** `.select()` karena policy anon tidak memiliki izin SELECT.
- Layar 2 dan 6: gagal simpan, retry diam-diam sekali, lalu lanjut.
- Layar 7: gagal simpan, tampilkan error, pertahankan teks.
- Bila Supabase tidak terjangkau saat start, journey tetap berjalan (mode offline), hanya guestbook yang menampilkan error.

## 8. Database (Supabase)

```sql
create table public.journey_sessions (
  id uuid primary key,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  current_stage smallint not null default 1 check (current_stage between 1 and 8),
  game_attempts int not null default 0 check (game_attempts between 0 and 500),
  hint_used boolean not null default false,
  is_replay boolean not null default false
);

create table public.birthday_responses (
  id uuid primary key,
  session_id uuid not null references public.journey_sessions(id) on delete cascade,
  question_type text not null check (question_type in ('daily_mood','connection')),
  answer text not null check (char_length(answer) between 1 and 200),
  created_at timestamptz not null default now()
);

create table public.guestbook_entries (
  id uuid primary key,
  session_id uuid references public.journey_sessions(id) on delete set null,
  nickname text check (nickname is null or char_length(nickname) <= 40),
  message text not null check (char_length(message) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.journey_sessions enable row level security;
alter table public.birthday_responses enable row level security;
alter table public.guestbook_entries enable row level security;

-- anon hanya boleh INSERT; tidak ada policy SELECT/UPDATE/DELETE untuk anon
create policy "anon insert sessions" on public.journey_sessions
  for insert to anon with check (current_stage = 1 and completed_at is null);
create policy "anon insert responses" on public.birthday_responses
  for insert to anon with check (true);
create policy "anon insert guestbook" on public.guestbook_entries
  for insert to anon with check (true);

revoke all on public.journey_sessions, public.birthday_responses, public.guestbook_entries from anon;
grant insert on public.journey_sessions, public.birthday_responses, public.guestbook_entries to anon;

-- update progres lewat fungsi terbatas, bukan policy UPDATE
create or replace function public.update_session_progress(
  p_id uuid, p_stage smallint, p_attempts int, p_hint boolean, p_completed boolean
) returns void language sql security definer set search_path = public as $$
  update public.journey_sessions
  set current_stage = greatest(current_stage, p_stage),
      game_attempts = least(p_attempts, 500),
      hint_used = p_hint,
      completed_at = case when p_completed then now() else completed_at end
  where id = p_id;
$$;
revoke all on function public.update_session_progress from public;
grant execute on function public.update_session_progress to anon;
```

Catatan:

- Pemilik membaca data lewat Supabase Dashboard (memakai peran admin), sehingga tidak ada kebutuhan Supabase Auth atau halaman admin.
- Nama peran dan grant default dapat berbeda antar versi Supabase; verifikasi di SQL editor bahwa anon **tidak bisa** SELECT.
- Gunakan publishable key di frontend. Service role key tidak boleh ada di repo, `.env` frontend, atau bundle.

## 9. Privasi dan Keamanan

- Tambahkan `<meta name="robots" content="noindex,nofollow">` dan `robots.txt` yang melarang crawl.
- Satu baris transparansi di Layar 2, 6, dan 7: hanya pemilik yang membaca.
- Honeypot field pada guestbook, dan abaikan kiriman bila terisi.
- Foto di `/public` dapat diakses siapa pun yang tahu URL; jangan pakai foto sensitif.
- Validasi input di client dan CHECK constraint di database.
- Jangan menyimpan data pribadi (IP, lokasi, user agent) kecuali memang dibutuhkan.

## 10. Notifikasi ke Pemilik

- Database Webhook pada `guestbook_entries` (insert) dan pada `journey_sessions` saat `completed_at` terisi memanggil Supabase Edge Function.
- Edge Function mengirim pesan ke Telegram bot atau email. Token disimpan sebagai secret Edge Function, bukan di frontend.
- Pesan notifikasi berisi ringkasan; isi pesan lengkap tetap dibaca lewat Dashboard bila ingin lebih aman.

## 11. Keputusan Konten yang Harus Diisi Pemilik

- **Layar 6 (Curiosity):** opsi default cocok untuk tahap PDKT. Bila sudah pacaran, ganti pertanyaan, misalnya "What's your favorite thing we've done together?", atau matikan fitur. Pastikan siap membaca jawabannya.
- Nama penerima, nama pengirim, foto, caption, sticky note, dan pesan penutup scrapbook.
- Pilihan musik (perhatikan hak cipta bila dipublikasikan).

## 12. Daftar Aset

AI agent tidak membuat ilustrasi. Mulai dengan placeholder, lalu ganti file dengan nama yang sama.

| Aset | Format | Catatan |
| --- | --- | --- |
| Kucing tidur, bangun, idle, senang | PNG/SVG transparan | Ukuran konsisten, anchor sama |
| Kucing bawa kue, lilin menyala dan padam | PNG/SVG transparan | Untuk finale |
| Ilustrasi ruangan game | WebP/PNG | Aspect ratio tetap (mis. 4:5) |
| Layer kucing tersembunyi | PNG transparan | Posisi dicatat dalam persen di config |
| Kotak hadiah tertutup dan terbuka | PNG/SVG | Tutup terpisah agar bisa dianimasikan |
| Foto scrapbook (3–5) | WebP, sisi panjang ≤ 1600px | Kompres, beri alt text |
| Elemen dekorasi (bunga, tape, bintang) | SVG | Opsional |
| Confetti | Dibuat lewat kode | Tanpa aset |
| Musik latar | MP3 | Opsional, kecil |
| OG image | PNG 1200×630 | Preview link di chat |

## 13. Non-Functional Requirements

| Kebutuhan | Target |
| --- | --- |
| Performa | Transisi antar layar terasa instan; initial load < 3 detik di 4G; gambar di-lazy-load dan dikompres |
| Kompatibilitas | Safari iOS, Chrome Android, in-app browser WhatsApp dan Instagram, browser desktop modern |
| Keandalan | Kegagalan penyimpanan tidak memblokir journey kecuali guestbook |
| Privasi | Tidak ada data yang dipublikasikan |
| Aksesibilitas | Sesuai bagian 5.6 |

## 14. Acceptance Criteria

1. Delapan layar dapat dilalui berurutan (atau tujuh bila Curiosity dimatikan).
2. Semua tombol navigasi berfungsi, termasuk fallback tombol Let's Start dan Open the Gift.
3. Klik di lokasi salah tidak membuat game macet; hint muncul sesuai ambang.
4. Hotspot kucing akurat di viewport 390px dan 1280px.
5. Scrapbook dapat di-swipe di mobile, polaroid dapat di-zoom, sticky note dapat dibuka.
6. Layar Curiosity dapat dijawab atau di-skip.
7. Guestbook tersimpan di Supabase, tervalidasi, dan teks tidak hilang saat gagal.
8. Pengunjung anonim **tidak dapat** membaca satu pun tabel (diuji dengan query SELECT memakai publishable key).
9. Refresh di tengah journey melanjutkan dari tahap terakhir.
10. Replay tidak menggandakan jawaban.
11. Animasi finale berjalan dan lilin dapat ditiup.
12. `prefers-reduced-motion` dihormati.
13. Tidak ada service role key atau data sensitif di bundle frontend.
14. Pemilik menerima notifikasi saat guestbook terkirim.

## 15. Milestone dan Prompt untuk Antigravity

Kerjakan satu milestone per sesi. Sebelum lanjut, minta agent menjalankan app dan memeriksa viewport 390px dan 1280px.

### Milestone 0: Persiapan

- Buat `AGENTS.md` di root berisi stack, palet, font, aturan mobile-first, dan larangan (tanpa service role key, tanpa hardcode teks di komponen, tanpa react-router).
- Siapkan `content.js` dan folder aset placeholder.

### Milestone 1: Foundation

> Baca `PRD.md` dan `AGENTS.md`. Setup React + Vite, token CSS dari bagian 5.2, font dari 5.3, `JourneyShell`, `ProgressDots`, reducer tahap, dan `AnimatePresence`. Buat 8 layar sebagai placeholder yang bisa dilalui dengan tombol Next. Jangan implementasi konten layar dulu.

### Milestone 2: Interaksi Inti

> Implementasi Layar 1 (kucing tidur, bubble hint, fallback 6 detik), Layar 2 (respons per jawaban dari `content.js`), Layar 3 (hotspot persen, pesan salah acak, hint bertingkat, tidak pernah macet), dan Layar 4 (animasi kotak, tombol fallback).

### Milestone 3: Konten Personal

> Implementasi Scrapbook sesuai 3.5 (swipe mobile, spread desktop, lightbox polaroid, flip sticky note, halaman penutup), Layar Curiosity dengan Skip dan toggle fitur, serta Guestbook lengkap dengan validasi, honeypot, success state, dan error yang mempertahankan teks.

### Milestone 4: Backend

> Jalankan SQL bagian 8 di Supabase. Integrasikan client dengan insert tanpa `.select()`, UUID dari client, retry diam-diam di Layar 2 dan 6. Tambahkan `localStorage` progress. Tulis tes manual yang membuktikan anon tidak bisa SELECT.

### Milestone 5: Finalisasi

> Implementasi finale (urutan animasi, make a wish, confetti), replay dengan session `is_replay`, musik dengan mute, `prefers-reduced-motion`, `noindex`, OG image. Buat Edge Function notifikasi. Uji di in-app browser, lalu deploy ke Vercel atau Netlify.

## 16. Di Luar Scope

- Akun pengunjung, multiplayer, leaderboard, chat real-time, komentar publik.
- CMS scrapbook dan halaman admin.
- Analitik pihak ketiga.

## 17. Visi Produk

A Little Birthday Journey bukan sekadar halaman ucapan, melainkan pengalaman sederhana yang menggabungkan permainan, kenangan, dan pesan personal. Pengunjung menikmati perjalanan dari awal sampai akhir tanpa merasa memakai aplikasi yang rumit.
