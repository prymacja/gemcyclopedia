#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const siteRoot = path.resolve(__dirname, "..");
const dataPath = path.join(__dirname, "data", "metals.json");
const contentIndexPath = path.join(siteRoot, "assets", "content-index.js");
function currentAssetVersion(assetName, fallback) {
  let version = fallback;
  const escaped = assetName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`${escaped}\\?v=([0-9]+)`, "g");
  for (const relativeDir of ["Texts", path.join("pl", "Texts"), path.join("la", "Texts")]) {
    const directory = path.join(siteRoot, relativeDir);
    if (!fs.existsSync(directory)) continue;
    for (const file of fs.readdirSync(directory).filter((name) => name.toLowerCase().endsWith(".html"))) {
      const source = fs.readFileSync(path.join(directory, file), "utf8");
      pattern.lastIndex = 0;
      for (const match of source.matchAll(pattern)) version = Math.max(version, Number(match[1]));
    }
  }
  return version;
}
const contentIndexVersion = currentAssetVersion("content-index.js", 13);
const siteJsVersion = currentAssetVersion("site.js", 13);
const siteCssVersion = currentAssetVersion("site.css", 7);
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const imageCaptions = {
  "Gold.html": {
    file: "Metal-Gold-Nugget.jpg",
    alt: {en:"Gold nugget",pl:"Samorodek złota",la:"Aurum nativum"},
    caption: {en:"Gold nugget",pl:"Samorodek złota",la:"Aurum nativum"},
    source: "https://commons.wikimedia.org/wiki/File:Gold_Nugget.jpg"
  },
  "Electrum.html": {
    file: "Metal-Electrum-Specimen.jpg",
    alt: {en:"Metallic electrum specimen",pl:"Okaz elektrum metalicznego",la:"Exemplum electri metallici"},
    caption: {en:"Metallic electrum specimen",pl:"Okaz elektrum metalicznego",la:"Exemplum electri metallici"},
    source: "https://commons.wikimedia.org/wiki/File:Electrum_%28Washington_State%2C_USA%29_1_%2817108863329%29.jpg"
  },
  "Iron.html": {
    file: "Metal-Iron-Meteorite.jpg",
    alt: {en:"Iron meteorite",pl:"Meteoryt żelazny",la:"Meteoritum ferreum"},
    caption: {en:"Iron meteorite",pl:"Meteoryt żelazny",la:"Meteoritum ferreum"},
    source: "https://commons.wikimedia.org/wiki/File:Iron-meteorite.jpg"
  },
  "Silver.html": {
    file: "Metal-Native-Silver.jpg",
    alt: {en:"Native silver",pl:"Srebro rodzime",la:"Argentum nativum"},
    caption: {en:"Native silver",pl:"Srebro rodzime",la:"Argentum nativum"},
    source: "https://commons.wikimedia.org/wiki/File:Native_silver_%28GeoDIL_number_-_852%29.jpg"
  },
  "Steel.html": {
    file: "Metal-Steel-Bars.jpg",
    alt: {en:"Steel bars",pl:"Stalowe pręty",la:"Vectes chalybis"},
    caption: {en:"Steel bars",pl:"Stalowe pręty",la:"Vectes chalybis"},
    source: "https://commons.wikimedia.org/wiki/File:StahlstangenW.jpg"
  }
};

