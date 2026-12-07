#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const siteRoot = path.resolve(__dirname, "..");
const dataPath = path.join(__dirname, "data", "metals.json");
const contentIndexPath = path.join(siteRoot, "assets", "content-index.js");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const imageCaptions = {
  "Gold.html": {
    file: "Metal-Gold-Nugget.jpg",
    alt: {en:"Gold nugget",pl:"Samorodek złota",la:"Aurum nativum"},
    caption: {en:"Gold nugget — Stephan Tournay, CC BY-SA 4.0, via Wikimedia Commons",pl:"Samorodek złota — Stephan Tournay, CC BY-SA 4.0, Wikimedia Commons",la:"Aurum nativum — Stephan Tournay, CC BY-SA 4.0, Wikimedia Commons"},
    source: "https://commons.wikimedia.org/wiki/File:Gold_Nugget.jpg"
  },
  "Electrum.html": {
    file: "Metal-Electrum-Specimen.jpg",
    alt: {en:"Metallic electrum specimen",pl:"Okaz elektrum metalicznego",la:"Exemplum electri metallici"},
    caption: {en:"Metallic electrum specimen — James St. John, CC BY 2.0, via Wikimedia Commons",pl:"Okaz elektrum metalicznego — James St. John, CC BY 2.0, Wikimedia Commons",la:"Exemplum electri metallici — James St. John, CC BY 2.0, Wikimedia Commons"},
    source: "https://commons.wikimedia.org/wiki/File:Electrum_%28Washington_State%2C_USA%29_1_%2817108863329%29.jpg"
  },
  "Iron.html": {
    file: "Metal-Iron-Meteorite.jpg",
    alt: {en:"Iron meteorite",pl:"Meteoryt żelazny",la:"Meteoritum ferreum"},
    caption: {en:"Iron meteorite — Jurii, CC BY 3.0, via Wikimedia Commons",pl:"Meteoryt żelazny — Jurii, CC BY 3.0, Wikimedia Commons",la:"Meteoritum ferreum — Jurii, CC BY 3.0, Wikimedia Commons"},
    source: "https://commons.wikimedia.org/wiki/File:Iron-meteorite.jpg"
  },
  "Silver.html": {
    file: "Metal-Native-Silver.jpg",
    alt: {en:"Native silver",pl:"Srebro rodzime",la:"Argentum nativum"},
    caption: {en:"Native silver — Darla Sondrol / GeoDIL 852, CC0, via Wikimedia Commons",pl:"Srebro rodzime — Darla Sondrol / GeoDIL 852, CC0, Wikimedia Commons",la:"Argentum nativum — Darla Sondrol / GeoDIL 852, CC0, Wikimedia Commons"},
    source: "https://commons.wikimedia.org/wiki/File:Native_silver_%28GeoDIL_number_-_852%29.jpg"
  },
  "Steel.html": {
    file: "Metal-Steel-Bars.jpg",
    alt: {en:"Steel bars",pl:"Stalowe pręty",la:"Vectes chalybis"},
    caption: {en:"Steel bars — Fornax, CC BY-SA 3.0, via Wikimedia Commons",pl:"Stalowe pręty — Fornax, CC BY-SA 3.0, Wikimedia Commons",la:"Vectes chalybis — Fornax, CC BY-SA 3.0, Wikimedia Commons"},
    source: "https://commons.wikimedia.org/wiki/File:StahlstangenW.jpg"
  }
};

