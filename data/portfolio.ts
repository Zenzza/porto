export interface Project {
  slug: string;
  /** Short name painted on the 3D strip. */
  word: string;
  title: string;
  role: string;
  year: string;
  tools: string;
  summary: string;
  /** Paragraphs about what the project is and how it works, on the case study page. */
  about: string[];
  /** What it is made with, on the case study page. The cards show the shorter `tools`. */
  stack: TextList[];
  /** Case study text. */
  lists: TextList[];
  /** Where the finished work can be seen. Not the design files: two of them say on their cover not to spread them. */
  links: { label: string; href: string }[];
}

export interface TextList {
  title: string;
  items: string[];
}

/** A job or a school on the About page. */
export interface Entry {
  title: string;
  place: string;
  /** Written like "2022 sampai 2024". */
  period: string;
  text: string;
}

/** One area of work on the About page. */
export interface Skill {
  title: string;
  /** Drawing of 5 by 5 blocks: # is a block, o the red one. */
  icon: string[];
  text: string;
  does: string[];
  /** In groups. Of two groups the first is drawn in black. */
  tools: TextList[];
}

export const PROFILE = {
  name: "Jordi Venzen",
  role: "UI/UX Designer and Data Analyst",
  location: "Pangkalpinang, Indonesia",
  /** For search engines and link previews. */
  intro:
    "Saya Jordi Venzen, UI/UX Designer dan Data Analyst di Pangkalpinang, Indonesia. Saya mencari pola di balik angka, lalu merancang layar yang memperlihatkannya.",
  /** Lights up word by word on scroll. Text between asterisks is highlighted. */
  statement:
    "Saya Jordi, *UI/UX Designer* dan *Data Analyst*. Saya mulai dari *angka* untuk melihat di mana orang terhenti, lalu merancang *layar* yang membuat mereka bisa lanjut lagi.",
  email: "jordivenzen07@gmail.com",
  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/in/jordivenzen" },
    { label: "GitHub", href: "https://github.com/zenzza" },
  ],
} as const;

