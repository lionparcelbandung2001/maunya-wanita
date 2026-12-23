
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const BASE_URL = "https://cewekpedia.com";
const ROOT_DIR = __dirname;

// ========================================
// KONFIGURASI OUTPUT SITEMAP
// ========================================

const OUTPUT_FILES = {
  id: path.join(ROOT_DIR, "sitemap.xml"),
  en: path.join(ROOT_DIR, "sitemap-en.xml"),
  ar: path.join(ROOT_DIR, "sitemap-ar.xml"),
  index: path.join(ROOT_DIR, "sitemap-index.xml")
};

// ========================================
// KONFIGURASI FOLDER
// ========================================

const ALLOWED_ROOT_PAGES = new Set([
  "index.html",
  "tentang.html",
  "saran.html",
  "privacy.html",
  "kontak.html"
]);

const ARTICLE_DIR = "artikel";
const EN_DIR = "en";
const AR_DIR = "ar";

// File yang tidak boleh masuk sitemap.
const EXCLUDED_FILES = new Set([
  "template.html",
  "music-player.html",
  "shell.html",
  "home.html",
  "katalog.html"
]);

const EXCLUDED_DIRS = new Set([
  ".git",
  ".github",
  "node_modules",
  "images",
  "data"
]);

// ========================================
// VALIDASI HALAMAN
// ========================================

function isFormPage(fileName) {
  return fileName.startsWith("kirim") &&
         fileName.endsWith(".html");
}

function isDynamicDetailPage(fileName) {
  return fileName.endsWith("-detail.html");
}

// ========================================
// MEMINDAI FILE HTML
// ========================================

function findHtmlFiles(dir) {
  const results = [];

  if (!fs.existsSync(dir)) {
    return results;
  }

  const entries = fs.readdirSync(dir, {
    withFileTypes: true
  });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        results.push(...findHtmlFiles(fullPath));
      }

      continue;
    }

    if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".html")
    ) {
      results.push(fullPath);
    }
  }

  return results;
}

// ========================================
// LAST MODIFIED BERDASARKAN GIT
// ========================================

function getLastModified(filePath) {
  try {
    const relativePath = path
      .relative(ROOT_DIR, filePath)
      .split(path.sep)
      .join("/");

    const date = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", relativePath],
      {
        cwd: ROOT_DIR,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      }
    ).trim();

    return date || null;
  } catch {
    return null;
  }
}

// ========================================
// FILE PATH MENJADI URL
// ========================================

function fileToUrl(filePath) {
  const relative = path
    .relative(ROOT_DIR, filePath)
    .split(path.sep)
    .join("/");

  if (relative === "index.html") {
    return `${BASE_URL}/`;
  }

  if (relative.endsWith("/index.html")) {
    const folder = relative.slice(
      0,
      -"/index.html".length
    );

    return `${BASE_URL}/${folder}/`;
  }

  return `${BASE_URL}/${relative}`;
}

// ========================================
// ESCAPE XML
// ========================================

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ========================================
// IDENTIFIKASI BAHASA
// ========================================

function getKeyAndLang(url) {
  let pathPart = url.replace(BASE_URL + "/", "");
  let lang = "id";

  if (pathPart.startsWith("en/artikel/")) {
    lang = "en";
    pathPart = pathPart.slice("en/artikel/".length);
  } else if (pathPart.startsWith("ar/artikel/")) {
    lang = "ar";
    pathPart = pathPart.slice("ar/artikel/".length);
  } else if (pathPart.startsWith("en/")) {
    lang = "en";
    pathPart = pathPart.slice("en/".length);
  } else if (pathPart.startsWith("ar/")) {
    lang = "ar";
    pathPart = pathPart.slice("ar/".length);
  } else if (pathPart.startsWith("artikel/")) {
    lang = "id";
    pathPart = pathPart.slice("artikel/".length);
  } else {
    return null;
  }

  return {
    key: pathPart,
    lang
  };
}

// ========================================
// PENGUMPULAN ROOT INDONESIA
// ========================================

function collectRootFiles() {
  const results = [];

  for (const fileName of ALLOWED_ROOT_PAGES) {
    const filePath = path.join(ROOT_DIR, fileName);

    if (
      fs.existsSync(filePath) &&
      fs.statSync(filePath).isFile()
    ) {
      results.push(filePath);
    }
  }

  return results;
}

// ========================================
// FILTER DAN KUMPULKAN URL
// ========================================

function collectUrls(files) {
  const urls = [];

  for (const filePath of files) {
    const fileName = path.basename(filePath).toLowerCase();

    if (EXCLUDED_FILES.has(fileName)) continue;
    if (isFormPage(fileName)) continue;
    if (isDynamicDetailPage(fileName)) continue;

    urls.push({
      url: fileToUrl(filePath),
      lastModified: getLastModified(filePath)
    });
  }

  return Array.from(
    new Map(urls.map(item => [item.url, item])).values()
  ).sort((a, b) => a.url.localeCompare(b.url));
}

// ========================================
// PENGUMPULAN URL PER BAHASA
// ========================================

