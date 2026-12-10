document.addEventListener("DOMContentLoaded", function () {
  // 1. Pastikan data artikel tersedia
  if (
    typeof artikelData === "undefined" ||
    !Array.isArray(artikelData) ||
    artikelData.length === 0
  ) {
    return;
  }

  // 2. Ambil path artikel saat ini
  const currentPath = window.location.pathname.toLowerCase();

  // 3. Amankan teks HTML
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

  // 4. Validasi link agar hanya menuju artikel dalam /ar/
  function safeLink(link) {
    try {
      const url = new URL(link, window.location.origin);

      if (
        url.origin !== window.location.origin ||
        !/^https?:$/.test(url.protocol) ||
        !url.pathname.toLowerCase().startsWith("/ar/")
      ) {
        return null;
      }

      return url.href;
    } catch (error) {
      return null;
    }
  }

  // 5. Bersihkan teks untuk pencocokan
  function normalizeText(value) {
    return String(value ?? "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 6. Kelompok kategori artikel
  const kategori = {
    dramaKorea: [
      "drama korea", "korean drama", "kdrama", "k drama",
      "مسلسلات كورية", "دراما كورية", "كوري", "كورية",
      "الممثل الكوري", "الممثلة الكورية", "مسلسل كوري",
      "الحلقات الكورية", "رومانسية كورية"
    ],

    dramaChina: [
      "drama china", "chinese drama", "cdrama", "c drama",
      "مسلسلات صينية", "دراما صينية", "صيني", "صينية",
      "الممثل الصيني", "الممثلة الصينية", "مسلسل صيني",
      "رومانسية صينية"
    ],

    dramaJepang: [
      "drama jepang", "japanese drama", "j drama",
      "مسلسلات يابانية", "دراما يابانية", "ياباني", "يابانية",
      "مسلسل ياباني"
    ],

    anime: [
      "anime", "أنمي", "انمي", "رسوم متحركة يابانية",
      "الأنمي الياباني"
    ],

    kecantikan: [
      "beauty", "skincare", "makeup", "make up",
      "perawatan kulit", "kecantikan",
      "الجمال", "العناية بالبشرة", "العناية بالشعر",
      "المكياج", "البشرة", "الشعر", "مستحضرات التجميل"
    ],

    percintaan: [
      "romance", "romantic", "love", "relationship",
      "cinta", "percintaan", "hubungan",
      "الحب", "الرومانسية", "العلاقات العاطفية",
      "العلاقة الزوجية", "الحبيب", "الزواج",
      "قصة حب", "الحياة الزوجية"
    ],

    karier: [
      "career", "job", "jobs", "work", "lowongan",
      "pekerjaan", "karier", "cpns", "pns", "bumN",
      "وظائف", "العمل", "الوظيفة", "فرص العمل",
      "التوظيف", "المهنة", "المسار المهني"
    ],

    pendidikan: [
      "education", "school", "university", "study",
      "pendidikan", "sekolah", "kuliah", "beasiswa",
      "التعليم", "الدراسة", "المدرسة", "الجامعة",
      "المنحة الدراسية", "الطلاب", "الطالبات"
    ],

    kesehatan: [
      "health", "healthy", "medical", "kesehatan",
      "wanita", "perempuan", "diet", "nutrisi",
      "الصحة", "الصحة العامة", "صحة المرأة",
      "التغذية", "النظام الغذائي", "الحمية",
      "اللياقة البدنية", "النوم", "الحمل"
    ],

    pertemanan: [
      "friendship", "friends", "pertemanan", "sahabat",
      "persahabatan", "teman",
      "الصداقة", "الأصدقاء", "الصديقات",
      "العلاقات الاجتماعية", "الصديقة"
    ],

    fashion: [
      "fashion", "outfit", "style", "clothing",
      "fashion wanita", "pakaian", "busana",
      "الموضة", "الأزياء", "ملابس", "ملابس نسائية",
      "الإطلالة", "الأناقة", "تنسيق الملابس"
    ],

    film: [
      "film", "movie", "cinema", "movies",
      "فيلم", "أفلام", "السينما", "الأفلام",
      "أفلام رومانسية", "أفلام كورية", "أفلام صينية"
    ],

    hiburan: [
      "entertainment", "hiburan", "selebriti",
      "celebrity", "artis", "aktor", "aktris",
      "الترفيه", "المشاهير", "الفنانين",
      "الممثلين", "الممثلات", "أخبار النجوم",
      "أخبار الفن"
    ],

    parenting: [
      "parenting", "motherhood", "ibu", "anak",
      "keluarga", "pengasuhan",
      "الأمومة", "الأطفال", "الأسرة",
      "العائلة", "تربية الأطفال", "الأمهات"
    ],

    kuliner: [
      "food", "recipe", "cooking", "kuliner",
      "makanan", "masakan", "resep",
      "الطعام", "الطبخ", "وصفات", "وصفات الطعام",
      "المطبخ", "الأكلات"
    ]
  };

  // 7. Ambil kategori dari teks
  function deteksiKategori(teks) {
    const hasil = [];

    const teksNormal = normalizeText(teks);

    Object.keys(kategori).forEach(function (namaKategori) {
      const cocok = kategori[namaKategori].some(function (kata) {
        const kataNormal = normalizeText(kata);

        if (!kataNormal) return false;

        return (
          (" " + teksNormal + " ").includes(
            " " + kataNormal + " "
          )
        );
      });

      if (cocok) {
        hasil.push(namaKategori);
      }
    });

    return hasil;
  }

  // 8. Ambil kata penting dari judul
  const kataUmum = new Set([
    "yang", "dan", "atau", "untuk", "dari", "dengan",
    "dalam", "pada", "ini", "itu", "cara", "tips",
    "the", "and", "for", "with", "from", "how",
    "what", "best", "new", "top", "about",
    "من", "في", "على", "إلى", "عن", "مع",
    "هذا", "هذه", "ذلك", "التي", "الذي",
    "كيف", "ما", "هو", "هي", "أفضل",
    "جديد", "جديدة", "كل", "بعض",
    "و", "أو", "لا"
  ]);

  function ambilKataPenting(teks) {
    return normalizeText(teks)
      .split(" ")
      .filter(function (kata) {
        return (
          kata.length > 2 &&
          !kataUmum.has(kata)
        );
      });
  }

  // 9. Ambil informasi artikel saat ini
  function ambilKontenHalaman() {
    const bagian = [];

    const judul = document.querySelector("h1");

    if (document.title) {
      bagian.push(document.title);
    }

    if (judul) {
      bagian.push(judul.textContent);
    }

    document.querySelectorAll(
      'meta[name="description"], meta[name="keywords"]'
    ).forEach(function (meta) {
      bagian.push(meta.getAttribute("content") || "");
    });

    document.querySelectorAll(
      "article h2, article h3, main h2, main h3"
    ).forEach(function (heading) {
      bagian.push(heading.textContent);
    });

    const isiArtikel =
      document.querySelector("article") ||
      document.querySelector("main");

    if (isiArtikel) {
      bagian.push(isiArtikel.textContent);
    }

    return bagian.join(" ");
  }

  const kontenSaatIni = ambilKontenHalaman();
  const kategoriSaatIni = deteksiKategori(kontenSaatIni);
  const kataSaatIni = new Set(
    ambilKataPenting(kontenSaatIni)
  );

  // 10. Validasi data artikel
  const artikelValid = artikelData
    .map(function (item) {
      if (
        !item ||
        typeof item.link !== "string" ||
        typeof item.judul !== "string" ||
        !item.link.trim() ||
        !item.judul.trim()
      ) {
        return null;
      }

      const linkAman = safeLink(item.link);

      if (!linkAman) return null;

      return {
        ...item,
        linkAman: linkAman
      };
    })
    .filter(Boolean);

  // 11. Keluarkan artikel yang sedang dibaca
  const artikelLain = artikelValid.filter(function (item) {
    const pathArtikel = new URL(
      item.linkAman
    ).pathname.toLowerCase();

    return pathArtikel !== currentPath;
  });

  if (artikelLain.length === 0) return;

  // 12. Acak artikel
  function acakArtikel(daftar) {
    const hasil = [...daftar];

    for (let i = hasil.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [hasil[i], hasil[j]] = [
        hasil[j],
        hasil[i]
      ];
    }

    return hasil;
  }

  // 13. Hitung relevansi artikel
  function hitungSkor(item) {
    const teksArtikel = [
      item.judul,
      item.deskripsi,
      item.description,
      item.kategori,
      item.category,
      Array.isArray(item.tags)
        ? item.tags.join(" ")
        : item.tags
    ].filter(Boolean).join(" ");

    const kategoriArtikel = deteksiKategori(teksArtikel);
    const kataArtikel = ambilKataPenting(teksArtikel);

    let skor = 0;

    // Kecocokan kategori
    kategoriArtikel.forEach(function (kat) {
      if (kategoriSaatIni.includes(kat)) {
        skor += 12;
      }
    });

    // Kecocokan kata penting
    kataArtikel.forEach(function (kata) {
      if (kataSaatIni.has(kata)) {
        skor += 2;
      }
    });

    // Sedikit bobot tambahan untuk kata pada judul
    ambilKataPenting(item.judul).forEach(function (kata) {
      if (kataSaatIni.has(kata)) {
        skor += 3;
      }
    });

    return skor;
  }

  // 14. Urutkan berdasarkan relevansi
  const artikelDinilai = artikelLain.map(function (item) {
    return {
      item: item,
      skor: hitungSkor(item)
    };
  });

  const artikelRelevan = artikelDinilai
    .filter(function (data) {
      return data.skor > 0;
    })
    .sort(function (a, b) {
      return b.skor - a.skor;
    })
    .map(function (data) {
      return data.item;
    });

  // 15. Siapkan artikel rekomendasi
  const artikelAcak = acakArtikel(artikelLain);

  const pilihanRelevan = artikelRelevan.slice(0, 2);

  const sudahDipilih = new Set(
    pilihanRelevan.map(function (item) {
      return item.linkAman;
    })
  );

  // Artikel eksplorasi dari topik lain
  let artikelEksplorasi = artikelAcak.find(function (item) {
    return !sudahDipilih.has(item.linkAman);
  });

  // Jika ada artikel relevan, usahakan eksplorasi berasal dari kategori berbeda
  if (pilihanRelevan.length > 0) {
    const kandidatBerbeda = artikelAcak.find(function (item) {
      if (sudahDipilih.has(item.linkAman)) return false;

      const kategoriKandidat = deteksiKategori([
        item.judul,
        item.kategori,
        item.category,
        item.tags
      ].filter(Boolean).join(" "));

      return !kategoriKandidat.some(function (kat) {
        return kategoriSaatIni.includes(kat);
      });
    });

    if (kandidatBerbeda) {
      artikelEksplorasi = kandidatBerbeda;
    }
  }

  // Susun maksimal 3 artikel
  const rekomendasi = [
    ...pilihanRelevan
  ];

  if (
    artikelEksplorasi &&
    rekomendasi.length < 3 &&
    !rekomendasi.some(function (item) {
      return item.linkAman === artikelEksplorasi.linkAman;
    })
  ) {
    rekomendasi.push(artikelEksplorasi);
  }

  // Isi kekurangan dengan artikel lain jika jumlahnya belum 3
  artikelAcak.forEach(function (item) {
    if (
      rekomendasi.length < 3 &&
      !rekomendasi.some(function (pilihan) {
        return pilihan.linkAman === item.linkAman;
      })
    ) {
      rekomendasi.push(item);
    }
  });

  // 16. Pilih artikel untuk navigasi panah
  const artikelKiri =
    pilihanRelevan[0] ||
    artikelAcak[0];

  const artikelKanan =
    artikelEksplorasi &&
    artikelEksplorasi.linkAman !== artikelKiri.linkAman
      ? artikelEksplorasi
      : artikelAcak.find(function (item) {
          return item.linkAman !== artikelKiri.linkAman;
        }) || artikelKiri;

  // 17. Buat navigasi panah
  if (!document.getElementById("artikel-panah-navigasi")) {
    const navigasi = document.createElement("nav");

    navigasi.id = "artikel-panah-navigasi";
    navigasi.setAttribute(
      "aria-label",
      "التنقل بين المقالات"
    );
    navigasi.setAttribute("dir", "rtl");

    navigasi.innerHTML = `
      <a class="panah-artikel panah-kiri"
         href="${escapeHTML(artikelKiri.linkAman)}"
         aria-label="اقرأ مقالاً آخر: ${escapeHTML(artikelKiri.judul)}">
        <span class="panah-simbol" aria-hidden="true">→</span>
        <span class="panah-info">
          <span class="panah-label">مقالات ذات صلة</span>
          <span class="panah-judul">${escapeHTML(artikelKiri.judul)}</span>
        </span>
      </a>

      <a class="panah-artikel panah-kanan"
         href="${escapeHTML(artikelKanan.linkAman)}"
         aria-label="اكتشفي المزيد: ${escapeHTML(artikelKanan.judul)}">
        <span class="panah-info">
          <span class="panah-label">اكتشفي المزيد</span>
          <span class="panah-judul">${escapeHTML(artikelKanan.judul)}</span>
        </span>
        <span class="panah-simbol" aria-hidden="true">←</span>
      </a>
    `;

    // 18. Desain navigasi panah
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
          z-index: 999;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 12px;
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          pointer-events: none;
          font-family: inherit;
          direction: rtl;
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
          direction: rtl;
        }

        #artikel-panah-navigasi .panah-artikel:hover {
          background: #ffe1ee;
        }

        #artikel-panah-navigasi .panah-kiri {
          justify-content: flex-start;
          text-align: right;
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
        }

        #artikel-panah-navigasi .panah-judul {
          display: -webkit-box;
          overflow: hidden;
          overflow-wrap: anywhere;
          color: #623b53;
          font-size: 12px;
          font-weight: 650;
          line-height: 1.6;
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

    // Masukkan navigasi ke halaman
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
    } else if (
      articleContent &&
      articleContent.parentNode
    ) {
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

  // 19. Buat kotak rekomendasi artikel
  const relatedBox = document.createElement("section");

  relatedBox.className = "artikel-terkait-wrapper";
  relatedBox.setAttribute("dir", "rtl");

  relatedBox.innerHTML = `
    <div class="artikel-terkait-box">
      <h3 class="artikel-terkait-title">
        💗 مقالات مختارة لك
      </h3>

      <p class="artikel-terkait-desc">
        اكتشفي المزيد من المقالات الممتعة والمفيدة على CewekPedia.
      </p>

      <div class="artikel-terkait-list">
        ${rekomendasi.map(function (item) {
          return `
            <a class="artikel-terkait-item"
               href="${escapeHTML(item.linkAman)}">
              <span class="artikel-terkait-icon">♡</span>
              <span class="artikel-terkait-text">
                ${escapeHTML(item.judul)}
              </span>
              <span class="artikel-terkait-arrow">‹</span>
            </a>
          `;
        }).join("")}
      </div>

      <a class="artikel-terkait-more" href="/ar/artikel/">
        عرض جميع المقالات ←
      </a>
    </div>
  `;

  // 20. Desain rekomendasi artikel
  if (!document.getElementById("related-style")) {
    const style = document.createElement("style");

    style.id = "related-style";

    style.textContent = `
      .artikel-terkait-wrapper {
        width: 100%;
        box-sizing: border-box;
        margin: 30px 0;
        font-family: inherit;
        direction: rtl;
        text-align: right;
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
        line-height: 1.7;
      }

      .artikel-terkait-desc {
        margin: 0 0 16px;
        color: #806879;
        font-size: 14px;
        line-height: 1.8;
      }

      .artikel-terkait-list {
        display: grid;
        gap: 10px;
      }

      .artikel-terkait-item {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        padding: 13px;
        color: #623b53;
        text-decoration: none;
        background: #ffffff;
        border: 1px solid #f7dfeb;
        border-radius: 12px;
        transition: background .2s, transform .2s;
        direction: rtl;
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
        line-height: 1.8;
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

  // 21. Masukkan rekomendasi setelah isi artikel
  const target =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.querySelector(".container");

  if (target) {
    target.appendChild(relatedBox);
  }
});