export const ABOUT: {
  /** Paragraphs of the biodata, the first also for search engines. Text between asterisks is bold. */
  story: string[];
  /** Goes with the three states of the dots in components/Sorter.tsx. */
  steps: { title: string; text: string }[];
  /** Newest first. An empty list hides its part of the page, here and in the lists below. */
  experience: Entry[];
  education: Entry[];
  /** Four, because the page sets them in rows of four or two. */
  skills: Skill[];
  more: TextList[];
} = {
  story: [
    "Saya *Data-Driven UI/UX Designer* yang fokus menghubungkan *analisis data dengan desain antarmuka*. Dasarnya saya dapat sejak *bangku SMK* di jurusan Multimedia SMKN 1 Pangkalpinang, lalu saya lanjutkan di *bangku kuliah* sebagai mahasiswa Sistem Informasi ISB Atma Luhur dan secara *otodidak*, termasuk lewat kursus analisis data di RevoU dan Dicoding. Proyek saya beragam, mulai dari portal himpunan mahasiswa yang sudah online sampai *aplikasi daur ulang* yang dirancang supaya sampah dan makanan berlebih dapat disalurkan lewat ponsel.",
    "Sebagai peraih *Best User Experience Innovation* di Proxocoris dan *juara 1 Rakernas IndoCEISS 2026*, saya memusatkan keahlian pada *desain UI/UX* dan *analisis data*, dari membaca pola data sampai merancang layar yang mudah dipahami. Selain memimpin *HIMASI ISB Atma Luhur* sebagai ketua, saya juga mendalami *web development* dan *database*. Saya ingin terus membuat produk digital yang mudah dipakai dan berbasis data.",
  ],
  steps: [
    {
      title: "Angka berserakan",
      text: "Saya mengumpulkan data dari mana pun asalnya, lalu merapikannya menjadi satu tabel.",
    },
    {
      title: "Satu pola",
      text: "Saya mencari hal yang menonjol, lalu memeriksa apakah polanya memang konsisten.",
    },
    {
      title: "Satu layar",
      text: "Saya merancang layar dari temuan itu, lalu mengujinya bersama calon penggunanya.",
    },
  ],
  experience: [
    {
      title: "Ketua",
      place: "Himpunan Mahasiswa Sistem Informasi (HIMASI), ISB Atma Luhur",
      period: "Januari 2026 sampai sekarang",
      text: "Memimpin organisasi mahasiswa program studi Sistem Informasi. Portal HIMASI yang dipakai pengurus dan mahasiswanya juga saya kerjakan, dari tampilan sampai kodenya.",
    },
    {
      title: "Staf Divisi Medkominfo",
      place: "Himpunan Mahasiswa Sistem Informasi (HIMASI), ISB Atma Luhur",
      period: "Januari 2025 sampai Januari 2026",
      text: "Mengelola media sosial himpunan, termasuk desain grafis dan tulisannya. Kegiatannya saya dokumentasikan dalam foto, video, dan laporan tertulis.",
    },
    {
      title: "Staf Teknologi Informasi (magang)",
      place: "Pengadilan Negeri Pangkalpinang",
      period: "Juni sampai Oktober 2023",
      text: "Membantu pegawai saat perangkat keras atau perangkat lunaknya bermasalah, merawat jaringan komputer kantor, dan menulis dokumentasi teknisnya.",
    },
  ],
  education: [
    {
      title: "S1 Sistem Informasi",
      place: "Institut Sains dan Bisnis Atma Luhur",
      period: "2024 sampai sekarang",
      text: "Perkiraan lulus tahun 2028.",
    },
    {
      title: "Jurusan Multimedia",
      place: "SMKN 1 Pangkalpinang",
      period: "2021 sampai 2024",
      text: "Pada Desember 2023 saya mendapat dua medali emas bidang informatika, dari FSN dan KSNP.",
    },
  ],
  skills: [
    {
      title: "UI/UX design",
      icon: ["#####", ".....", "#.###", "#.###", "#.oo."],
      text: "Saya mencari tahu apa yang perlu dilakukan pengguna, lalu merancang layar yang mudah dibaca dan konsisten.",
      does: [
        "Arsitektur informasi dan alur tugas",
        "Wireframe",
        "Design system dengan kontras yang mudah dibaca",
        "Prototipe yang diuji bersama calon penggunanya",
      ],
      tools: [
        { title: "Dipakai di proyek", items: ["Figma"] },
        { title: "Pernah dipelajari", items: ["Adobe", "Blender", "Framer", "Adobe XD", "Sketch"] },
      ],
    },
    {
      title: "Web development",
      icon: ["#....", ".#...", "..#..", ".#...", "#..oo"],
      text: "Layar yang saya desain juga saya bangun sendiri, jadi hasilnya di browser sesuai dengan rancangannya.",
      does: [
        "Tata letak untuk ponsel dan desktop",
        "Komponen yang dipakai ulang di banyak halaman",
        "Halaman dan formulir yang terhubung ke data terbaru",
      ],
      tools: [
        {
          title: "Tech stack",
          items: [
            "Next.js",
            "React",
            "TypeScript",
            "Tailwind CSS",
            "HTML",
            "Python",
            "PHP",
            "Bootstrap",
            "Node.js",
          ],
        },
        {
          title: "Infrastructure",
          items: ["Vercel", "Firebase", "Vite", "Docker", "Git", "GitHub"],
        },
      ],
    },
    {
      title: "API and database",
      icon: ["###.#", ".....", "###.o", ".....", "###.#"],
      text: "Saya menata data supaya tetap rapi dan menyediakannya untuk layar yang membutuhkannya.",
      does: [
        "Tabel database dan hubungan antartabelnya",
        "Endpoint API untuk halaman web",
        "Query yang hanya mengambil data yang diperlukan",
        "Pemeriksaan data sebelum disimpan",
      ],
      tools: [
        { title: "Dipakai di proyek", items: ["Supabase", "PostgreSQL"] },
        { title: "Pernah dipelajari", items: ["MySQL", "Postman", "DBeaver"] },
      ],
    },
    {
      title: "Data analysis",
      icon: ["...o.", "...o#", ".#.o#", ".##o#", "###o#"],
      text: "Saya merapikan angka yang berserakan menjadi satu tabel, lalu mencari temuan yang tetap berlaku saat diperiksa ulang.",
      does: [
        "Mengumpulkan dan membersihkan data dari beberapa sumber",
        "Mencari pola dan memeriksa konsistensinya",
        "Dashboard yang menunjukkan apa yang perlu ditangani lebih dulu",
        "Laporan untuk orang yang mengambil keputusan",
      ],
      tools: [
        {
          title: "Pernah dipelajari",
          items: ["Python", "Microsoft Power BI", "Tableau", "Google Colab", "SPSS", "SQL"],
        },
      ],
    },
  ],
  more: [
    {
      title: "Awards",
      items: [
        "Juara 1, Rakernas IndoCEISS Competition, Juli 2026",
        "Juara 2, Innovation Week, Himpunan Mahasiswa Sistem Informasi Universitas Atma Jaya Yogyakarta, Juli 2026",
        "Best User Experience Innovation, Proxocoris International Competition, Juni 2026",
        "Juara 1, DIGICOM, Himpunan Mahasiswa Bisnis Digital Universitas Bangka Belitung, September 2025",
        "Medali emas informatika, Festival Sains Nasional (FSN), Desember 2023",
        "Medali emas informatika, Kejuaraan Sains Nasional PUSKANAS (KSNP), Desember 2023",
      ],
    },
    {
      title: "Certificates",
      items: [
        "AI Praktis untuk Produktivitas, Dicoding, 2025",
        "Komputer Aplikasi Perkantoran Jenjang III KKNI, LSK Teknologi Informasi dan Komunikasi, 2025",
        "Intro to Data Analytics, RevoU, 2024",
        "Belajar Dasar Visualisasi Data, Dicoding, 2024",
        "Memulai Pemrograman dengan Python, Dicoding, 2024",
        "Belajar Dasar AI, Dicoding, 2024",
        "EF SET English Certificate, 73/100 (C2 Proficient), 2024",
      ],
    },
    {
      title: "Languages",
      items: [
        "Bahasa Indonesia, penutur asli atau dwibahasa",
        "Bahasa Inggris, kecakapan kerja profesional",
      ],
    },
  ],
};

