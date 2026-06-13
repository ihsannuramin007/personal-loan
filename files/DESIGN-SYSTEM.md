# Design System — Neo Brutalism

Tema visual aplikasi ini adalah **Neo Brutalism**: bold, raw, penuh karakter. Tidak ada rounded corners lembut, tidak ada shadow halus, tidak ada gradient. Yang ada: border tebal, warna solid kontras tinggi, offset shadow, dan tipografi yang mendominasi.

---

## Filosofi

- **Border is king.** Semua elemen punya border `2px solid black` (atau `3px` untuk emphasis).
- **Offset shadow, bukan drop shadow.** Shadow dibuat dengan `box-shadow: 4px 4px 0px #000` — offset solid, bukan blur.
- **Warna flat, tidak ada gradient.** Semua warna solid hex.
- **Tipografi bold dan besar.** Heading harus mendominasi halaman.
- **Interaksi terasa "klik fisik".** Hover dan active state pakai transform translate yang mensimulasikan tombol ditekan.

---

## Color Palette

```css
:root {
  /* Background */
  --color-bg:          #FFFBF0;   /* Cream putih kekuningan — background utama */
  --color-bg-alt:      #F0EBD8;   /* Cream sedikit lebih gelap — untuk card/section alt */

  /* Primary — Hitam */
  --color-black:       #0D0D0D;   /* Hampir hitam — border, teks utama */
  --color-white:       #FFFFFF;

  /* Accent Utama — Kuning */
  --color-yellow:      #FFD700;   /* Kuning gold — primary accent, highlight */
  --color-yellow-dark: #E6C200;   /* Hover state kuning */

  /* Accent Sekunder — Merah Coral */
  --color-red:         #FF4747;   /* Alert, overdue, danger */
  --color-red-dark:    #D93030;

  /* Accent Tersier — Biru Navy */
  --color-blue:        #1A1AFF;   /* Info, link, active state */
  --color-blue-light:  #E8E8FF;   /* Background badge info */

  /* Semantic */
  --color-success:     #00C853;   /* Paid, lunas, completed */
  --color-success-bg:  #E0F7E9;
  --color-warning:     #FF9800;   /* Pending, overdue ringan */
  --color-warning-bg:  #FFF3E0;
  --color-danger:      #FF4747;
  --color-danger-bg:   #FFE8E8;

  /* Border */
  --border:            2px solid #0D0D0D;
  --border-thick:      3px solid #0D0D0D;

  /* Shadow */
  --shadow-sm:         3px 3px 0px #0D0D0D;
  --shadow-md:         4px 4px 0px #0D0D0D;
  --shadow-lg:         6px 6px 0px #0D0D0D;
  --shadow-yellow:     4px 4px 0px #FFD700;
  --shadow-red:        4px 4px 0px #FF4747;
}
```

---

## Tipografi

### Font Stack

```css
/* Display / Heading — Karakter kuat, geometric */
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap');

/* Body — Readable, slightly condensed */
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

/* Mono — Untuk angka, kode, nominal uang */
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');

:root {
  --font-display: 'Space Grotesk', sans-serif;
  --font-body:    'DM Sans', sans-serif;
  --font-mono:    'Space Mono', monospace;
}
```

### Type Scale

```css
/* Semua heading pakai Space Grotesk, font-weight: 700 */
h1 { font-size: 3rem;    line-height: 1.1; font-family: var(--font-display); font-weight: 700; }
h2 { font-size: 2rem;    line-height: 1.2; font-family: var(--font-display); font-weight: 700; }
h3 { font-size: 1.5rem;  line-height: 1.3; font-family: var(--font-display); font-weight: 700; }
h4 { font-size: 1.25rem; line-height: 1.4; font-family: var(--font-display); font-weight: 500; }

/* Body */
body { font-size: 1rem; line-height: 1.6; font-family: var(--font-body); }

/* Nominal uang — selalu pakai Space Mono */
.amount { font-family: var(--font-mono); font-weight: 700; }

/* Label kecil */
.label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }
```

---

## Komponen Utama

### Button

