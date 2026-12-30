# Portofolio - Zenza

![Halaman depan situs dengan nama Jordi Venzen dan kartu lanyard 3D berisi fotonya](app/opengraph-image.jpg)

Web portofolio , Jordi Venzen, UI/UX Designer dan Data Analyst di Pangkalpinang, Indonesia. Di dalamnya ada empat proyek beserta studi kasusnya, lalu biodata, keahlian, dan pengalaman saya.

[LinkedIn](https://linkedin.com/in/jordivenzen) | [GitHub](https://github.com/zenzza)

## Proyek

| Proyek (2026)                                                        | Peran                               | Tentang                                                                                                                        |
| -------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [Portal Satu Pintu HIMASI ISB Atma Luhur](https://www.himasi.web.id/) | Desain UI/UX dan pengembangan web   | Situs himpunan mahasiswa Sistem Informasi, dari berita dan kalender sampai pemilihan ketuanya.                                 |
| Go2FIX                                                               | Desain UI/UX bersama tim SiCreative | Sampah disetor ke bank sampah, dan pakaian lama dijahit ulang menjadi barang baru. Dirancang untuk lomba UI/UX IndoNERIS 2026. |
| Enfyx                                                                | Desain UI/UX bersama tim SiCreative | Sampah dan makanan cukup dipindai dengan kamera untuk didaur ulang atau dibagikan. Dirancang untuk lomba UI/UX IndoCeis 2026.  |
| Grinifyx                                                             | Desain UI/UX bersama tim SiCreative | Daur ulang sampah menghasilkan koin, dan koinnya dipakai untuk mengambil makanan. Dirancang untuk lomba UI/UX Proxocoris 2026. |

## Teknologi

Situs ini dibuat dengan Next.js 16, React 19, TypeScript, dan Tailwind CSS 4. Bagian 3D-nya, seperti lanyard yang dapat ditarik di halaman depan, digambar dengan three.js, sedangkan gerak jatuhnya huruf di bagian Contact dihitung oleh cannon-es.

Jika browser tidak mendukung WebGL, situs akan menampilkan gambar datar sebagai gantinya. Animasinya juga dikurangi untuk pengunjung yang mengaktifkan pengurangan gerak di perangkatnya.

## Isi folder

| Folder          | Isi                                                                       |
| --------------- | ------------------------------------------------------------------------- |
| `app/`        | Halaman dan gaya                                                          |
| `components/` | Bagian halaman, adegan 3D, foto, dan gambar layar proyek                  |
| `data/`       | Teks situs: biodata, keahlian, pengalaman, dan proyek                     |
| `pages/`      | Halaman galat server                                                      |
| `scripts/`    | Pemeriksaan data, dijalankan dengan `node scripts/verify-portfolio.mjs` |

© 2026 Jordi Venzen
