const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const BASE_URL = "https://cewekpedia.com";
const ROOT_DIR = __dirname;
const OUTPUT_FILE = path.join(ROOT_DIR, "sitemap.xml");

// Halaman utama dan halaman informasi yang boleh masuk sitemap.
const ALLOWED_ROOT_PAGES = new Set([
  "index.html",
  "tentang.html",
  "saran.html",
  "privacy.html",
  "kontak.html"
]);

// Hanya bagian artikel yang dipindai secara otomatis.
// Skema CewekPedia:
// - artikel/       -> Indonesia
// - en/cdrama/ , en/kdrama/ , en/movies/ -> Inggris
// - ar/artikel/    -> Arab
const ARTICLE_DIR = "artikel";
const EN_DIR = "en";
const AR_DIR = "ar";

// File artikel yang bukan halaman publik.
const EXCLUDED_FILES = new Set([
  "template.html",
  "music-player.html",
  "shell.html",
  "home.html",
  "katalog.html"
]);

// Halaman formulir tidak dimasukkan.
function isFormPage(fileName) {
  return fileName.startsWith("kirim") &&
         fileName.endsWith(".html");
}

// Halaman detail dinamis tidak dimasukkan sebagai URL kosong.
function isDynamicDetailPage(fileName) {
  return fileName.endsWith("-detail.html");
}

// Folder teknis dan aset yang tidak perlu dipindai.
const EXCLUDED_DIRS = new Set([
  ".git",
  ".github",
  "node_modules",
  "images",
  "data"
]);

// Mencari file HTML di folder artikel.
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

// Mengambil tanggal commit terakhir dari Git.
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

// Mengubah lokasi file menjadi URL website.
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

// Escape karakter khusus XML.
function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Mencari kunci artikel yang sama di 3 bahasa.
// Contoh kunci yang sama:
// - artikel/cdrama/xxx.html
// - en/cdrama/xxx.html
// - ar/artikel/cdrama/xxx.html
// Kuncinya sama-sama: cdrama/xxx.html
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

  return { key: pathPart, lang };
}

// Mengambil halaman root yang diizinkan.
const rootFiles = [];

for (const fileName of ALLOWED_ROOT_PAGES) {
  const filePath = path.join(ROOT_DIR, fileName);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    rootFiles.push(filePath);
  }
}

// Mengambil artikel secara otomatis.
// Indonesia + Inggris + Arab.
const articlePath = path.join(ROOT_DIR, ARTICLE_DIR);
const articleFiles = findHtmlFiles(articlePath);

const enPath = path.join(ROOT_DIR, EN_DIR);
const enFiles = findHtmlFiles(enPath);

const arPath = path.join(ROOT_DIR, AR_DIR);
const arFiles = findHtmlFiles(arPath);

// Gabungkan file yang boleh diproses.
const candidateFiles = [
  ...rootFiles,
  ...articleFiles,
  ...enFiles,
  ...arFiles
];

const urls = [];

for (const filePath of candidateFiles) {
  const fileName = path.basename(filePath).toLowerCase();

  if (EXCLUDED_FILES.has(fileName)) {
    continue;
  }

  if (isFormPage(fileName)) {
    continue;
  }

  if (isDynamicDetailPage(fileName)) {
    continue;
  }

  const url = fileToUrl(filePath);
  const lastModified = getLastModified(filePath);

  urls.push({
    url,
    lastModified
  });
}

// Hilangkan URL duplikat dan urutkan.
const uniqueUrls = Array.from(
  new Map(urls.map(item => [item.url, item])).values()
).sort((a, b) => a.url.localeCompare(b.url));

const urlSet = new Set(uniqueUrls.map(item => item.url));

// Membuat XML sitemap.
let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';

for (const item of uniqueUrls) {
  sitemap += "  <url>\n";
  sitemap += `    <loc>${escapeXml(item.url)}</loc>\n`;

  // Hreflang hanya kalau versi bahasa lain beneran ada.
  const info = getKeyAndLang(item.url);

  if (info) {
    const candidates = [
      { url: `${BASE_URL}/artikel/${info.key}`, lang: "id" },
      { url: `${BASE_URL}/en/${info.key}`, lang: "en" },
      { url: `${BASE_URL}/ar/artikel/${info.key}`, lang: "ar" },
      { url: `${BASE_URL}/en/artikel/${info.key}`, lang: "en" },
      { url: `${BASE_URL}/ar/${info.key}`, lang: "ar" }
    ];

    const allLangs = [{ url: item.url, lang: info.lang }];
    const seenLang = new Set([info.lang]);

    for (const c of candidates) {
      if (c.url === item.url) {
        continue;
      }
      if (!urlSet.has(c.url)) {
        continue;
      }
      if (seenLang.has(c.lang)) {
        continue;
      }
      seenLang.add(c.lang);
      allLangs.push(c);
    }

    for (const alt of allLangs) {
      sitemap += `    <xhtml:link rel="alternate" hreflang="${alt.lang}" href="${escapeXml(alt.url)}" />\n`;
    }

    const idVersion = allLangs.find(a => a.lang === "id");
    if (idVersion) {
      sitemap += `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(idVersion.url)}" />\n`;
    }
  }

  if (item.lastModified) {
    sitemap += `    <lastmod>${escapeXml(item.lastModified)}</lastmod>\n`;
  }

  sitemap += "  </url>\n";
}

sitemap += "</urlset>\n";

// Simpan sitemap.xml.
fs.writeFileSync(OUTPUT_FILE, sitemap, "utf8");

console.log("=================================");
console.log("Sitemap CewekPedia berhasil dibuat.");
console.log(`Jumlah URL: ${uniqueUrls.length}`);
console.log("File: sitemap.xml");
console.log("Domain: " + BASE_URL);
console.log("=================================");