const words = {
  en: {
    home: "Home", gems: "Gems", powers: "Powers", locations: "Locations",
    sources: "Sources", randomArticle: "Open random article",
    randomGem: "Open random gem", language: "Language", searchLabel: "Search the encyclopedia",
    search: "Search gems, metals, powers, places, and sources…", discover: "DISCOVER",
    contents: "On this page", generic: "Generic", sourceLink: "Open the cited text",
    seeAlso: "See also", listOfMetals: "List of metals", listIntro: "The following articles collect historical descriptions of metals and their relations to gems.",
    footer: "Created by Adrian Skoczkowski 2026, Contact at: <a href=\"mailto:pajakiyt@gmail.com\">pajakiyt@gmail.com</a>"
  },
  pl: {
    home: "Strona główna", gems: "Klejnoty", powers: "Moce", locations: "Miejsca",
    sources: "Źródła", randomArticle: "Otwórz losowy artykuł",
    randomGem: "Otwórz losowy klejnot", language: "Język", searchLabel: "Przeszukaj encyklopedię",
    search: "Szukaj klejnotów, metali, mocy, miejsc i źródeł…", discover: "ODKRYWAJ",
    contents: "Na tej stronie", generic: "Opis ogólny", sourceLink: "Otwórz cytowany tekst",
    seeAlso: "Zobacz także", listOfMetals: "Lista metali", listIntro: "Poniższe artykuły zbierają historyczne opisy metali i ich związków z klejnotami.",
    footer: "Utworzono: Adrian Skoczkowski 2026, Kontakt pod adresem: <a href=\"mailto:pajakiyt@gmail.com\">pajakiyt@gmail.com</a>"
  },
  la: {
    home: "Domus", gems: "Gemmae", powers: "Vires", locations: "Loca",
    sources: "Fontes", randomArticle: "Articulum fortuitum aperi",
    randomGem: "Gemmam fortuitam aperi", language: "Lingua", searchLabel: "Quaere in encyclopaedia",
    search: "Quaere gemmas, metalla, vires, loca et fontes…", discover: "INVESTIGA",
    contents: "In hac pagina", generic: "Generatim", sourceLink: "Textum fontis lege",
    seeAlso: "Vide etiam", listOfMetals: "Index metallorum", listIntro: "Articuli sequentes descriptiones historicas metallorum eorumque relationes ad gemmas colligunt.",
    footer: "Gemcyclopedia · 2026"
  }
};

const esc = value => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const homeHref = locale => locale === "en" ? "../en/index.html" : "../index.html";
const rootHref = locale => "../";

function header(locale) {
  const t = words[locale];
  const home = homeHref(locale);
  const options = [
    ["en", "English · EN"],
    ["pl", "Polski · PL"],
    ["la", "Latin · LA"],
  ].map(([code, label]) => '<option' + (code === locale ? ' selected="selected"' : "") + ' value="' + code + '">' + label + "</option>").join("");
  return '<header class="topbar"><button aria-expanded="false" aria-label="Open navigation" class="mobile-nav-toggle" id="mobile-nav-toggle">☰</button>' +
    '<a class="brand" href="' + home + '"><strong>' + esc(locale === "pl" ? "Gemcyklopedia" : "Gemcyclopedia") + '</strong></a>' +
    '<div class="search-wrap"><label class="sr-only" for="site-search">' + esc(t.searchLabel) + '</label><input autocomplete="off" id="site-search" placeholder="' + esc(t.search) + '" type="search"/><kbd>⌘ K</kbd><div class="search-results" id="search-results" role="listbox"></div></div>' +
    '<div class="top-actions"><button aria-label="Switch light and dark appearance" class="theme-toggle" id="theme-toggle" title="Switch light and dark appearance" type="button">◐</button><label class="language-select"><span>' + esc(t.language) + '</span><select aria-label="' + esc(t.language) + '" id="language-select">' + options + '</select></label></div></header>' +
    '<div class="page-shell"><aside class="left-rail" id="left-rail"><div class="rail-label">' + esc(t.discover) + '</div><nav class="primary-nav">' +
    '<a class="home-link" href="' + home + '">' + esc(t.home) + '</a><a href="' + rootHref(locale) + 'Gems/index.html">' + esc(t.gems) + '</a><a href="' + rootHref(locale) + 'Powers/Browse.html">' + esc(t.powers) + '</a><a href="' + rootHref(locale) + 'Locations/Browse.html">' + esc(t.locations) + '</a><a href="' + rootHref(locale) + 'Texts/index.html">' + esc(t.sources) + '</a></nav><div class="rail-divider"></div><button class="rail-action" id="random-article">' + esc(t.randomArticle) + '</button><button class="rail-action" id="random-gem">' + esc(t.randomGem) + '</button></aside>';
}