```tsx
/* Tailwind classes untuk button Neo Brutalism */

/* Primary Button */
<button className="
  bg-yellow-400 text-black font-bold
  border-2 border-black
  px-6 py-3
  shadow-[4px_4px_0px_#0D0D0D]
  hover:shadow-[2px_2px_0px_#0D0D0D] hover:translate-x-[2px] hover:translate-y-[2px]
  active:shadow-none active:translate-x-[4px] active:translate-y-[4px]
  transition-all duration-100
  cursor-pointer
  font-['Space_Grotesk']
">
  Tombol Utama
</button>

/* Secondary / Outline Button */
<button className="
  bg-white text-black font-bold
  border-2 border-black
  px-6 py-3
  shadow-[4px_4px_0px_#0D0D0D]
  hover:shadow-[2px_2px_0px_#0D0D0D] hover:translate-x-[2px] hover:translate-y-[2px]
  active:shadow-none active:translate-x-[4px] active:translate-y-[4px]
  transition-all duration-100
  cursor-pointer
">
  Tombol Sekunder
</button>

/* Danger Button */
<button className="
  bg-red-500 text-white font-bold
  border-2 border-black
  px-6 py-3
  shadow-[4px_4px_0px_#0D0D0D]
  hover:shadow-[2px_2px_0px_#0D0D0D] hover:translate-x-[2px] hover:translate-y-[2px]
  active:shadow-none active:translate-x-[4px] active:translate-y-[4px]
  transition-all duration-100
">
  Hapus
</button>
```

**Aturan button:**
- Tidak ada `border-radius` (atau `rounded-none` jika Tailwind default rounded)
- Selalu ada `border-2 border-black`
- Selalu ada `shadow-[4px_4px_0px_#0D0D0D]`
- Hover: shadow mengecil + translate (efek ditekan)
- Active: shadow hilang + translate penuh

---

### Card

```tsx
/* Card standar */
<div className="
  bg-white
  border-2 border-black
  shadow-[4px_4px_0px_#0D0D0D]
  p-6
">
  {/* content */}
</div>

/* Card dengan accent header kuning */
<div className="border-2 border-black shadow-[4px_4px_0px_#0D0D0D]">
  <div className="bg-yellow-400 border-b-2 border-black px-6 py-3">
    <h3 className="font-bold font-['Space_Grotesk']">Judul Card</h3>
  </div>
  <div className="bg-white p-6">
    {/* content */}
  </div>
</div>

/* Card metric (dashboard) */
<div className="
  bg-[#FFFBF0]
  border-2 border-black
  shadow-[4px_4px_0px_#0D0D0D]
  p-6
">
  <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-2">
    Total Outstanding
  </p>
  <p className="text-4xl font-bold font-mono">Rp 12.500.000</p>
</div>
```

---

### Badge / Status

```tsx
/* Selalu uppercase, bold, border */

/* Active / Ongoing */
<span className="
  bg-blue-100 text-blue-700
  border-2 border-black
  px-3 py-1
  text-xs font-bold uppercase tracking-wide
  font-['Space_Grotesk']
">AKTIF</span>

/* Completed / Lunas */
<span className="
  bg-green-100 text-green-700
  border-2 border-black
  px-3 py-1
  text-xs font-bold uppercase tracking-wide
">LUNAS</span>

/* Overdue */
<span className="
  bg-red-100 text-red-600
  border-2 border-black
  px-3 py-1
  text-xs font-bold uppercase tracking-wide
">TELAT</span>

/* Pending (menunggu verifikasi) */
<span className="
  bg-yellow-100 text-yellow-800
  border-2 border-black
  px-3 py-1
  text-xs font-bold uppercase tracking-wide
">PENDING</span>
```

---

### Input / Form

```tsx
/* Text input */
<input className="
  w-full
  bg-white text-black
  border-2 border-black
  px-4 py-3
  font-['DM_Sans']
  focus:outline-none focus:shadow-[4px_4px_0px_#1A1AFF] focus:border-[#1A1AFF]
  placeholder:text-gray-400
  rounded-none
" />

/* Label */
<label className="
  block text-sm font-bold uppercase tracking-wide
  font-['Space_Grotesk']
  mb-2
">
  Nama Peminjam
</label>

/* Select */
<select className="
  w-full
  bg-white text-black
  border-2 border-black
  px-4 py-3
  rounded-none
  focus:outline-none focus:shadow-[4px_4px_0px_#1A1AFF]
  appearance-none
  cursor-pointer
" />

/* Upload area (bukti transfer) */
<div className="
  border-2 border-dashed border-black
  bg-[#F0EBD8]
  p-8
  text-center
  cursor-pointer
  hover:bg-yellow-50
  transition-colors
">
  <p className="font-bold">Drag & drop atau klik untuk upload</p>
  <p className="text-sm text-gray-500 mt-1">JPG, PNG, PDF — maks 5MB</p>
</div>
```

---

### Table

