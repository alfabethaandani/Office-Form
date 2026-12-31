/**
 * ============================================================================
 * KONFIGURASI UTAMA — OFFICE FORM YAYASAN
 * Yayasan Kasih Yang Utama
 * ============================================================================
 *
 * CARA MENGEDIT TAUTAN (UNTUK NON-PROGRAMMER):
 * 1. Buka file ini dengan Notepad, TextEdit, atau editor teks lainnya.
 * 2. Cari bagian menu yang ingin diubah di bawah ini.
 * 3. Ganti teks di dalam tanda kutip "..." pada bagian `url`.
 * 4. Jika tautan belum tersedia, kosongkan saja seperti ini: url: ""
 *    (Portal akan otomatis menampilkan keterangan "Belum tersedia".)
 * 5. Untuk menambah formulir atau cabang baru, salin (copy) salah satu blok
 *    di dalam tanda kurung kurawal { ... }, tempel (paste) di bawahnya,
 *    pastikan ada tanda koma (,) di antara setiap blok, lalu ubah isinya.
 * 6. Simpan file ini, lalu unggah ulang (drag & drop) folder situs ke Netlify.
 *
 * CATATAN KHUSUS DOWNLOAD WORD (.docx):
 * - Untuk tautan Google Docs (berisi /document/d/ID_DOKUMEN/), portal akan
 *   OTOMATIS membuat tautan unduhan Word (.docx) menggunakan format:
 *   https://docs.google.com/document/d/ID_DOKUMEN/export?format=docx
 * - Jika ingin menentukan tautan unduhan secara manual, isi bagian
 *   `downloadUrl: "https://..."`. Jika tidak perlu, kosongkan saja.
 *
 * CARA MENGGANTI LOGO:
 * - Ganti file `logo.png` yang berada di folder yang sama dengan `index.html`.
 *   Gunakan gambar persegi (disarankan ukuran 256×256 piksel atau lebih besar).
 * ============================================================================
 */

window.PORTAL_CONFIG = {
  // Identitas portal & yayasan
  portalTitle: "Yayasan Kasih Yang Utama",
  foundationName: "Office Form Yayasan",
  logoPath: "./logo.png",
  footerNote: "Untuk penggunaan internal tim HR dan karyawan.",

  // ==========================================================================
  // MENU 1: PERATURAN YAYASAN
  // Simpan tautan folder atau dokumen Google Drive di bawah ini.
  // ==========================================================================
  peraturan: {
    heading: "Peraturan Yayasan",
    description:
      "Kumpulan peraturan, kebijakan, dan pedoman kerja resmi Yayasan Kasih Yang Utama.",
    items: [
      {
        title: "Folder Peraturan Yayasan",
        description:
          "Seluruh dokumen peraturan dan kebijakan yayasan tersimpan di folder Google Drive resmi.",
        // Ganti URL di bawah jika lokasi folder Google Drive berubah
        url: "https://drive.google.com/drive/folders/1h8iAx8JcNt3LhsfxvKVD_x9g_-EQigS2",
        // Opsional: isi jika Anda memiliki tautan unduhan khusus (mis. file zip)
        downloadUrl: "",
        note: "Pilih berkas di dalam folder Google Drive untuk mengunduh salinan dokumen.",
      },

      // Contoh menambah dokumen peraturan baru (hapus tanda // untuk mengaktifkan):
      // {
      //   title: "Buku Pedoman Karyawan",
      //   description: "Panduan hak, kewajiban, dan tata tertib kerja karyawan.",
      //   url: "",
      //   downloadUrl: "",
      //   note: "",
      // },
    ],
  },

  // ==========================================================================
  // MENU 2: REVIEW FORM
  // Berisi dua kategori: Employee Feedback dan Peer Review.
  // Setiap cabang membuka Google Form masing-masing di tab baru.
  // Kosongkan url: "" untuk menampilkan "Belum tersedia".
  // ==========================================================================
  reviewForms: {
    heading: "Review Form",
    description:
      "Pilih jenis evaluasi dan cabang Anda. Setiap formulir Google Form akan terbuka di tab baru.",
    categories: [
      {
        id: "employee-feedback",
        title: "Employee Feedback",
        description:
          "Formulir masukan dan aspirasi karyawan untuk pengembangan lingkungan kerja di setiap cabang.",
        branches: [
          {
            name: "Bekasi",
            url: "https://forms.gle/G2TtJfgoqrzVhQn97",
          },
          {
            name: "Surabaya",
            url: "https://forms.gle/7YLHVhRFxFEYFA9L9",
          },
          {
            name: "Malang",
            url: "", // Belum tersedia — tempelkan tautan Google Form Malang di sini
          },
          {
            name: "Manado",
            url: "", // Belum tersedia — tempelkan tautan Google Form Manado di sini
          },
        ],
      },
      {
        id: "peer-review",
        title: "Peer Review",
        description:
          "Formulir penilaian antar rekan kerja guna mendukung kolaborasi dan pertumbuhan tim.",
        branches: [
          {
            name: "Bekasi",
            url: "https://forms.gle/aPjk1FPwkYWsXUhA9",
          },
          {
            name: "Surabaya",
            url: "https://forms.gle/iFYJat2cpA2peZ3L9",
          },
          {
            name: "Malang",
            url: "", // Belum tersedia — tempelkan tautan Google Form Malang di sini
          },
          {
            name: "Manado",
            url: "", // Belum tersedia — tempelkan tautan Google Form Manado di sini
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // MENU 3: OFFICE FORM
  // Formulir administrasi kantor yang dapat dilihat dan diunduh dalam format Word.
  // Saat `url` diisi tautan Google Docs (.../document/d/ID/...), tombol
  // "Download Word" otomatis mengunduh file .docx via /export?format=docx.
  // ==========================================================================
  officeForms: {
    heading: "Office Form",
    description:
      "Formulir administrasi kantor resmi. Klik Lihat untuk membuka atau Download Word untuk mengunduh format .docx.",
    items: [
      {
        title: "Form Cuti",
        description:
          "Formulir permohonan cuti tahunan, cuti sakit, atau izin khusus karyawan.",
        // Saat tautan diganti ke link Google Docs langsung, unduhan .docx dibuat otomatis
        url: "https://drive.google.com/file/d/1yuOXlXg3uaSmC6HKNVsiQ9lLKez5_wx0/view?usp=drive_link",
        downloadUrl: "",
      },
      {
        title: "Form Peminjaman Barang",
        description:
          "Formulir pengajuan peminjaman dan pencatatan pengembalian inventaris kantor.",
        url: "", // Belum tersedia — tempelkan tautan Google Docs di sini
        downloadUrl: "",
      },

      // Contoh menambah formulir kantor baru (hapus tanda // untuk mengaktifkan):
      // {
      //   title: "Form Lembur",
      //   description: "Formulir pengajuan dan persetujuan kerja lembur karyawan.",
      //   url: "",
      //   downloadUrl: "",
      // },
    ],
  },
};
