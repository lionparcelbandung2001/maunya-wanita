document.addEventListener("DOMContentLoaded", function () {
  // 1. Pastikan data artikel tersedia
  if (
    typeof artikelData === "undefined" ||
    !Array.isArray(artikelData) ||
    artikelData.length === 0
  ) {
    return;
  }

  // 2. Ambil nama file artikel saat ini
  const currentFileName = window.location.pathname
    .split("/")
    .pop()
    .toLowerCase();

  // 3. Escape HTML untuk keamanan
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[char];
    });
  }

  // 4. Validasi artikel
  const artikelValid = artikelData.filter(function (item) {
    return (
      item &&
      typeof item.link === "string" &&
      typeof item.judul === "string" &&
      item.link.trim() !== "" &&
      item.judul.trim() !== ""
    );
  });

  const artikelLain = artikelValid.filter(function (item) {
    const namaFile = item.link.split("/").pop().toLowerCase();
    return namaFile !== currentFileName;
  });

  if (artikelLain.length === 0) return;

  // 5. DATABASE KATEGORI OTOMATIS
  const topikKeywords = {

    cpns: [
      "cpns", "skd", "twk", "tiu", "tkp",
      "asn", "pns", "seleksi casn", "formasi",
      "tes cpns", "ujian cpns", "kisi kisi cpns",
      "latihan soal cpns", "pegawai negeri",
      "seleksi kompetensi dasar"
    ],

    dramaKorea: [
      "drama korea", "drakor", "kdrama",
      "korean drama", "aktor korea", "aktris korea",
      "oppа", "oppa", "korea selatan",
      "film korea", "serial korea",
      "korean actor", "korean actress",
      "korean series", "korean romance"
    ],

    dramaChina: [
      "drama china", "dracin", "cdrama",
      "c drama", "chinese drama",
      "chinese series", "aktor china",
      "aktris china", "film china",
      "serial china", "chinese actor",
      "chinese actress", "drama tiongkok",
      "drama kerajaan china"
    ],

    dramaJepang: [
      "drama jepang", "jdrama", "j drama",
      "japanese drama", "japanese series",
      "film jepang", "aktor jepang",
      "aktris jepang", "serial jepang"
    ],

    anime: [
      "anime", "manga", "manhwa",
      "otaku", "animasi jepang",
      "anime romance", "anime movie",
      "anime series", "cosplay"
    ],

    kecantikan: [
      "skincare", "skin care", "kecantikan",
      "makeup", "make up", "jerawat", "wajah",
      "kulit", "beauty", "sunscreen", "serum",
      "masker wajah", "perawatan wajah", "lipstik",
      "rambut", "haircare", "hair care",
      "toner", "moisturizer", "pelembap",
      "perawatan kulit", "kosmetik"
    ],

    percintaan: [
      "cinta", "percintaan", "pacar", "pasangan",
      "gebetan", "mantan", "romantis", "relationship",
      "hubungan", "pernikahan", "suami", "istri",
      "dating", "putus cinta", "patah hati",
      "love", "perasaan", "menikah"
    ],

    karier: [
      "karier", "career", "pekerjaan", "lowongan",
      "kerja", "kantor", "interview", "wawancara",
      "cv", "resume", "gaji", "profesi",
      "karyawan", "bisnis", "usaha", "freelance",
      "rekrutmen", "loker", "pegawai",
      "bumn", "job vacancy"
    ],

    pendidikan: [
      "pendidikan", "kuliah", "mahasiswa", "sekolah",
      "beasiswa", "universitas", "belajar",
      "study", "akademik", "skripsi", "tugas",
      "pendaftaran sekolah", "pendaftaran kuliah"
    ],

    kesehatan: [
      "kesehatan", "health", "menstruasi", "haid",
      "menstrual", "kehamilan", "hamil", "pregnancy",
      "melahirkan", "persalinan", "reproduksi",
      "nutrisi", "vitamin", "diet", "tidur",
      "mental", "stres", "stress", "olahraga",
      "kram", "payudara", "pms",
      "kesehatan wanita", "penyakit", "gejala",
      "pola makan", "kebugaran"
    ],

    pertemanan: [
      "teman", "pertemanan", "sahabat", "friendship",
      "bestie", "circle", "social", "sosial",
      "chat", "curhat", "komunikasi", "toxic",
      "kesepian", "conflict", "konflik"
    ],

    fashion: [
      "fashion", "outfit", "pakaian", "baju",
      "dress", "style", "gaya", "hijab",
      "sepatu", "tas", "aksesoris", "accessories",
      "ootd", "busana", "tren fashion"
    ],

    film: [
      "film", "movie", "movies",
      "netflix", "bioskop", "series",
      "serial", "rekomendasi film",
      "film terbaru", "film romantis",
      "film horor", "film komedi",
      "film indonesia", "film barat"
    ],

    hiburan: [
      "hiburan", "entertainment",
      "musik", "music", "lagu", "artis",
      "selebriti", "viral", "trending",
      "reality show", "penyanyi", "album",
      "konser", "idol", "showbiz"
    ],

    parenting: [
      "parenting", "anak", "bayi", "balita",
      "ibu", "motherhood", "mom", "keluarga",
      "mengasuh", "pengasuhan", "tumbuh kembang"
    ],

    kuliner: [
      "resep", "masakan", "makanan", "kuliner",
      "memasak", "cook", "cooking", "kue",
      "dessert", "minuman", "diet makanan",
      "bahan masakan", "menu makanan"
    ]
  };

  // 6. Normalisasi teks
  function normalisasi(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[-_]/g, " ")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 7. Ambil informasi tambahan dari struktur HTML
  function ambilInformasiHalaman() {
    const bagian = [];

    if (document.title) {
      bagian.push(document.title);
    }

    const metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    if (metaDescription) {
      bagian.push(metaDescription.content);
    }

    const metaKeywords = document.querySelector(
      'meta[name="keywords"]'
    );

    if (metaKeywords) {
      bagian.push(metaKeywords.content);
    }

    document.querySelectorAll("h1, h2, h3").forEach(function (heading) {
      bagian.push(heading.textContent);
    });

    const artikelUtama =
      document.querySelector("article") ||
      document.querySelector("main") ||
      document.querySelector(".container");

    if (artikelUtama) {
      bagian.push(artikelUtama.innerText);
    }

    return bagian.join(" ");
  }

  // 8. Ambil teks artikel berdasarkan data dan halaman
  function teksArtikel(item, halamanSaatIni) {
    const bagian = [
      item.judul,
      item.link
    ];

    if (item.deskripsi) bagian.push(item.deskripsi);
    if (item.description) bagian.push(item.description);
    if (item.kategori) bagian.push(item.kategori);
    if (item.category) bagian.push(item.category);
    if (item.tags) {
      bagian.push(
        Array.isArray(item.tags)
          ? item.tags.join(" ")
          : item.tags
      );
    }

    if (halamanSaatIni) {
      bagian.push(ambilInformasiHalaman());
    }

    return normalisasi(bagian.join(" "));
  }

  // 9. Deteksi kategori dengan sistem skor
  function deteksiTopik(teks) {
    const text = normalisasi(teks);
    const hasil = {};

    Object.keys(topikKeywords).forEach(function (topik) {
      let skor = 0;

      topikKeywords[topik].forEach(function (keyword) {
        const kata = normalisasi(keyword);

        if (!kata) return;

        // Pencocokan berdasarkan frasa utuh
        const pola = new RegExp(
          "(^| )" +
          kata.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
          "( |$)"
        );

        if (pola.test(text)) {
          skor += kata.includes(" ") ? 4 : 2;
        }
      });

      if (skor > 0) {
        hasil[topik] = skor;
      }
    });

    return hasil;
  }

  // 10. Identifikasi artikel yang sedang dibaca
  const artikelSaatIni = artikelValid.find(function (item) {
    return item.link.split("/").pop().toLowerCase() === currentFileName;
  });

  const halamanSaatIni = ambilInformasiHalaman();

  const judulSaatIni = artikelSaatIni
    ? artikelSaatIni.judul
    : document.title;

  const teksSaatIni = [
    judulSaatIni,
    window.location.pathname,
    halamanSaatIni
  ].join(" ");

  const topikSaatIni = deteksiTopik(teksSaatIni);

  // 11. Skor relevansi artikel
  function skorRelevansi(item) {
    const teks = teksArtikel(item, false);
    const topikArtikel = deteksiTopik(teks);

    let skor = 0;

    // Kecocokan kategori
    Object.keys(topikSaatIni).forEach(function (topik) {
      if (topikArtikel[topik]) {
        skor += Math.min(
          topikSaatIni[topik],
          topikArtikel[topik]
        ) * 5;
      }
    });

    // Kata yang sama pada judul
    const stopWords = [
      "yang", "dan", "untuk", "dari", "cara", "tips",
      "ini", "itu", "di", "ke", "the", "a", "an",
      "how", "with", "of", "in", "on", "to", "is",
      "apa", "mengapa", "kenapa", "bagi", "anda",
      "kamu", "wanita", "perempuan", "cewek", "girl",
      "terbaru", "terbaik", "daftar", "rekomendasi",
      "mengenal", "tentang", "2026", "2027"
    ];

    const kataSaatIni = normalisasi(judulSaatIni)
      .split(" ")
      .filter(function (kata) {
        return kata.length > 2 && !stopWords.includes(kata);
      });

    const kataArtikel = normalisasi(item.judul)
      .split(" ")
      .filter(function (kata) {
        return kata.length > 2 && !stopWords.includes(kata);
      });

    kataSaatIni.forEach(function (kata) {
      if (kataArtikel.includes(kata)) {
        skor += 2;
      }
    });

    // Bonus kecocokan nama folder
    const folderSaatIni = window.location.pathname
      .split("/")
      .filter(Boolean);

    const folderArtikel = item.link
      .toLowerCase()
      .split("/")
      .filter(Boolean);

    folderSaatIni.forEach(function (folder) {
      if (
        folder.length > 2 &&
        folderArtikel.includes(folder.toLowerCase())
      ) {
        skor += 5;
      }
    });

    return skor;
  }

  // 12. Pengacakan artikel
  function acakArtikel(daftar) {
    const hasil = [...daftar];

    for (let i = hasil.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
    }

    return hasil;
  }

  // 13. Pisahkan artikel relevan dan eksplorasi
  const artikelDenganSkor = artikelLain.map(function (item) {
    return {
      item: item,
      skor: skorRelevansi(item)
    };
  });

  const artikelRelevan = artikelDenganSkor
    .filter(function (item) {
      return item.skor > 0;
    })
    .sort(function (a, b) {
      return b.skor - a.skor;
    });

  const artikelEksplorasi = artikelDenganSkor.filter(function (item) {
    return item.skor === 0;
  });

  // 14. Ambil kandidat artikel relevan
  let kumpulanRelevan = [];

  if (artikelRelevan.length > 0) {
    const skorTertinggi = artikelRelevan[0].skor;

    const kandidatRelevan = artikelRelevan.filter(function (item) {
      return item.skor >= skorTertinggi - 2;
    });

    kumpulanRelevan = acakArtikel(
      kandidatRelevan.map(function (item) {
        return item.item;
      })
    );
  }

  // 15. Ambil maksimal 2 artikel relevan
  const pilihanRelevan = kumpulanRelevan.slice(0, 2);

  // Isi slot relevan jika kandidat kurang
  if (pilihanRelevan.length < 2) {
    const sisaArtikel = acakArtikel(
      artikelLain.filter(function (item) {
        return !pilihanRelevan.includes(item);
      })
    );

    while (
      pilihanRelevan.length < 2 &&
      sisaArtikel.length > 0
    ) {
      pilihanRelevan.push(sisaArtikel.shift());
    }
  }

  // 16. Ambil 1 artikel eksplorasi
  let pilihanEksplorasi = [];

  const kandidatEksplorasi = acakArtikel(
    artikelEksplorasi.map(function (item) {
      return item.item;
    })
  );

  if (kandidatEksplorasi.length > 0) {
    pilihanEksplorasi.push(kandidatEksplorasi[0]);
  } else {
    const sisa = acakArtikel(
      artikelLain.filter(function (item) {
        return !pilihanRelevan.includes(item);
      })
    );

    if (sisa.length > 0) {
      pilihanEksplorasi.push(sisa[0]);
    }
  }

  // 17. Gabungkan 2 relevan + 1 eksplorasi
  const rekomendasi = [
    ...pilihanRelevan,
    ...pilihanEksplorasi
  ].slice(0, 3);

  if (rekomendasi.length === 0) return;

  // 18. Artikel panah navigasi
  const artikelKiri =
    pilihanRelevan[0] || rekomendasi[0];

  const artikelKanan =
    pilihanEksplorasi[0] ||
    rekomendasi[1] ||
    rekomendasi[0];

  // 19. Buat navigasi panah
  if (!document.getElementById("artikel-panah-navigasi")) {
    const navigasi = document.createElement("nav");
    navigasi.id = "artikel-panah-navigasi";
    navigasi.setAttribute("aria-label", "Navigasi artikel");

    navigasi.innerHTML = `
      <a class="panah-artikel panah-kiri"
         href="${escapeHTML(artikelKiri.link)}"
         aria-label="Baca artikel terkait: ${escapeHTML(artikelKiri.judul)}">
        <span class="panah-simbol" aria-hidden="true">←</span>
        <span class="panah-info">
          <span class="panah-label">ARTIKEL TERKAIT</span>
          <span class="panah-judul">${escapeHTML(artikelKiri.judul)}</span>
        </span>
      </a>

      <a class="panah-artikel panah-kanan"
         href="${escapeHTML(artikelKanan.link)}"
         aria-label="Jelajahi artikel lainnya: ${escapeHTML(artikelKanan.judul)}">
        <span class="panah-info">
          <span class="panah-label">JELAJAHI LAINNYA</span>
          <span class="panah-judul">${escapeHTML(artikelKanan.judul)}</span>
        </span>
        <span class="panah-simbol" aria-hidden="true">→</span>
      </a>
    `;

    // 20. Desain navigasi panah
    if (!document.getElementById("artikel-panah-style")) {
      const style = document.createElement("style");
      style.id = "artikel-panah-style";

      style.textContent = `
        #artikel-panah-navigasi {
          box-sizing: border-box;
          position: fixed;
          top: 8px;
          left: 0;
          right: 0;
          transform: none;
          z-index: 999;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 12px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          pointer-events: none;
          font-family: inherit;
        }

        #artikel-panah-navigasi *,
        #artikel-panah-navigasi *::before,
        #artikel-panah-navigasi *::after {
          box-sizing: border-box;
        }

        #artikel-panah-navigasi .panah-artikel {
          display: flex;
          align-items: center;
          gap: 9px;
          width: 46%;
          max-width: 300px;
          min-width: 0;
          min-height: 66px;
          padding: 10px 12px;
          border: 1px solid #f0c4da;
          border-radius: 14px;
          background: linear-gradient(135deg, #fffafd, #ffedf5);
          color: #a83270;
          text-decoration: none;
          box-shadow: 0 3px 12px rgba(190, 80, 130, .12);
          transition: background .2s, opacity .2s;
          pointer-events: auto;
        }

        #artikel-panah-navigasi .panah-artikel:hover {
          background: #ffe1ee;
        }

        #artikel-panah-navigasi .panah-kiri {
          justify-content: flex-start;
          text-align: left;
        }

        #artikel-panah-navigasi .panah-kanan {
          justify-content: flex-end;
          text-align: right;
        }

        #artikel-panah-navigasi .panah-simbol {
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 34px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #d65b99;
          color: white;
          font-size: 23px;
          line-height: 1;
        }

        #artikel-panah-navigasi .panah-info {
          display: block;
          flex: 1;
          min-width: 0;
        }

        #artikel-panah-navigasi .panah-label {
          display: block;
          margin-bottom: 4px;
          color: #b83d7c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .3px;
        }

        #artikel-panah-navigasi .panah-judul {
          display: -webkit-box;
          overflow: hidden;
          overflow-wrap: anywhere;
          color: #623b53;
          font-size: 12px;
          font-weight: 650;
          line-height: 1.4;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }

        @media (max-width: 480px) {
          #artikel-panah-navigasi {
            top: 6px;
            padding: 0 5px;
            gap: 6px;
          }

          #artikel-panah-navigasi .panah-artikel {
            gap: 5px;
            width: 48%;
            min-height: 52px;
            padding: 7px 6px;
            border-radius: 11px;
          }

          #artikel-panah-navigasi .panah-simbol {
            flex-basis: 25px;
            width: 25px;
            height: 25px;
            font-size: 18px;
          }

          #artikel-panah-navigasi .panah-label {
            font-size: 8px;
          }

          #artikel-panah-navigasi .panah-judul {
            font-size: 10px;
          }
        }
      `;

      document.head.appendChild(style);
    }

    // Tambahkan navigasi ke halaman
    const topBar =
      document.querySelector(".site-header") ||
      document.querySelector(".topbar") ||
      document.querySelector(".navbar") ||
      document.querySelector("header nav") ||
      document.querySelector("header");

    const articleContent =
      document.querySelector("article") ||
      document.querySelector("main") ||
      document.querySelector(".container");

    if (topBar && topBar.parentNode) {
      topBar.insertAdjacentElement("afterend", navigasi);
    } else if (articleContent && articleContent.parentNode) {
      articleContent.parentNode.insertBefore(
        navigasi,
        articleContent
      );
    } else {
      document.body.insertBefore(
        navigasi,
        document.body.firstChild
      );
    }
  }

  // 21. Rekomendasi artikel
  const relatedBox = document.createElement("section");
  relatedBox.className = "artikel-terkait-wrapper";

  relatedBox.innerHTML = `
    <div class="artikel-terkait-box">
      <h3 class="artikel-terkait-title">
        💗 Artikel Pilihan untuk Kamu
      </h3>

      <p class="artikel-terkait-desc">
        Bacaan yang relevan dan artikel menarik lainnya di CewekPedia.
      </p>

      <div class="artikel-terkait-list">
        ${rekomendasi.map(function (item, index) {
          const label = index < 2 ? "♡" : "✦";

          return `
            <a class="artikel-terkait-item"
               href="${escapeHTML(item.link)}">
              <span class="artikel-terkait-icon">${label}</span>
              <span class="artikel-terkait-text">
                ${escapeHTML(item.judul)}
              </span>
              <span class="artikel-terkait-arrow">›</span>
            </a>
          `;
        }).join("")}
      </div>

      <a class="artikel-terkait-more" href="/artikel/">
        Lihat Semua Artikel →
      </a>
    </div>
  `;

  // 22. Desain kotak artikel terkait
  if (!document.getElementById("related-style")) {
    const style = document.createElement("style");
    style.id = "related-style";

    style.textContent = `
      .artikel-terkait-wrapper {
        width: 100%;
        box-sizing: border-box;
        margin: 30px 0;
        font-family: inherit;
      }

      .artikel-terkait-box {
        box-sizing: border-box;
        padding: 20px;
        background: linear-gradient(135deg, #fff7fb, #fff0f6);
        border: 1px solid #f8d5e5;
        border-radius: 18px;
        box-shadow: 0 5px 18px rgba(190, 80, 130, .08);
      }

      .artikel-terkait-title {
        margin: 0 0 8px;
        color: #a83270;
        font-size: 19px;
        line-height: 1.5;
      }

      .artikel-terkait-desc {
        margin: 0 0 16px;
        color: #806879;
        font-size: 14px;
        line-height: 1.6;
      }

      .artikel-terkait-list {
        display: grid;
        gap: 10px;
      }

      .artikel-terkait-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 13px;
        color: #623b53;
        text-decoration: none;
        background: #ffffff;
        border: 1px solid #f7dfeb;
        border-radius: 12px;
        transition: background .2s, transform .2s;
      }

      .artikel-terkait-item:hover {
        background: #ffe8f2;
        transform: translateY(-2px);
      }

      .artikel-terkait-icon {
        flex-shrink: 0;
        color: #d65b99;
        font-size: 22px;
      }

      .artikel-terkait-text {
        flex: 1;
        font-size: 14px;
        font-weight: 600;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .artikel-terkait-arrow {
        flex-shrink: 0;
        color: #c05b91;
        font-size: 24px;
      }

      .artikel-terkait-more {
        display: inline-block;
        margin-top: 16px;
        padding: 10px 15px;
        color: #ffffff;
        background: #d65b99;
        border-radius: 20px;
        text-decoration: none;
        font-size: 13px;
        font-weight: 700;
      }

      .artikel-terkait-more:hover {
        background: #b83d7c;
      }

      @media (max-width: 480px) {
        .artikel-terkait-box {
          padding: 15px;
          border-radius: 14px;
        }

        .artikel-terkait-title {
          font-size: 17px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // 23. Masukkan rekomendasi setelah isi artikel
  const target =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.querySelector(".container");

  if (target) {
    target.appendChild(relatedBox);
  }
});