function renderArticle(article, locale) {
  const page = article.locales[locale];
  const t = words[locale];
  const home = homeHref(locale);
  const siteBase = locale === "en" ? ".." : "../..";
  const assetRoot = siteBase + "/assets/";
  const title = page.title;
  const brandTitle = locale === "pl" ? "Gemcyklopedia" : "Gemcyclopedia";
  const sourceRows = page.sources.map((source, i) => {
    const n = i + 1;
    return '<h3 id="source-' + n + '">' + n + '. ' + esc(source.title) + '</h3><p><a href="' + source.href + '">' + esc(source.label || t.sourceLink) + '</a></p>' +
      (source.quote ? '<blockquote>' + String(source.quote).split(/\n\s*\n/).map((paragraph) => '<p>' + esc(paragraph) + '</p>').join('') + '</blockquote>' : '');
  }).join("\n");
  const rows = page.rows.map(row => '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + row[1] + '</td></tr>').join("");
  const sections = page.sections.map(section => '<h3 id="' + esc(section.id) + '">' + esc(section.title) + '</h3><p>' + section.html + '</p>').join("\n");
  const toc = '<a class="toc-level-2" href="#overview">' + esc(title) + '</a><a class="toc-level-2" href="#generic">' + esc(t.generic) + '</a>' +
    page.sections.map(section => '<a class="toc-level-3" href="#' + esc(section.id) + '">' + esc(section.title) + '</a>').join("") +
    '<a class="toc-level-2" href="#sources">' + esc(locale === "pl" ? "Źródła" : locale === "la" ? "Fontes" : "Sources") + '</a>' +
    page.sources.map((source, i) => '<a class="toc-level-3" href="#source-' + (i + 1) + '">' + (i + 1) + '. ' + esc(source.title) + '</a>').join("") +
    '<a class="toc-level-2" href="#see-also">' + esc(t.seeAlso) + '</a>';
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
  const titleText = title + " · " + brandTitle;
  const body = '<!DOCTYPE html>\n<html data-locale="' + locale + '" data-theme="dark" lang="' + locale + '"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="dark light"/><meta name="description" content="' + esc(page.summary) + '"/><title>' + esc(titleText) + '</title><link rel="icon" type="image/svg+xml" href="' + assetRoot + 'gem-mark.svg"/><link rel="stylesheet" href="' + assetRoot + 'site.css?v=' + siteCssVersion + '"/><script defer src="' + assetRoot + 'content-index.js?v=' + contentIndexVersion + '"></script><script defer src="' + assetRoot + 'site.js?v=' + siteJsVersion + '"></script></head>' +
    '<body class="content-page" data-current-page="Metals/' + article.file.replace(/\.html$/i, "") + '" data-site-base="' + siteBase + '">' + header(locale) +
    '<main class="main-column" id="main-content"><div class="breadcrumbs"><a href="' + home + '">' + esc(t.home) + '</a><span>/</span><a href="../Gems/index.html">' + esc(t.gems) + '</a><span>/</span><span>' + esc(title) + '</span></div>' +
    '<article class="article-content" data-page-title="' + esc(title) + '"><div class="article-heading"><div><h1>' + esc(title) + '</h1></div></div><aside class="article-infobox"><h2 id="overview">' + esc(title) + '</h2>' + image + '<div class="infobox-table"><table class="overview-table"><tbody>' + rows + '</tbody></table></div></aside>' +
    '<div class="article-text"><p>' + page.summary + '</p><h2 id="generic">' + esc(t.generic) + '</h2>' + sections + '<h2 id="sources">' + esc(locale === "pl" ? "Źródła" : locale === "la" ? "Fontes" : "Sources") + '</h2>' + sourceRows + '<h2 id="see-also">' + esc(t.seeAlso) + '</h2><p><a href="List of metals.html">' + esc(t.listOfMetals) + '</a></p></div></article>' +
    '<footer class="site-footer"><span>' + words[locale].footer + '</span><a href="' + home + '">Gemcyclopedia</a></footer></main><aside class="right-rail"><div class="rail-card"><h2>' + esc(t.contents) + '</h2><nav class="toc">' + toc + '</nav></div></aside></div></body></html>';
  return body;
}

function renderMetalList(locale) {
  const t = words[locale];
  const home = homeHref(locale);
  const siteBase = locale === "en" ? ".." : "../..";
  const assetRoot = siteBase + "/assets/";
  const brandTitle = locale === "pl" ? "Gemcyklopedia" : "Gemcyclopedia";
  const pageType = locale === "pl" ? "Indeks metali" : locale === "la" ? "Index metallorum" : "Metal index";
  const sectionTitle = locale === "pl" ? "Metale" : locale === "la" ? "Metalla" : "Metals";
  const items = data.articles
    .map(article => ({ file: article.file, ...article.locales[locale] }))
    .sort((a, b) => a.title.localeCompare(b.title, locale))
    .map(page => '<li><a href="' + esc(page.file) + '">' + esc(page.title) + '</a> — ' + esc(page.summary) + '</li>')
    .join("");
  return '<!DOCTYPE html>\n<html data-locale="' + locale + '" data-theme="dark" lang="' + locale + '"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="dark light"/><meta name="description" content="' + esc(t.listIntro) + '"/><title>' + esc(t.listOfMetals + " · " + brandTitle) + '</title><link rel="icon" type="image/svg+xml" href="' + assetRoot + 'gem-mark.svg"/><link rel="stylesheet" href="' + assetRoot + 'site.css?v=' + siteCssVersion + '"/><script defer src="' + assetRoot + 'content-index.js?v=' + contentIndexVersion + '"></script><script defer src="' + assetRoot + 'site.js?v=' + siteJsVersion + '"></script></head>' +
    '<body class="content-page" data-current-page="Metals/List of metals" data-site-base="' + siteBase + '">' + header(locale) + '<main class="main-column" id="main-content"><div class="breadcrumbs"><a href="' + home + '">' + esc(t.home) + '</a><span>/</span><a href="../Gems/index.html">' + esc(t.gems) + '</a><span>/</span><span>' + esc(t.listOfMetals) + '</span></div><div class="article-toolbar"><span class="page-type">' + pageType + '</span></div><article class="article-content" data-page-title="' + esc(t.listOfMetals) + '"><div class="article-heading"><div><h1>' + esc(t.listOfMetals) + '</h1></div></div><div class="article-text"><p>' + esc(t.listIntro) + '</p><h2 id="metals">' + esc(sectionTitle) + '</h2><ul>' + items + '</ul></div></article><footer class="site-footer"><span>' + words[locale].footer + '</span><a href="' + home + '">Gemcyclopedia</a></footer></main></div></body></html>';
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

function articleCharacterCount(value) {
  const blockTags = "address|article|aside|blockquote|br|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|li|main|ol|p|pre|section|table|tbody|td|tfoot|th|thead|tr|ul";
  const visibleText = String(value || "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(new RegExp(`<\\/?(?:${blockTags})\\b[^>]*>`, "gi"), " ")
    .replace(/<[^>]*>/g, "");
  return [...htmlText(visibleText)].length;
}

function articleFieldsFromHtml(relativePath) {
  const html = fs.readFileSync(path.join(siteRoot, relativePath), "utf8");
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] || html;
  const title = htmlText(article.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "");
  const description = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1]
    || html.match(/<meta\b[^>]*content="([^"]*)"[^>]*name="description"/i)?.[1]
    || "";
  const text = htmlText(article);
  return { title, description: htmlText(description), searchText: text, wordCount: (text.match(/\S+/g) || []).length, characterCount: articleCharacterCount(article) };
}

