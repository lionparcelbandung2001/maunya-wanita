document.addEventListener("DOMContentLoaded", function () {
  // 1. Make sure article data is available
  if (
    typeof artikelData === "undefined" ||
    !Array.isArray(artikelData) ||
    artikelData.length === 0
  ) {
    return;
  }

  // 2. Get the current article path
  const currentPath = window.location.pathname.toLowerCase();

  // 3. Escape HTML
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

  // 4. Allow only safe, same-origin article links
  function safeLink(value) {
    try {
      const url = new URL(value, window.location.origin);

      if (
        (url.protocol === "http:" || url.protocol === "https:") &&
        url.origin === window.location.origin
      ) {
        return url.pathname + url.search + url.hash;
      }
    } catch (error) {
      return "";
    }

    return "";
  }

  // 5. Validate article data
  const validArticles = artikelData
    .filter(function (item) {
      return (
        item &&
        typeof item.link === "string" &&
        typeof item.judul === "string" &&
        item.link.trim() !== "" &&
        item.judul.trim() !== ""
      );
    })
    .map(function (item) {
      return {
        ...item,
        safeLink: safeLink(item.link)
      };
    })
    .filter(function (item) {
      return item.safeLink !== "";
    });

  // Exclude the current article
  const otherArticles = validArticles.filter(function (item) {
    const articlePath = new URL(
      item.safeLink,
      window.location.origin
    ).pathname.toLowerCase();

    return articlePath !== currentPath;
  });

  if (otherArticles.length === 0) return;

  // 6. Topic keyword database
  const topikKeywords = {

    cpns: [
      "cpns", "skd", "twk", "tiu", "tkp",
      "asn", "pns", "civil servant",
      "government recruitment", "civil service exam",
      "government jobs", "selection test",
      "job formation", "casn"
    ],

    dramaKorea: [
      "korean drama", "kdrama", "k-drama",
      "korean series", "korean actor",
      "korean actress", "south korea",
      "korean movie", "korean romance",
      "korean entertainment", "oppa",
      "korean idol", "kpop", "k-pop"
    ],

    dramaChina: [
      "chinese drama", "cdrama", "c-drama",
      "chinese series", "chinese actor",
      "chinese actress", "china drama",
      "chinese romance", "chinese historical drama",
      "chinese movie", "chinese entertainment",
      "mainland chinese drama", "costume drama"
    ],

    dramaJepang: [
      "japanese drama", "j-drama", "jdrama",
      "japanese series", "japanese actor",
      "japanese actress", "japanese movie",
      "japanese romance", "japan drama"
    ],

    anime: [
      "anime", "manga", "manhwa",
      "otaku", "japanese animation",
      "anime romance", "anime movie",
      "anime series", "cosplay"
    ],

    kecantikan: [
      "skincare", "skin care", "beauty",
      "makeup", "make up", "acne",
      "facial care", "face care", "skin",
      "sunscreen", "serum", "face mask",
      "lipstick", "haircare", "hair care",
      "moisturizer", "toner", "cosmetics",
      "beauty tips", "skin treatment"
    ],

    percintaan: [
      "love", "romance", "relationship",
      "boyfriend", "girlfriend", "partner",
      "dating", "marriage", "husband",
      "wife", "breakup", "heartbreak",
      "crush", "ex boyfriend", "ex girlfriend",
      "romantic", "love story", "couple"
    ],

    karier: [
      "career", "job", "jobs", "employment",
      "vacancy", "job vacancy", "recruitment",
      "interview", "resume", "cv",
      "salary", "profession", "employee",
      "business", "freelance", "work",
      "workplace", "career tips", "hiring",
      "company recruitment"
    ],

    pendidikan: [
      "education", "college", "university",
      "student", "scholarship", "school",
      "learning", "study", "academic",
      "thesis", "graduation", "exam",
      "education tips", "college admission"
    ],

    kesehatan: [
      "health", "women health", "women's health",
      "menstruation", "period", "menstrual",
      "pregnancy", "pregnant", "childbirth",
      "reproductive health", "nutrition",
      "vitamin", "diet", "sleep",
      "mental health", "stress", "exercise",
      "cramps", "breast health", "pms",
      "fitness", "healthy lifestyle",
      "wellness", "symptoms"
    ],

    pertemanan: [
      "friend", "friendship", "best friend",
      "bestie", "social circle", "social life",
      "chat", "communication", "toxic friendship",
      "loneliness", "conflict", "social relationship"
    ],

    fashion: [
      "fashion", "outfit", "clothing",
      "dress", "style", "hijab",
      "shoes", "bag", "accessories",
      "ootd", "fashion trends", "wardrobe",
      "fashion tips", "women clothing"
    ],

    film: [
      "film", "movie", "movies",
      "netflix", "cinema", "series",
      "tv series", "recommendation movies",
      "romance movie", "horror movie",
      "comedy movie", "action movie",
      "indonesian movie", "western movie",
      "movie review", "film review"
    ],

    hiburan: [
      "entertainment", "music", "song",
      "singer", "celebrity", "artist",
      "viral", "trending", "reality show",
      "album", "concert", "idol",
      "showbiz", "music industry"
    ],

    parenting: [
      "parenting", "child", "baby",
      "toddler", "motherhood", "mom",
      "family", "raising children",
      "child development", "childcare",
      "parenting tips", "pregnancy parenting"
    ],

    kuliner: [
      "recipe", "cooking", "food",
      "cuisine", "baking", "cake",
      "dessert", "drink", "beverage",
      "food recipe", "meal", "ingredients",
      "healthy food", "cooking tips"
    ]
  };

  // 7. Normalize text
  function normalisasi(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[-_]/g, " ")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 8. Read additional information from the current HTML page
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

  // 9. Collect article information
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

  // 10. Detect article topics using keyword scores
  function deteksiTopik(teks) {
    const text = normalisasi(teks);
    const hasil = {};

    Object.keys(topikKeywords).forEach(function (topik) {
      let skor = 0;

      topikKeywords[topik].forEach(function (keyword) {
        const kata = normalisasi(keyword);

        if (!kata) return;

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

  // 11. Identify the current article
  const currentArticle = validArticles.find(function (item) {
    const articlePath = new URL(
      item.safeLink,
      window.location.origin
    ).pathname.toLowerCase();

    return articlePath === currentPath;
  });

  const currentTitle = currentArticle
    ? currentArticle.judul
    : document.title;

  const currentText = [
    currentTitle,
    window.location.pathname,
    ambilInformasiHalaman()
  ].join(" ");

  const currentTopics = deteksiTopik(currentText);

  // 12. Calculate article relevance
  function relevanceScore(item) {
    const articleText = teksArtikel(item, false);
    const articleTopics = deteksiTopik(articleText);

    let score = 0;

    // Topic category matching
    Object.keys(currentTopics).forEach(function (topic) {
      if (articleTopics[topic]) {
        score += Math.min(
          currentTopics[topic],
          articleTopics[topic]
        ) * 5;
      }
    });

    // Shared title keywords
    const stopWords = [
      "the", "and", "for", "from", "with",
      "this", "that", "how", "what", "why",
      "you", "your", "are", "was", "were",
      "can", "will", "has", "have", "had",
      "all", "new", "best", "latest", "top",
      "about", "into", "their", "them",
      "woman", "women", "girl", "girls",
      "2026", "2027"
    ];

    const currentWords = normalisasi(currentTitle)
      .split(" ")
      .filter(function (word) {
        return word.length > 2 && !stopWords.includes(word);
      });

    const articleWords = normalisasi(item.judul)
      .split(" ")
      .filter(function (word) {
        return word.length > 2 && !stopWords.includes(word);
      });

    currentWords.forEach(function (word) {
      if (articleWords.includes(word)) {
        score += 2;
      }
    });

    // Folder matching
    const currentFolders = window.location.pathname
      .split("/")
      .filter(Boolean);

    const articleFolders = item.safeLink
      .toLowerCase()
      .split("/")
      .filter(Boolean);

    currentFolders.forEach(function (folder) {
      if (
        folder.length > 2 &&
        articleFolders.includes(folder.toLowerCase())
      ) {
        score += 5;
      }
    });

    return score;
  }

  // 13. Shuffle articles
  function shuffleArticles(list) {
    const result = [...list];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  // 14. Separate relevant and exploration articles
  const articlesWithScores = otherArticles.map(function (item) {
    return {
      item: item,
      score: relevanceScore(item)
    };
  });

  const relevantArticles = articlesWithScores
    .filter(function (item) {
      return item.score > 0;
    })
    .sort(function (a, b) {
      return b.score - a.score;
    });

  const explorationArticles = articlesWithScores.filter(function (item) {
    return item.score === 0;
  });

  // 15. Select relevant article candidates
  let relevantPool = [];

  if (relevantArticles.length > 0) {
    const highestScore = relevantArticles[0].score;

    const candidates = relevantArticles.filter(function (item) {
      return item.score >= highestScore - 2;
    });

    relevantPool = shuffleArticles(
      candidates.map(function (item) {
        return item.item;
      })
    );
  }

  // Select up to two relevant articles
  const relevantChoices = relevantPool.slice(0, 2);

  // Fill missing relevant slots if necessary
  if (relevantChoices.length < 2) {
    const remainingArticles = shuffleArticles(
      otherArticles.filter(function (item) {
        return !relevantChoices.includes(item);
      })
    );

    while (
      relevantChoices.length < 2 &&
      remainingArticles.length > 0
    ) {
      relevantChoices.push(remainingArticles.shift());
    }
  }

  // 16. Select one exploration article
  let explorationChoices = [];

  const explorationCandidates = shuffleArticles(
    explorationArticles.map(function (item) {
      return item.item;
    })
  );

  if (explorationCandidates.length > 0) {
    explorationChoices.push(explorationCandidates[0]);
  } else {
    const remaining = shuffleArticles(
      otherArticles.filter(function (item) {
        return !relevantChoices.includes(item);
      })
    );

    if (remaining.length > 0) {
      explorationChoices.push(remaining[0]);
    }
  }

  // 17. Combine recommendations: 2 relevant + 1 exploration
  const recommendations = [
    ...relevantChoices,
    ...explorationChoices
  ].slice(0, 3);

  if (recommendations.length === 0) return;

  // 18. Navigation arrow articles
  const leftArticle =
    relevantChoices[0] || recommendations[0];

  const rightArticle =
    explorationChoices[0] ||
    recommendations[1] ||
    recommendations[0];

  // 19. Create top navigation arrows
  if (!document.getElementById("artikel-panah-navigasi")) {
    const navigation = document.createElement("nav");
    navigation.id = "artikel-panah-navigasi";
    navigation.setAttribute("aria-label", "Article navigation");

    navigation.innerHTML = `
      <a class="panah-artikel panah-kiri"
         href="${escapeHTML(leftArticle.safeLink)}"
         aria-label="Read related article: ${escapeHTML(leftArticle.judul)}">
        <span class="panah-simbol" aria-hidden="true">←</span>
        <span class="panah-info">
          <span class="panah-label">READ NEXT</span>
          <span class="panah-judul">${escapeHTML(leftArticle.judul)}</span>
        </span>
      </a>

      <a class="panah-artikel panah-kanan"
         href="${escapeHTML(rightArticle.safeLink)}"
         aria-label="Explore another article: ${escapeHTML(rightArticle.judul)}">
        <span class="panah-info">
          <span class="panah-label">EXPLORE MORE</span>
          <span class="panah-judul">${escapeHTML(rightArticle.judul)}</span>
        </span>
        <span class="panah-simbol" aria-hidden="true">→</span>
      </a>
    `;

    // 20. Navigation styles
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

    // Find the best location for navigation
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
      topBar.insertAdjacentElement("afterend", navigation);
    } else if (articleContent && articleContent.parentNode) {
      articleContent.parentNode.insertBefore(
        navigation,
        articleContent
      );
    } else {
      document.body.insertBefore(
        navigation,
        document.body.firstChild
      );
    }
  }

  // 21. Create recommendation box
  const relatedBox = document.createElement("section");
  relatedBox.className = "artikel-terkait-wrapper";

  relatedBox.innerHTML = `
    <div class="artikel-terkait-box">
      <h3 class="artikel-terkait-title">
        💗 Recommended Reads for You
      </h3>

      <p class="artikel-terkait-desc">
        Discover more relevant stories and interesting articles on CewekPedia.
      </p>

      <div class="artikel-terkait-list">
        ${recommendations.map(function (item, index) {
          const label = index < 2 ? "♡" : "✦";

          return `
            <a class="artikel-terkait-item"
               href="${escapeHTML(item.safeLink)}">
              <span class="artikel-terkait-icon">${label}</span>
              <span class="artikel-terkait-text">
                ${escapeHTML(item.judul)}
              </span>
              <span class="artikel-terkait-arrow">›</span>
            </a>
          `;
        }).join("")}
      </div>

      <a class="artikel-terkait-more" href="/en/">
        Explore All Articles →
      </a>
    </div>
  `;

  // 22. Recommendation box styles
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

  // 23. Insert recommendations after article content
  const target =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.querySelector(".container");

  if (target) {
    target.appendChild(relatedBox);
  }
});