```tsx
/* Tabel Neo Brutalism — border tebal, header kuning */
<table className="w-full border-2 border-black border-collapse">
  <thead>
    <tr className="bg-yellow-400">
      <th className="border-2 border-black px-4 py-3 text-left font-bold uppercase text-sm tracking-wide">
        Nama
      </th>
      {/* ... */}
    </tr>
  </thead>
  <tbody>
    <tr className="bg-white hover:bg-[#F0EBD8] transition-colors border-b-2 border-black">
      <td className="border-r-2 border-black px-4 py-3">
        {/* content */}
      </td>
    </tr>
  </tbody>
</table>
```

---

### Navigation / Sidebar

```tsx
/* Sidebar — background cream, border kanan tebal */
<nav className="
  w-64 min-h-screen
  bg-[#FFFBF0]
  border-r-2 border-black
  p-6
">
  {/* Logo area */}
  <div className="border-b-2 border-black pb-6 mb-6">
    <h1 className="text-2xl font-bold font-['Space_Grotesk']">
      LoanTracker
    </h1>
  </div>

  {/* Nav item aktif */}
  <a className="
    flex items-center gap-3
    bg-yellow-400
    border-2 border-black
    shadow-[2px_2px_0px_#0D0D0D]
    px-4 py-3
    font-bold
    mb-2
  ">
    Dashboard
  </a>

  {/* Nav item biasa */}
  <a className="
    flex items-center gap-3
    hover:bg-[#F0EBD8]
    px-4 py-3
    font-medium
    mb-2
    transition-colors
  ">
    Peminjam
  </a>
</nav>
```

---

### Modal / Dialog

```tsx
/* Overlay */
<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
  {/* Modal — Neo Brutalism style */}
  <div className="
    bg-white
    border-2 border-black
    shadow-[8px_8px_0px_#0D0D0D]
    w-full max-w-lg
    mx-4
  ">
    {/* Header */}
    <div className="bg-yellow-400 border-b-2 border-black px-6 py-4 flex items-center justify-between">
      <h2 className="text-xl font-bold font-['Space_Grotesk']">Judul Modal</h2>
      <button className="font-bold text-xl hover:opacity-70">✕</button>
    </div>
    {/* Body */}
    <div className="p-6">{/* content */}</div>
    {/* Footer */}
    <div className="border-t-2 border-black px-6 py-4 flex gap-3 justify-end">
      {/* buttons */}
    </div>
  </div>
</div>
```

---

### Toast / Notifikasi

```tsx
/* Toast success */
<div className="
  fixed bottom-6 right-6
  bg-[#00C853] text-black font-bold
  border-2 border-black
  shadow-[4px_4px_0px_#0D0D0D]
  px-6 py-4
  flex items-center gap-3
  z-50
">
  ✓ Pembayaran berhasil diverifikasi
</div>

/* Toast error */
<div className="
  fixed bottom-6 right-6
  bg-red-500 text-white font-bold
  border-2 border-black
  shadow-[4px_4px_0px_#0D0D0D]
  px-6 py-4
">
  ✕ Gagal menyimpan data
</div>
```

---

## Tailwind Config Tambahan

Tambahkan ke `tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['Space Mono', 'monospace'],
      },
      colors: {
        cream: {
          DEFAULT: '#FFFBF0',
          dark:    '#F0EBD8',
        },
        brand: {
          yellow: '#FFD700',
          black:  '#0D0D0D',
        }
      },
      boxShadow: {
        'brutal-sm': '3px 3px 0px #0D0D0D',
        'brutal':    '4px 4px 0px #0D0D0D',
        'brutal-lg': '6px 6px 0px #0D0D0D',
        'brutal-xl': '8px 8px 0px #0D0D0D',
        'brutal-yellow': '4px 4px 0px #FFD700',
        'brutal-red':    '4px 4px 0px #FF4747',
        'brutal-blue':   '4px 4px 0px #1A1AFF',
      },
      borderWidth: {
        '3': '3px',
      }
    }
  }
}

export default config
```

---

## Aturan Desain yang Tidak Boleh Dilanggar

1. **TIDAK ADA `border-radius`** kecuali untuk circular avatar/icon (dan itu harus `rounded-full`, bukan `rounded-md`).
2. **TIDAK ADA gradient** — semua warna flat solid.
3. **TIDAK ADA box-shadow dengan blur** — semua shadow harus offset solid tanpa blur (`shadow-[4px_4px_0px_...]`).
4. **SEMUA elemen interaktif** (button, card clickable, input) harus punya hover/active state yang terlihat jelas.
5. **Nominal uang** selalu pakai `font-mono` (Space Mono).
6. **Heading dan label** selalu pakai `font-display` (Space Grotesk).
7. **Border minimal `2px`** — jangan pakai `1px border`.
8. **Background default cream** (`#FFFBF0`), bukan putih murni.