function addMetalArticlesToGemIndexes() {
  const normalize = value => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const indexPaths = { en: "Gems/index.html", pl: "pl/Gems/index.html", la: "la/Gems/index.html" };
  for (const locale of ["en", "pl", "la"]) {
    const indexPath = path.join(siteRoot, indexPaths[locale]);
    let html = fs.readFileSync(indexPath, "utf8");
    let added = 0;
    const collator = new Intl.Collator(locale, { sensitivity: "base" });
    for (const article of data.articles) {
      const page = article.locales[locale];
      const letter = normalize(page.title).charAt(0);
      const sectionPattern = new RegExp(`(<section[^>]*id="letter-${letter}"[^>]*>)([\\s\\S]*?)(<\\/section>)`, "i");
      const section = html.match(sectionPattern);
      if (!section) throw new Error(`${indexPaths[locale]} is missing the ${letter.toUpperCase()} letter group`);
      const href = `../Metals/${article.file}`;
      if (section[2].includes(`href="${href}"`)) continue;
      const card = locale === "la"
        ? `<li><a href="${href}">${esc(page.title)}</a></li>`
        : `<a class="index-card" href="${href}"><span class="index-card-title">${esc(page.title)}</span><span class="index-card-summary">${esc(page.summary)}</span></a>`;
      const titleMatches = locale === "la"
        ? [...section[2].matchAll(/<li><a href="[^"]+">([^<]+)<\/a><\/li>/g)]
        : [...section[2].matchAll(/<a class="index-card" href="[^"]+"><span class="index-card-title">([^<]+)<\/span>/g)];
      const before = titleMatches.find(match => collator.compare(page.title, match[1]) < 0);
      let updated;
      if (before) {
        updated = section[2].slice(0, before.index) + card + section[2].slice(before.index);
      } else {
        const closingTag = locale === "la" ? "</ul>" : "</div>";
        const insertAt = section[2].lastIndexOf(closingTag);
        if (insertAt < 0) throw new Error(`${indexPaths[locale]} has no index group container for ${page.title}`);
        updated = section[2].slice(0, insertAt) + card + section[2].slice(insertAt);
      }
      html = html.replace(sectionPattern, (_match, opening, _body, closing) => opening + updated + closing);
      added += 1;
    }
    if (added) {
      html = html.replace(/(<p class="eyebrow">)(\d+)([^<]*<\/p>)/i, (_match, opening, count, remainder) => opening + (Number(count) + added) + remainder);
    }
    if (locale === "en") {
      html = html.replaceAll("Browse all gems and named kinds in the collection.", "Browse gems, named kinds, and metals in the collection.");
    } else if (locale === "pl") {
      html = html.replaceAll("Przeglądaj wszystkie klejnoty i nazwane rodzaje w kolekcji.", "Przeglądaj klejnoty, nazwane rodzaje i metale w kolekcji.");
    } else {
      html = html.replaceAll("Index alphabeticus gemmarum Latine descriptarum.", "Index alphabeticus gemmarum metallorumque Latine descriptorum.");
      html = html.replaceAll("gemmae Latine", "gemmae et metalla Latine");
    }
    fs.writeFileSync(indexPath, html, "utf8");
  }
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
  delete siteData.ui.en.metals;
  delete siteData.ui.pl.metals;
  delete siteData.ui.la.metals;
  siteData.ui.en.search = "Search gems, metals, powers, places, and sources…";
  siteData.ui.pl.search = "Szukaj klejnotów, metali, mocy, miejsc i źródeł…";
  siteData.ui.la.search = "Quaere gemmas, metalla, vires, loca et fontes…";
  delete siteData.pageLocales.__metals_browse__;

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
    const page = byId.get(id) || { id, href: `Metals/${article.file}`, category: "gem" };
    page.href = `Metals/${article.file}`;
    page.title = english.title;
    page.category = "gem";
    page.description = english.description;
    page.searchText = english.searchText;
    page.wordCount = english.wordCount;
    page.characterCount = english.characterCount;
    page.featureImage = `Images/${imageCaptions[article.file].file}`;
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

  const listId = "Metals/List of metals";
  const listRoutes = {
    en: "Metals/List of metals.html",
    pl: "pl/Metals/List of metals.html",
    la: "la/Metals/List of metals.html",
  };
  const listFields = Object.fromEntries(["en", "pl", "la"].map(locale => [locale, articleFieldsFromHtml(listRoutes[locale])]));
  const listPage = byId.get(listId) || { id: listId, href: listRoutes.en, category: "article" };
  listPage.href = listRoutes.en;
  listPage.category = "article";
  listPage.title = listFields.en.title;
  listPage.description = listFields.en.description;
  listPage.searchText = listFields.en.searchText;
  listPage.wordCount = listFields.en.wordCount;
  listPage.plTitle = listFields.pl.title;
  listPage.plDescription = listFields.pl.description;
  listPage.plSearchText = listFields.pl.searchText;
  listPage.laTitle = listFields.la.title;
  listPage.laDescription = listFields.la.description;
  listPage.laSearchText = listFields.la.searchText;
  listPage.searchNames = ["List of metals", "Lista metali", "Index metallorum"];
  if (!byId.has(listId)) siteData.pages.push(listPage);
  siteData.pageLocales[listId] = listRoutes;
  for (const name of ["List of metals", "Lista metali", "Index metallorum", "Metals", "Metale", "Metalla"]) {
    siteData.aliases[normalize(name)] = listId;
  }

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
        page.characterCount = fields.characterCount;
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
  fs.writeFileSync(path.join(siteRoot, directory, "List of metals.html"), renderMetalList(locale), "utf8");
  const oldIndex = path.join(siteRoot, directory, "index.html");
  if (fs.existsSync(oldIndex)) fs.unlinkSync(oldIndex);
}
addMetalArticlesToGemIndexes();
registerMetalSearchData();
console.log("Built 5 metal articles in English, Polish, and Latin and merged them into the Gems browse indexes.");