function collectAllLanguages() {
  const idFiles = [
    ...collectRootFiles(),
    ...findHtmlFiles(path.join(ROOT_DIR, ARTICLE_DIR))
  ];

  const enFiles = findHtmlFiles(
    path.join(ROOT_DIR, EN_DIR)
  );

  const arFiles = findHtmlFiles(
    path.join(ROOT_DIR, AR_DIR)
  );

  return {
    id: collectUrls(idFiles),
    en: collectUrls(enFiles),
    ar: collectUrls(arFiles)
  };
}

// ========================================
// MEMBUAT HREFLANG
// ========================================

function getLanguageAlternates(item, allUrlSet) {
  const info = getKeyAndLang(item.url);

  if (!info) return [];

  const candidates = [
    { url: `${BASE_URL}/artikel/${info.key}`, lang: "id" },
    { url: `${BASE_URL}/en/${info.key}`, lang: "en" },
    { url: `${BASE_URL}/ar/artikel/${info.key}`, lang: "ar" },
    { url: `${BASE_URL}/en/artikel/${info.key}`, lang: "en" },
    { url: `${BASE_URL}/ar/${info.key}`, lang: "ar" }
  ];

  const allLangs = [
    { url: item.url, lang: info.lang }
  ];

  const seenLang = new Set([info.lang]);

  for (const candidate of candidates) {
    if (candidate.url === item.url) continue;
    if (!allUrlSet.has(candidate.url)) continue;
    if (seenLang.has(candidate.lang)) continue;

    seenLang.add(candidate.lang);
    allLangs.push(candidate);
  }

  const idVersion = allLangs.find(
    item => item.lang === "id"
  );

  if (idVersion) {
    allLangs.push({
      url: idVersion.url,
      lang: "x-default"
    });
  }

  return allLangs;
}

// ========================================
// MEMBUAT XML URLSET
// ========================================

function generateUrlset(items, allUrlSet) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';

  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';

  for (const item of items) {
    xml += "  <url>\n";
    xml += `    <loc>${escapeXml(item.url)}</loc>\n`;

    const alternates = getLanguageAlternates(
      item,
      allUrlSet
    );

    for (const alt of alternates) {
      xml += `    <xhtml:link rel="alternate" hreflang="${alt.lang}" href="${escapeXml(alt.url)}" />\n`;
    }

    if (item.lastModified) {
      xml += `    <lastmod>${escapeXml(item.lastModified)}</lastmod>\n`;
    }

    xml += "  </url>\n";
  }

  xml += "</urlset>\n";

  return xml;
}

// ========================================
// MEMBUAT SITEMAP INDUK
// ========================================

function generateSitemapIndex() {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';

  xml += '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  const sitemapFiles = [
    "sitemap.xml",
    "sitemap-en.xml",
    "sitemap-ar.xml"
  ];

  for (const fileName of sitemapFiles) {
    xml += "  <sitemap>\n";
    xml += `    <loc>${BASE_URL}/${fileName}</loc>\n`;
    xml += "  </sitemap>\n";
  }

  xml += "</sitemapindex>\n";

  return xml;
}

// ========================================
// JALANKAN GENERATOR
// ========================================

function main() {
  console.log("Memulai pembuatan sitemap CewekPedia...");

  const languages = collectAllLanguages();

  // Pengamanan agar sitemap lama tidak tertimpa
  // jika folder atau hasil Indonesia tidak tersedia.
  if (!fs.existsSync(path.join(ROOT_DIR, ARTICLE_DIR))) {
    throw new Error(
      "Folder artikel/ tidak ditemukan. Sitemap tidak dibuat."
    );
  }

  if (languages.id.length === 0) {
    throw new Error(
      "URL Indonesia kosong. Sitemap lama tidak ditimpa."
    );
  }

  const allItems = [
    ...languages.id,
    ...languages.en,
    ...languages.ar
  ];

  const allUrlSet = new Set(
    allItems.map(item => item.url)
  );

  const sitemapResults = [
    {
      file: OUTPUT_FILES.id,
      content: generateUrlset(languages.id, allUrlSet),
      count: languages.id.length,
      language: "Indonesia"
    },
    {
      file: OUTPUT_FILES.en,
      content: generateUrlset(languages.en, allUrlSet),
      count: languages.en.length,
      language: "English"
    },
    {
      file: OUTPUT_FILES.ar,
      content: generateUrlset(languages.ar, allUrlSet),
      count: languages.ar.length,
      language: "Arabic"
    },
    {
      file: OUTPUT_FILES.index,
      content: generateSitemapIndex(),
      count: 3,
      language: "Sitemap Index"
    }
  ];

  // Semua hasil dibuat di memori dahulu.
  // Baru disimpan setelah seluruh proses berhasil.
  for (const result of sitemapResults) {
    fs.writeFileSync(
      result.file,
      result.content,
      "utf8"
    );
  }

  console.log("=================================");
  console.log("SITEMAP CEWEKPEDIA BERHASIL DIBUAT");
  console.log("=================================");

  for (const result of sitemapResults) {
    console.log(
      `${result.language}: ${result.count} URL/item`
    );

    console.log(
      `File: ${path.basename(result.file)}`
    );
  }

  console.log("=================================");
  console.log("Domain: " + BASE_URL);
  console.log("=================================");
}

try {
  main();
} catch (error) {
  console.error("GAGAL MEMBUAT SITEMAP:");
  console.error(error.message);
  process.exit(1);
}