const words = {
  en: {
    home: "Home", gems: "Gems", powers: "Powers", locations: "Locations",
    sources: "Sources", metals: "Metals", randomArticle: "Open random article",
    randomGem: "Open random gem", language: "Language", searchLabel: "Search the encyclopedia",
    search: "Search gems, metals, powers, places, and sources…", discover: "DISCOVER",
    contents: "On this page", generic: "Generic", sourceLink: "Open the cited text",
    footer: "Created by Adrian Skoczkowski 2026, Contact at: <a href=\"mailto:pajakiyt@gmail.com\">pajakiyt@gmail.com</a>"
  },
  pl: {
    home: "Strona główna", gems: "Klejnoty", powers: "Moce", locations: "Miejsca",
    sources: "Źródła", metals: "Metale", randomArticle: "Otwórz losowy artykuł",
    randomGem: "Otwórz losowy klejnot", language: "Język", searchLabel: "Przeszukaj encyklopedię",
    search: "Szukaj klejnotów, metali, mocy, miejsc i źródeł…", discover: "ODKRYWAJ",
    contents: "Na tej stronie", generic: "Opis ogólny", sourceLink: "Otwórz cytowany tekst",
    footer: "Utworzono: Adrian Skoczkowski 2026, Kontakt pod adresem: <a href=\"mailto:pajakiyt@gmail.com\">pajakiyt@gmail.com</a>"
  },
  la: {
    home: "Domus", gems: "Gemmae", powers: "Vires", locations: "Loca",
    sources: "Fontes", metals: "Metalla", randomArticle: "Articulum fortuitum aperi",
    randomGem: "Gemmam fortuitam aperi", language: "Lingua", searchLabel: "Quaere in encyclopaedia",
    search: "Quaere gemmas, metalla, vires, loca et fontes…", discover: "INVESTIGA",
    contents: "In hac pagina", generic: "Generatim", sourceLink: "Textum fontis lege",
    footer: "Gemcyclopedia · 2026"
  }
};

const esc = value => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const homeHref = locale => locale === "en" ? "../en/index.html" : "../index.html";
const rootHref = locale => "../";

function header(locale) {
  const t = words[locale];
  const home = homeHref(locale);
  const options = locale === "pl"
    ? '<option value="en">English · EN</option><option selected="selected" value="pl">Polski · PL</option>'
    : '<option selected="selected" value="en">English · EN</option><option value="pl">Polski · PL</option>';
  return '<header class="topbar"><button aria-expanded="false" aria-label="Open navigation" class="mobile-nav-toggle" id="mobile-nav-toggle">☰</button>' +
    '<a class="brand" href="' + home + '"><strong>' + esc(locale === "pl" ? "Gemcyklopedia" : "Gemcyclopedia") + '</strong></a>' +
    '<div class="search-wrap"><label class="sr-only" for="site-search">' + esc(t.searchLabel) + '</label><input autocomplete="off" id="site-search" placeholder="' + esc(t.search) + '" type="search"/><kbd>⌘ K</kbd><div class="search-results" id="search-results" role="listbox"></div></div>' +
    '<div class="top-actions"><button aria-label="Switch light and dark appearance" class="theme-toggle" id="theme-toggle" title="Switch light and dark appearance" type="button">◐</button><label class="language-select"><span>' + esc(t.language) + '</span><select aria-label="' + esc(t.language) + '" id="language-select">' + options + '</select></label></div></header>' +
    '<div class="page-shell"><aside class="left-rail" id="left-rail"><div class="rail-label">' + esc(t.discover) + '</div><nav class="primary-nav">' +
    '<a class="home-link" href="' + home + '">' + esc(t.home) + '</a><a href="' + rootHref(locale) + 'Gems/index.html">' + esc(t.gems) + '</a><a href="' + rootHref(locale) + 'Powers/Browse.html">' + esc(t.powers) + '</a><a href="' + rootHref(locale) + 'Locations/Browse.html">' + esc(t.locations) + '</a><a href="index.html">' + esc(t.metals) + '</a><a href="' + rootHref(locale) + 'Texts/index.html">' + esc(t.sources) + '</a></nav><div class="rail-divider"></div><button class="rail-action" id="random-article">' + esc(t.randomArticle) + '</button><button class="rail-action" id="random-gem">' + esc(t.randomGem) + '</button></aside>';
}