/** Below the heading "Projects" on Home and on the Work page. */
export const WORK_INTRO =
  "Satu portal himpunan mahasiswa yang sudah online, dan tiga desain aplikasi yang saya kerjakan bersama tim SiCreative.";

/**
 * Order matters: the tower colours in components/towerScene.js (`COLORS`) and the strip colours in
 * components/strip.js are in the same order. components/screens.ts holds the pictures for each slug.
 */
export const PROJECTS: readonly Project[] = [
  {
    slug: "himasi",
    word: "HIMASI",
    title: "Portal Satu Pintu HIMASI ISB Atma Luhur",
    role: "Desain UI/UX dan pengembangan web",
    year: "2026",
    tools: "Next.js, TypeScript, Supabase",
    summary:
      "Situs himpunan mahasiswa Sistem Informasi, dari berita dan kalender sampai pemilihan ketuanya.",
    about: [
      "Portal ini dipakai dari dua sisi. Mahasiswa membukanya untuk membaca berita, melihat kalender kegiatan, dan mengirim aspirasi, sedangkan pengurus masuk ke dashboard di belakangnya untuk mengurus surat, kehadiran, kas, dan sertifikat. Saya mengerjakan tampilan sekaligus kodenya.",
      "Surat masuk tidak perlu diketik ulang, karena berkas PDF, Word, hasil pindai, atau foto dapat dibaca langsung di browser lalu dipindahkan ke formulir. Teks pada foto dikenali dengan Tesseract.js yang disajikan dari situs itu sendiri, sehingga isi suratnya tidak dikirim ke luar.",
      "Di dashboard, setiap pengurus hanya dapat membuka bagian yang menjadi tugasnya. Akses ke datanya juga dibatasi di database dengan Row Level Security. Contohnya, berita yang belum diterbitkan tidak dapat dibaca oleh publik.",
    ],
    stack: [
      { title: "Front end", items: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4"] },
      { title: "Data and access", items: ["Supabase", "PostgreSQL", "Row Level Security"] },
      {
        title: "Documents and QR",
        items: ["PDF.js", "Tesseract.js", "docx-preview", "html5-qrcode"],
      },
      { title: "Hosting", items: ["Vercel"] },
    ],
    lists: [
      {
        title: "Untuk mahasiswa",
        items: [
          "Ketua dipilih dalam empat langkah: verifikasi NIM dan tanggal lahir, pilih kandidat, konfirmasi, lalu tanda terima yang dapat disimpan sebagai gambar.",
          "Satu mahasiswa hanya dapat memilih sekali, dan hasilnya dikunci sampai pemilihan ditutup.",
        ],
      },
      {
        title: "Untuk pengurus",
        items: [
          "Berita, dokumen, dan surat dikelola dari satu dashboard, dengan nomor surat yang dibuat otomatis.",
          "Kehadiran rapat dicatat dengan memindai kode QR.",
        ],
      },
    ],
    links: [{ label: "Visit website", href: "https://www.himasi.web.id/" }],
  },
  {
    slug: "go2fix",
    word: "Go2FIX",
    title: "Go2FIX",
    role: "Desain UI/UX bersama tim SiCreative",
    year: "2026",
    tools: "Figma",
    summary:
      "Sampah disetor ke bank sampah, dan pakaian lama dijahit ulang menjadi barang baru. Dirancang untuk lomba UI/UX IndoNERIS 2026.",
    about: [
      "Go2FIX menangani dua jenis barang yang sering dibuang begitu saja, yaitu sampah yang masih bernilai dan pakaian yang tidak lagi dipakai. Lewat Ecowaste, sampah disetor ke bank sampah, sedangkan lewat ReWear pakaian lama dibawa ke penjahit untuk dijadikan barang baru.",
      "Pengguna cukup memindai barangnya dengan kamera. Untuk sampah, aplikasi akan memperkirakan berat dan jumlah koinnya, sedangkan untuk pakaian muncul beberapa ide jahitan yang dapat dipilih. Koin yang terkumpul dapat ditukar dengan voucher, misalnya pulsa atau kuota.",
      "Bersama layarnya, kami juga menyusun design system di Figma. Warna, jarak, dan radius sudut disimpan sebagai variabel, sedangkan tombol dan kolom isian dibuat lengkap dengan keadaan ditekan, memuat, nonaktif, dan gagal. Maskotnya, Fyx, digambar dalam lebih dari 20 pose.",
    ],
    stack: [
      { title: "Design", items: ["Figma"] },
      { title: "Design system", items: ["Components", "Variants", "Variables", "Text styles"] },
      { title: "Typeface", items: ["Poppins"] },
    ],
    lists: [
      {
        title: "Untuk pengguna",
        items: [
          "Untuk satu pakaian, ReWear mengusulkan empat ide, misalnya tas jinjing denim.",
          "Penjahit diurutkan menurut kecocokan bahan dan jaraknya.",
          "Layar utama juga digambar dalam keadaan memuat, kosong, dan gagal.",
        ],
      },
      {
        title: "Untuk penjahit dan bank sampah",
        items: [
          "Pesanan penjahit dikelompokkan menjadi baru, diproses, revisi, dan selesai.",
          "Bank sampah melihat antrean setoran dan kurir yang sedang di jalan.",
          "Harga per kilogram dan status buka atau tutup diubah langsung dari aplikasi.",
        ],
      },
    ],
    links: [],
  },
  {
    slug: "enfyx",
    word: "Enfyx",
    title: "Enfyx",
    role: "Desain UI/UX bersama tim SiCreative",
    year: "2026",
    tools: "Figma",
    summary:
      "Sampah dan makanan cukup dipindai dengan kamera untuk didaur ulang atau dibagikan. Dirancang untuk lomba UI/UX IndoCeis 2026.",
    about: [
      "Alur utama di Enfyx dimulai dari kamera. Di EnWaste, pengguna memindai sampahnya sampai aplikasi mengenali jenisnya, lalu sampah itu dihubungkan dengan mitra daur ulang. Donatur memakai cara yang sama untuk membagikan makanan di EnFood.",
      "Semua yang sudah didaur ulang dirangkum di dashboard dampak. Pada contoh layarnya, sampah seberat 97 kg ditampilkan bersama 11 pohon yang diselamatkan dan emisi CO₂ yang berkurang 24 kg, lengkap dengan target yang dipasang sendiri oleh pengguna. Grafik di bawahnya memisahkan plastik, kertas, dan kaca.",
      "Pengguna yang mendaur ulang secara berturut-turut mendapat bonus, dan rentetannya terlihat di dashboard yang sama. Untuk yang baru pertama kali membuka aplikasi, maskot berang-berang akan memandu langkahnya di beranda.",
    ],
    stack: [
      { title: "Design", items: ["Figma"] },
      { title: "Typeface", items: ["Poppins"] },
    ],
    lists: [
      {
        title: "Memindai dan berbagi",
        items: [
          "Donatur memindai makanannya, dan deskripsinya dapat ditulis oleh FyxAI.",
          "Di EnFood, FyxPoint ditukar dengan makanan yang tersedia.",
        ],
      },
      {
        title: "Untuk mitra daur ulang",
        items: [
          "Dashboard dampak berisi grafik dan target.",
          "Peta rute hari ini menunjukkan sampah yang harus dijemput, dan tugasnya dapat dibagikan ke tim.",
          "Harga daur ulang diatur untuk setiap kategori sampah.",
        ],
      },
    ],
    links: [],
  },
  {
    slug: "grinifyx",
    word: "Grinifyx",
    title: "Grinifyx",
    role: "Desain UI/UX bersama tim SiCreative",
    year: "2026",
    tools: "Figma",
    summary:
      "Daur ulang sampah menghasilkan koin, dan koinnya dipakai untuk mengambil makanan. Dirancang untuk lomba UI/UX Proxocoris 2026.",
    about: [
      "Grinifyx menggabungkan dua layanan dalam satu aplikasi. Di GrinWaste, pengguna mendaur ulang sampah dan mendapat FyxCoin, lalu koin itu dapat dipakai di GrinFood untuk mengambil makanan yang dibagikan oleh donatur. Nasi kotak, misalnya, seharga 25 koin.",
      "Selain pengguna dan donatur, aplikasi ini juga dipakai oleh mitra daur ulang yang menjemput sampahnya. Karena kebutuhan ketiganya berbeda, setiap peran mendapat beranda dan riwayatnya sendiri.",
      "Supaya pengguna mau kembali, ada koin untuk check-in harian dan tingkat yang dapat dicapai, dari Joyfyx sampai KingFyx. Di beranda, pengguna disambut oleh seekor kucing oranye dengan kalimat “Small Action, Big Impact!”.",
    ],
    stack: [
      { title: "Design", items: ["Figma"] },
      { title: "Typeface", items: ["Poppins"] },
    ],
    lists: [
      {
        title: "Untuk pengguna",
        items: [
          "Beranda menampilkan berat sampah yang sudah didaur ulang, dan grafik mingguan merangkum riwayat aktivitasnya.",
          "FyxCoin juga dapat ditukar dengan voucher.",
        ],
      },
      {
        title: "Untuk donatur dan mitra",
        items: [
          "Donatur diverifikasi, mengunggah makanan lewat kamera, dan dapat mencairkan koinnya ke dompet digital.",
          "Mitra daur ulang mengurus permintaan penjemputan dan membalas chat pengguna.",
        ],
      },
    ],
    links: [],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): { prev: Project; next: Project } | null {
  const idx = PROJECTS.findIndex((project) => project.slug === slug);
  if (idx === -1) {
    return null;
  }
  const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  return { prev, next };
}