function renderArticle(article, locale) {
  const page = article.locales[locale];
  const t = words[locale];
  const home = homeHref(locale);
  const siteBase = locale === "en" ? ".." : "../..";
  const assetRoot = siteBase + "/assets/";
  const title = page.title;
  const sourceRows = page.sources.map((source, i) => {
    const n = i + 1;
    return '<h3 id="source-' + n + '">' + n + '. ' + esc(source.title) + '</h3><p><a href="' + source.href + '">' + esc(source.label || t.sourceLink) + '</a></p>' +
      (source.quote ? '<blockquote><p>' + esc(source.quote) + '</p></blockquote>' : '');
  }).join("\n");
  const rows = page.rows.map(row => '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + row[1] + '</td></tr>').join("");
  const sections = page.sections.map(section => '<h3 id="' + esc(section.id) + '">' + esc(section.title) + '</h3><p>' + section.html + '</p>').join("\n");
  const toc = '<a class="toc-level-2" href="#overview">' + esc(title) + '</a><a class="toc-level-2" href="#generic">' + esc(t.generic) + '</a>' +
    page.sections.map(section => '<a class="toc-level-3" href="#' + esc(section.id) + '">' + esc(section.title) + '</a>').join("") +
    '<a class="toc-level-2" href="#sources">' + esc(locale === "pl" ? "Źródła" : locale === "la" ? "Fontes" : "Sources") + '</a>' +
    page.sources.map((source, i) => '<a class="toc-level-3" href="#source-' + (i + 1) + '">' + (i + 1) + '. ' + esc(source.title) + '</a>').join("");
  const imageData = page.image || (imageCaptions[article.file] && {
    file: imageCaptions[article.file].file,
    alt: imageCaptions[article.file].alt[locale],
    caption: imageCaptions[article.file].caption[locale],
    source: imageCaptions[article.file].source
  });
  const imageRoot = locale === "en" ? "../Images/" : "../../Images/";
  const image = imageData && imageData.file
    ? '<div class="infobox-image"><figure class="embedded-image"><img alt="' + esc(imageData.alt || title) + '" loading="lazy" src="' + imageRoot + imageData.file.split("/").map(encodeURIComponent).join("/") + '"/></figure><p><em>' + (imageData.source ? '<a href="' + esc(imageData.source) + '" target="_blank" rel="noopener noreferrer">' : '') + esc(imageData.caption || (locale === "la" ? "Fons imaginis" : locale === "pl" ? "Źródło ilustracji" : "Image source")) + (imageData.source ? "</a>" : "") + '.</em></p></div>'
    : "";
  const pageType = page.pageType || (locale === "pl" ? "Metal" : locale === "la" ? "Metallum" : "Metal");
  const titleText = title + " · Gemcyclopedia";
  const body = '<!DOCTYPE html>\n<html data-locale="' + locale + '" data-theme="dark" lang="' + locale + '"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="dark light"/><meta name="description" content="' + esc(page.summary) + '"/><title>' + esc(titleText) + '</title><link rel="icon" type="image/svg+xml" href="' + assetRoot + 'gem-mark.svg"/><link rel="stylesheet" href="' + assetRoot + 'site.css?v=3"/><script defer src="' + assetRoot + 'content-index.js?v=6"></script><script defer src="' + assetRoot + 'site.js?v=6"></script></head>' +
    '<body class="content-page" data-current-page="Metals/' + article.file.replace(/\.html$/i, "") + '" data-site-base="' + siteBase + '">' + header(locale) +
    '<main class="main-column" id="main-content"><div class="breadcrumbs"><a href="' + home + '">' + esc(t.home) + '</a><span>/</span><a href="index.html">' + esc(t.metals) + '</a><span>/</span><span>' + esc(title) + '</span></div><div class="article-toolbar"><span class="page-type">' + esc(pageType) + '</span></div>' +
    '<article class="article-content" data-page-title="' + esc(title) + '"><div class="article-heading"><div><h1>' + esc(title) + '</h1></div></div><aside class="article-infobox"><h2 id="overview">' + esc(title) + '</h2>' + image + '<div class="infobox-table"><table class="overview-table"><tbody>' + rows + '</tbody></table></div></aside>' +
    '<div class="article-text"><p>' + page.summary + '</p><h2 id="generic">' + esc(t.generic) + '</h2>' + sections + '<h2 id="sources">' + esc(locale === "pl" ? "Źródła" : locale === "la" ? "Fontes" : "Sources") + '</h2>' + sourceRows + '</div></article>' +
    '<footer class="site-footer"><span>' + words[locale].footer + '</span><a href="' + home + '">Gemcyclopedia</a></footer></main><aside class="right-rail"><div class="rail-card"><h2>' + esc(t.contents) + '</h2><nav class="toc">' + toc + '</nav></div></aside></div></body></html>';
  return body;
}

function renderIndex(locale) {
  const index = data.indexes[locale];
  const t = words[locale];
  const home = homeHref(locale);
  const siteBase = locale === "en" ? ".." : "../..";
  const assetRoot = siteBase + "/assets/";
  const title = index.title;
  const cards = index.cards.map(card => {
    const page = data.articles.find(article => article.locales[locale].title === card[0]);
    const file = page ? page.file : data.articles.find(article => article.locales.en.title === ({ "Elektrum":"Electrum", "Złoto":"Gold", "Żelazo":"Iron", "Srebro":"Silver", "Aurum":"Gold", "Ferrum":"Iron", "Argentum":"Silver" }[card[0]] || card[0]))?.file;
    return '<a class="index-card" href="' + esc(file || "#") + '"><span class="index-card-title">' + esc(card[0]) + '</span><span class="index-card-summary">' + esc(card[1]) + '</span></a>';
  }).join("");
  const pageType = locale === "pl" ? "Indeks metali" : locale === "la" ? "Index metallorum" : "Metal index";
  return '<!DOCTYPE html>\n<html data-locale="' + locale + '" data-theme="dark" lang="' + locale + '"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="dark light"/><meta name="description" content="' + esc(index.description) + '"/><title>' + esc(title + " · Gemcyclopedia") + '</title><link rel="icon" type="image/svg+xml" href="' + assetRoot + 'gem-mark.svg"/><link rel="stylesheet" href="' + assetRoot + 'site.css?v=3"/><script defer src="' + assetRoot + 'content-index.js?v=6"></script><script defer src="' + assetRoot + 'site.js?v=6"></script></head>' +
    '<body class="content-page" data-current-page="__metals_browse__" data-site-base="' + siteBase + '">' + header(locale) + '<main class="main-column" id="main-content"><div class="breadcrumbs"><a href="' + home + '">' + esc(t.home) + '</a><span>/</span><span>' + esc(title) + '</span></div><div class="article-toolbar"><span class="page-type">' + esc(pageType) + '</span></div><section class="index-intro"><p class="eyebrow">' + esc(index.eyebrow) + '</p><h1>' + esc(title) + '</h1><p>' + esc(index.intro) + '</p></section><section class="alpha-group"><div class="index-grid">' + cards + '</div></section><footer class="site-footer"><span>' + words[locale].footer + '</span><a href="' + home + '">Gemcyclopedia</a></footer></main></div></body></html>';
}

function htmlText(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_match, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function articleFieldsFromHtml(relativePath) {
  const html = fs.readFileSync(path.join(siteRoot, relativePath), "utf8");
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] || html;
  const title = htmlText(article.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "");
  const description = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1]
    || html.match(/<meta\b[^>]*content="([^"]*)"[^>]*name="description"/i)?.[1]
    || "";
  const text = htmlText(article);
  return { title, description: htmlText(description), searchText: text, wordCount: (text.match(/\S+/g) || []).length };
}

function registerMetalSearchData() {
  const source = fs.readFileSync(contentIndexPath, "utf8");
  const match = source.match(/^window\.GEMCYCLOPEDIA_DATA\s*=\s*([\s\S]*);\s*$/);
  if (!match) throw new Error("Cannot parse assets/content-index.js");
  const siteData = JSON.parse(match[1]);
  const byId = new Map(siteData.pages.map((page) => [page.id, page]));
  siteData.pageLocales ||= {};
  siteData.aliases ||= {};
  siteData.ui ||= {};
  siteData.ui.en ||= {};
  siteData.ui.pl ||= {};
  siteData.ui.la ||= {};
  siteData.ui.en.metals = "Metals";
  siteData.ui.pl.metals = "Metale";
  siteData.ui.la.metals = "Metalla";
  siteData.ui.en.search = "Search gems, metals, powers, places, and sources…";
  siteData.ui.pl.search = "Szukaj klejnotów, metali, mocy, miejsc i źródeł…";
  siteData.ui.la.search = "Quaere gemmas, metalla, vires, loca et fontes…";
  siteData.pageLocales.__metals_browse__ = {
    en: "Metals/index.html",
    pl: "pl/Metals/index.html",
    la: "la/Metals/index.html",
  };

  const normalize = (value) => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  for (const article of data.articles) {
    const id = `Metals/${article.file.replace(/\.html$/i, "")}`;
    const fields = Object.fromEntries(["en", "pl", "la"].map((locale) => {
      const relativePath = locale === "en" ? `Metals/${article.file}` : `${locale}/Metals/${article.file}`;
      return [locale, articleFieldsFromHtml(relativePath)];
    }));
    const names = new Set();
    for (const locale of ["en", "pl", "la"]) {
      names.add(fields[locale].title);
      const nameRow = article.locales[locale].rows.find(([label]) => ["Names", "Nazwy", "Nomina"].includes(label));
      if (nameRow) {
        for (const name of htmlText(nameRow[1]).replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]/g, "").split(/[;,]/).map((part) => part.trim().replace(/\.$/, "")).filter(Boolean)) names.add(name);
      }
    }
    const english = fields.en;
    const page = byId.get(id) || { id, href: `Metals/${article.file}`, category: "metal" };
    page.href = `Metals/${article.file}`;
    page.title = english.title;
    page.category = "metal";
    page.description = english.description;
    page.searchText = english.searchText;
    page.wordCount = english.wordCount;
    page.searchNames = [...names];
    page.plTitle = fields.pl.title;
    page.plDescription = fields.pl.description;
    page.plSearchText = fields.pl.searchText;
    page.laTitle = fields.la.title;
    page.laDescription = fields.la.description;
    page.laSearchText = fields.la.searchText;
    if (!byId.has(id)) {
      siteData.pages.push(page);
      byId.set(id, page);
    }
    siteData.pageLocales[id] = {
      en: `Metals/${article.file}`,
      pl: `pl/Metals/${article.file}`,
      la: `la/Metals/${article.file}`,
    };
    for (const name of names) {
      const key = normalize(name);
      if (!key || ["electrum", "elektrum"].includes(key)) continue;
      if (!siteData.aliases[key]) siteData.aliases[key] = id;
    }
  }
  // Electrum remains an alternate name for Amber, while the metal's exact title
  // is independently indexed above and therefore ranks first in every locale.
  siteData.aliases.electrum = "Gems/Amber";
  siteData.aliases.elektrum = "Gems/Amber";
  delete siteData.aliases.magn;

  for (const [id, routes] of Object.entries({
    "Gems/Amber": { en: "Gems/Amber.html", pl: "pl/Gems/Amber.html", la: "la/Gems/Amber.html" },
    "Gems/Magnet": { en: "Gems/Magnet.html", pl: "pl/Gems/Magnet.html", la: "la/Gems/Magnet.html" },
    "Gems/Emery": { en: "Gems/Emery.html", pl: "pl/Gems/Emery.html", la: "la/Gems/Emery.html" },
    "Gems/Pyrope": { en: "Gems/Pyrope.html", pl: "pl/Gems/Pyrope.html", la: "la/Gems/Pyrope.html" },
  })) {
    const page = byId.get(id);
    if (!page) continue;
    for (const locale of ["en", "pl", "la"]) {
      if (!fs.existsSync(path.join(siteRoot, routes[locale]))) continue;
      const fields = articleFieldsFromHtml(routes[locale]);
      if (locale === "en") {
        page.title = fields.title;
        page.description = fields.description;
        page.searchText = fields.searchText;
        page.wordCount = fields.wordCount;
      } else {
        const prefix = locale === "pl" ? "pl" : "la";
        page[`${prefix}Title`] = fields.title;
        page[`${prefix}Description`] = fields.description;
        page[`${prefix}SearchText`] = fields.searchText;
      }
    }
  }
  fs.writeFileSync(contentIndexPath, `window.GEMCYCLOPEDIA_DATA =${JSON.stringify(siteData)};\n`, "utf8");
}

for (const article of data.articles) {
  for (const locale of ["en", "pl", "la"]) {
    const directory = locale === "en" ? "Metals" : path.join(locale, "Metals");
    const output = path.join(siteRoot, directory, article.file);
    fs.writeFileSync(output, renderArticle(article, locale), "utf8");
  }
}
for (const locale of ["en", "pl", "la"]) {
  const directory = locale === "en" ? "Metals" : path.join(locale, "Metals");
  fs.writeFileSync(path.join(siteRoot, directory, "index.html"), renderIndex(locale), "utf8");
}
registerMetalSearchData();
console.log("Built 5 metal articles in English, Polish, and Latin, plus three Metals indexes.");
