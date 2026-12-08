from __future__ import annotations

import html
import json
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path.cwd()
EN_FILE = ROOT / "tmp/english-source.txt"
PL_FILE = ROOT / "tmp/polish-translation.txt"
LA_FILE = ROOT / "tmp/lat_source.txt"
PDF_EN = Path(r"D:\Downloads\Illustrated_Lapidary_English.pdf")
PDF_LA = Path(r"D:\Downloads\Tractatus_de_herbis_Latin_Lapidary.pdf")

SPECS = [
    ("ambergris", "Ambergris", "Ambra szara", "De ambra", 1),
    ("coral", "Coral", "Koral", "De corallo", 2),
    ("copperas", "Copperas (vitriol)", "Koperwas (witriol)", "De draganto", 3),
    ("hematite", "Hematite", "Hematyt", "De emathite lapide", 4),
    ("yellow-amber", "Yellow amber", "Żółty bursztyn", "De karabe", 5),
    ("lapis-lazuli", "Lapis lazuli", "Lapis lazuli", "De lapide lazuli", 6),
    ("magnet", "Magnet stone", "Kamień magnetyczny", "De lapide magnetis", 7),
    ("agape", "Judaic stone (agape)", "Kamień judejski (agape)", "De lapide agape", 8),
    ("lynx", "Lynx stone", "Kamień rysia", "De lapide lincis", 9),
    ("armenian", "Armenian stone", "Kamień armeński", "De lapide armenico", 10),
    ("spongestone", "Sponge-stone", "Kamień gąbczasty", "De lapide spongie", 11),
    ("demonstone", "Demon stone", "Kamień demona", "De lapide demonis", 12),
    ("pearl", "Pearl", "Perła", "De margarita", 13),
    ("rock-salt", "Rock salt", "Sól kamienna", "De salgemma", 14),
    ("pumice", "Pumice", "Pumeks", "De spuma maris", 15),
    ("sealed-earth", "Sealed earth", "Ziemia pieczętowana", "De terra sigillata", 16),
]

EN_HEADINGS = {s[0]: s[1] for s in SPECS}
PL_HEADINGS = {s[0]: s[2] for s in SPECS}
LA_HEADINGS = {s[0]: s[3] for s in SPECS}
EN_VARIANTS = {
    "ambergris": "Ambergris",
    "coral": "Coral",
    "copperas": "Copperas (vitriol)",
    "hematite": "Hematite",
    "yellow-amber": "Yellow amber",
    "lapis-lazuli": "Lapis lazuli",
    "magnet": "Magnet stone",
    "agape": "Judaic stone (agape)",
    "lynx": "Lynx stone",
    "armenian": "Armenian stone",
    "spongestone": "Sponge-stone",
    "demonstone": "Demon stone",
    "pearl": "Pearl",
    "rock-salt": "Rock salt",
    "pumice": "Pumice",
    "sealed-earth": "Sealed earth",
}
PL_VARIANTS = {
    "ambergris": "Ambra szara",
    "coral": "Koral",
    "copperas": "Koperwas (witriol)",
    "hematite": "Hematyt",
    "yellow-amber": "Żółty bursztyn",
    "lapis-lazuli": "Lapis lazuli",
    "magnet": "Kamień magnetyczny",
    "agape": "Kamień judejski (agape)",
    "lynx": "Kamień rysia",
    "armenian": "Kamień armeński",
    "spongestone": "Kamień gąbczasty",
    "demonstone": "Kamień demona",
    "pearl": "Perła",
    "rock-salt": "Sól kamienna",
    "pumice": "Pumeks",
    "sealed-earth": "Ziemia pieczętowana",
}


def slug(value: str) -> str:
    value = value.lower().replace("æ", "ae").replace("œ", "oe")
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value


def parse_by_titles(text: str, titles: dict[str, str], markdown: bool = False) -> dict[str, str]:
    lines = text.splitlines()
    by_title = {value.strip(): key for key, value in titles.items()}
    starts: list[tuple[int, str]] = []
    for i, line in enumerate(lines):
        candidate = line.strip()
        if markdown and candidate.startswith("# "):
            candidate = candidate[2:].strip()
        if candidate in by_title:
            starts.append((i, by_title[candidate]))
    result: dict[str, str] = {}
    for n, (start, key) in enumerate(starts):
        next_start = starts[n + 1][0] if n + 1 < len(starts) else len(lines)
        body = lines[start + 1:next_start]
        result[key] = "\n".join(body).strip()
    return result


def to_paragraphs(text: str) -> str:
    paragraphs = []
    for para in re.split(r"\n\s*\n", text.strip()):
        normalized = re.sub(r"\s+", " ", para).strip()
        if normalized:
            paragraphs.append(f"<p>{html.escape(normalized, quote=False)}</p>")
    return "\n".join(paragraphs)


def section_texts() -> tuple[dict[str, str], dict[str, str], dict[str, str], str]:
    en_raw = EN_FILE.read_text(encoding="utf-8-sig").replace("\ufffd", "’")
    pl_raw = PL_FILE.read_text(encoding="utf-8-sig")
    la_raw = LA_FILE.read_text(encoding="utf-8-sig").replace("\\n", "\n")
    en = parse_by_titles(en_raw, EN_HEADINGS)
    pl_intro_raw = pl_raw.split("\n# ", 1)[0].strip()
    if pl_intro_raw.startswith("*") and pl_intro_raw.endswith("*"):
        pl_intro_raw = pl_intro_raw[1:-1].strip()
    pl = parse_by_titles(pl_raw, PL_HEADINGS, markdown=True)
    la_clean = re.sub(r"^\s*=== PAGE \d+ ===\s*$", "", la_raw, flags=re.M)
    la_titles = {s[0]: s[3] for s in SPECS}
    la = parse_by_titles(la_clean, la_titles)
    missing = {
        "English": sorted(set(EN_HEADINGS) - en.keys()),
        "Polish": sorted(set(PL_HEADINGS) - pl.keys()),
        "Latin": sorted(set(la_titles) - la.keys()),
    }
    if any(missing.values()):
        raise RuntimeError(f"Missing source sections: {missing}")
    return en, pl, la, pl_intro_raw


def extract_images() -> dict[str, str]:
    try:
        import pymupdf
    except ImportError:
        import fitz as pymupdf
    if not PDF_EN.exists():
        raise FileNotFoundError(PDF_EN)
    doc = pymupdf.open(PDF_EN)
    found: dict[str, str] = {}
    for spec in SPECS:
        key, _, _, _, page_num = spec
        page = doc[page_num - 1]
        images = page.get_images(full=True)
        if not images:
            continue
        info = doc.extract_image(images[0][0])
        ext = "jpg" if info["ext"] == "jpeg" else info["ext"]
        name = f"Tractatus-{key}.{ext}"
        (ROOT / "Images" / name).write_bytes(info["image"])
        found[key] = name
    return found


def source_page(lang: str, sections: dict[str, str], intro: str, images: dict[str, str]) -> str:
    is_en = lang == "en"
    is_pl = lang == "pl"
    title = "Tractatus de herbis"
    if lang == "en":
        folder = "Texts"
        filename = "Tractatus de herbis.html"
        locale = "en"
        base = ".."
        assets = "../assets"
        image_prefix = "../Images/"
        site_base = ".."
        brand = "../en/index.html"
        gems, powers, locations, sources = "../Gems/index.html", "../Powers/Browse.html", "../Locations/Browse.html", "index.html"
        nav = ("Home", "Gems", "Powers", "Locations", "Sources")
        discover, toolbar, breadcrumb, toc, badge, summary = "DISCOVER", "Source text", "Source text", "On this page", "Full text", "A medieval lapidary text in English translation."
        intro_html = "<p><em>The text below is translated from Old French as transmitted in the <i>Livre des simples médecines</i>, a later and slightly expanded version of the <i>Tractatus de herbis</i>. It is presented as evidence of the work’s subsequent medieval transmission and reception.</em></p>"
        image_caption = "Illustration reproduced from the supplied Illustrated Lapidary English PDF, page {page}."
        footer = "Gemcyclopedia"
        pages_key = ""
    elif lang == "pl":
        folder = "pl/Texts"
        filename = "Tractatus de herbis.html"
        locale = "pl"
        base = "../.."
        assets = "../../assets"
        image_prefix = "../../Images/"
        site_base = "../.."
        brand = "../index.html"
        gems, powers, locations, sources = "../Gems/index.html", "../Powers/Browse.html", "../Locations/Browse.html", "index.html"
        nav = ("Strona główna", "Klejnoty", "Moce", "Miejsca", "Źródła")
        discover, toolbar, breadcrumb, toc, badge, summary = "ODKRYWAJ", "Tekst źródłowy", "Tekst źródłowy", "Na tej stronie", "Pełny tekst", "Średniowieczny lapidariusz w polskim przekładzie."
        intro_html = f"<p><em>{html.escape(intro, quote=False)}</em></p>"
        image_caption = "Ilustracja z dostarczonego pliku PDF Illustrated Lapidary English, s. {page}."
        footer = "Gemcyklopedia"
        pages_key = ""
    else:
        folder = "la/Texts"
        filename = "Tractatus de herbis - Latin.html"
        locale = "la"
        base = "../.."
        assets = "../../assets"
        image_prefix = "../../Images/"
        site_base = "../.."
        brand = "../../en/index.html"
        gems, powers, locations, sources = "../Gems/index.html", "../../Powers/Browse.html", "../../Locations/Browse.html", "index.html"
        nav = ("Home", "Gems", "Powers", "Locations", "Sources")
        discover, toolbar, breadcrumb, toc, badge, summary = "DISCOVER", "Textus fontis", "Textus fontis", "In hac pagina", "Textus plenus", ""
        intro_html = ""
        image_caption = ""
        footer = "Gemcyclopedia"
        pages_key = ""

    nav_html = (
        f'<a class="home-link" data-i18n="home" href="{brand}">{nav[0]}</a>'
        f'<a data-i18n="gems" href="{gems}">{nav[1]}</a>'
        f'<a data-i18n="powers" href="{powers}">{nav[2]}</a>'
        f'<a data-i18n="locations" href="{locations}">{nav[3]}</a>'
        f'<a data-i18n="sources" href="{sources}">{nav[4]}</a>'
    )
    page_parts = []
    toc_links = []
    for key, heading_en, heading_pl, heading_la, page_num in SPECS:
        heading = heading_en if lang == "en" else heading_pl if lang == "pl" else heading_la
        # Stable section IDs are shared across English, Polish, and Latin witnesses.
        anchor = key
        toc_links.append(f'<a class="toc-level-2" href="#{anchor}">{html.escape(heading)}</a>')
        body = to_paragraphs(sections[key])
        image = ""
        if key in images:
            caption = image_caption.format(page=page_num)
            cap_html = f'<p class="variant-image-source"><em>{html.escape(caption)}</em></p>' if caption else ""
            image = (
                '<aside class="article-infobox variant-infobox"><figure class="embedded-image">'
                f'<img alt="{html.escape(heading)} illustration" loading="lazy" src="{image_prefix}{images[key]}"/>'
                f'</figure>{cap_html}</aside>'
            )
        if image:
            page_parts.append(
                f'<h2 id="{anchor}">{html.escape(heading)}</h2><div class="variant-section-layout">'
                f'<div class="variant-copy">{body}</div>{image}</div>'
            )
        else:
            page_parts.append(f'<h2 id="{anchor}">{html.escape(heading)}</h2>{body}')
    pageid = "Texts/Tractatus de herbis"
    lang_select = '<label class="language-select"><span data-i18n="language">Language</span><select aria-label="Language" id="language-select"><option value="en">English · EN</option><option value="pl">Polski · PL</option></select></label>'
    if is_pl:
        lang_select = '<label class="language-select"><span data-i18n="language">Język</span><select aria-label="Język" id="language-select"><option value="en">Angielski · EN</option><option selected="selected" value="pl">Polski · PL</option></select></label>'
    if lang == "la":
        lang_select = '<label class="language-select"><span data-i18n="language">Lingua</span><select aria-label="Language" id="language-select"><option value="en">English · EN</option><option value="pl">Polski · PL</option></select></label>'
    description = summary or "Tractatus de herbis: textus Latinus de lapidibus."
    title_html = html.escape(title)
    return f'''<!DOCTYPE html>
<html data-locale="{locale}" data-theme="dark" lang="{locale}">
<head>
<meta charset="utf-8"/><meta content="dark light" name="color-scheme"/><meta content="width=device-width, initial-scale=1" name="viewport"/>
<meta content="{html.escape(description)}" name="description"/><title>{title_html} · Gemcyclopedia</title>
<link href="{assets}/gem-mark.svg" rel="icon" type="image/svg+xml"/><link href="{assets}/site.css?v=3" rel="stylesheet"/>
<script defer="" src="{assets}/content-index.js?v=6"></script><script defer="" src="{assets}/site.js?v=9"></script>
</head>
<body class="content-page" data-current-page="{html.escape(pageid)}" data-site-base="{site_base}">
<header class="topbar"><button aria-expanded="false" aria-label="Open navigation" class="mobile-nav-toggle" id="mobile-nav-toggle">☰</button><a class="brand" href="{brand}"><strong data-i18n="brand">{footer}</strong></a><div class="search-wrap"><label class="sr-only" data-i18n="searchLabel" for="site-search">Search the encyclopedia</label><input autocomplete="off" id="site-search" placeholder="Search gems, powers, places, and sources…" type="search"/><kbd>⌘ K</kbd><div class="search-results" id="search-results" role="listbox"></div></div><div class="top-actions"><button aria-label="Switch light and dark appearance" class="theme-toggle" id="theme-toggle" title="Switch light and dark appearance" type="button">◐</button>{lang_select}</div></header>
<div class="page-shell with-toc"><aside class="left-rail" id="left-rail"><div class="rail-label">{discover}</div><nav class="primary-nav">{nav_html}</nav><div class="rail-divider"></div><button class="rail-action" data-i18n="randomArticle" id="random-article">Open random article</button><button class="rail-action" data-i18n="randomGem" id="random-gem">Open random gem</button></aside>
<main class="main-column" id="main-content"><div class="breadcrumbs"><a data-i18n="home" href="{brand}">{nav[0]}</a><span>/</span><span>{breadcrumb}</span></div><div class="article-toolbar"><span class="page-type">{toolbar}</span></div><article class="article-content" data-page-title="{title_html}"><div class="article-heading"><div><h1>{title_html}</h1></div><span class="source-badge">{badge}</span></div><div class="article-text">{intro_html}{''.join(page_parts)}</div></article>
<footer class="site-footer"><span>{footer} · 2026</span><a href="{brand}">{footer}</a></footer></main><aside class="right-rail"><div class="rail-card"><h2 data-i18n="contents">{toc}</h2><nav class="toc">{''.join(toc_links)}</nav></div></aside></div></body></html>'''


def relative_source_href(lang: str, key: str) -> str:
    section_anchor = key
    if lang == "la":
        path = "../Texts/Tractatus de herbis - Latin.html"
    else:
        path = "../Texts/Tractatus de herbis.html"
    return f'{quote(path, safe="/.-") }#{section_anchor}'


def source_display(lang: str, key: str) -> str:
    spec = next(s for s in SPECS if s[0] == key)
    return spec[1] if lang == "en" else spec[2] if lang == "pl" else spec[3]


def quote_block(lang: str, key: str, sections: dict[str, str], images: dict[str, str], include_image: bool) -> str:
    paras = to_paragraphs(sections[key])
    image = ""
    if include_image and key in images:
        prefix = "../Images/" if lang == "en" else "../../Images/"
        caption = f"Tractatus de herbis illustration, PDF page {next(s[4] for s in SPECS if s[0] == key)}."
        if lang == "pl":
            caption = f"Ilustracja w Tractatus de herbis, strona PDF {next(s[4] for s in SPECS if s[0] == key)}."
        elif lang == "la":
            caption = ""
        cap = f'<p class="variant-image-source">{html.escape(caption)}</p>' if caption else ""
        heading = html.escape(source_display(lang, key))
        image = f'<aside class="article-infobox variant-infobox"><figure class="embedded-image"><img alt="{heading} illustration" loading="lazy" src="{prefix}{images[key]}"/></figure>{cap}</aside>'
    if image:
        return f'<div class="variant-section-layout"><div class="variant-copy"><blockquote>{paras}</blockquote></div>{image}</div>'
    return f'<blockquote>{paras}</blockquote>'


def find_article_text_close(text: str) -> int:
    article_end = text.rfind("</article>")
    if article_end < 0:
        raise RuntimeError("Article close tag missing")
    close = text.rfind("</div>", 0, article_end)
    if close < 0:
        raise RuntimeError("Article text close div missing")
    return close


def add_citation(path: Path, lang: str, key: str, sections: dict[str, str], images: dict[str, str], include_image: bool, display: str | None = None) -> str:
    text = path.read_text(encoding="utf-8")
    anchor = f"tractatus-de-herbis-{key}"
    if f'id="{anchor}"' in text:
        return text
    if lang == "en":
        source_label, link_label = "Tractatus de herbis", "Open source text"
        source_heading = f"Tractatus de herbis — {display or source_display(lang, key)}"
        source_path = relative_source_href(lang, key)
        heading_id = "sources"
        title_prefix = "Sources"
        toc_label = f"Tractatus de herbis — {display or source_display(lang, key)}"
    elif lang == "pl":
        source_label, link_label = "Tractatus de herbis", "Otwórz tekst źródłowy"
        source_heading = f"Tractatus de herbis — {display or source_display(lang, key)}"
        source_path = relative_source_href(lang, key)
        heading_id = "źródła"
        title_prefix = "Źródła"
        toc_label = source_heading
    else:
        source_label, link_label = "Tractatus de herbis", "Textum fontis lege"
        source_heading = f"Tractatus de herbis — {display or source_display(lang, key)}"
        source_path = relative_source_href(lang, key)
        heading_id = "fontes"
        title_prefix = "Fontes"
        toc_label = source_heading
    if not re.search(r'<h2 id="(?:sources|źródła|fontes)">', text, flags=re.I):
        insert = find_article_text_close(text)
        text = text[:insert] + f'<h2 id="{heading_id}">{title_prefix}</h2>' + text[insert:]
    count = len(re.findall(r'<h3 id="[^"]+">\s*\d+\.', text)) + 1
    h3 = f'<h3 id="{anchor}">{count}. {html.escape(source_heading)}</h3>'
    link = f'<p><a href="{html.escape(source_path, quote=True)}">{link_label}</a></p>'
    citation = quote_block(lang, key, sections, images, include_image)
    insert = find_article_text_close(text)
    text = text[:insert] + h3 + link + citation + text[insert:]
    # Keep the existing on-page table of contents in sync when present.
    toc = f'<a class="toc-level-3" href="#{anchor}">{html.escape(toc_label)}</a>'
    nav_close = text.rfind("</nav>", 0, text.rfind("</article>"))
    if nav_close >= 0:
        text = text[:nav_close] + toc + text[nav_close:]
    path.write_text(text, encoding="utf-8", newline="")
    return text


NEW_GEMS = {
    "ambergris": {
        "file": "Ambergris.html", "en": "Ambergris", "pl": "Ambra szara", "la": "Ambra",
        "aliases": ("Ambra", "Ambergris"), "image_key": "ambergris",
    },
    "copperas": {
        "file": "Copperas (vitriol).html", "en": "Copperas (vitriol)", "pl": "Koperwas (witriol)", "la": "Dragantum",
        "aliases": ("Copperas", "Vitriol", "Dragantum"), "image_key": "copperas",
    },
    "demonstone": {
        "file": "Demon stone.html", "en": "Demon stone", "pl": "Kamień demona", "la": "Lapis demonis",
        "aliases": ("Demon stone", "Lapis demonis"), "image_key": "demonstone",
    },
    "rock-salt": {
        "file": "Rock salt.html", "en": "Rock salt", "pl": "Sól kamienna", "la": "Salgemma",
        "aliases": ("Rock salt", "Salgemma"), "image_key": "rock-salt",
    },
    "sealed-earth": {
        "file": "Sealed earth.html", "en": "Sealed earth", "pl": "Ziemia pieczętowana", "la": "Terra sigillata",
        "aliases": ("Sealed earth", "Terra sigillata"), "image_key": "sealed-earth",
    },
}

EXISTING_MAP = {
    "Coral": ["coral"],
    "Haematite": ["hematite"],
    "Amber": ["yellow-amber"],
    "Lapis lazuli": ["lapis-lazuli"],
    "Magnet": ["magnet"],
    "Agapis": ["agape"],
    "Lyncis": ["lynx"],
    "Armenus": ["lapis-lazuli", "armenian"],
    "Spongius": ["spongestone"],
    "Pearl": ["pearl"],
    "Pumice": ["pumice"],
}


def new_gem_html(filename: str, lang: str, key: str, sections: dict[str, str], images: dict[str, str]) -> tuple[str, str, str]:
    gem = NEW_GEMS[key]
    title = gem[lang]
    source_title = source_display(lang, key)
    raw = sections[key]
    desc = re.sub(r"\s+", " ", raw).strip()
    if len(desc) > 320:
        desc = desc[:317].rsplit(" ", 1)[0] + "…"
    desc = desc.replace("\ufffd", "’")
    if lang == "en":
        loc, asset, site_base = "en", "../assets", ".."
        prefix, brand = "../Images/", "../en/index.html"
        nav = ("Home", "Gems", "Powers", "Locations", "Sources")
        navhrefs = (brand, "index.html", "../Powers/Browse.html", "../Locations/Browse.html", "../Texts/index.html")
        source_name, source_link, badge = "Sources", "Open source text", "Gem"
        source_heading = f"Tractatus de herbis — {source_display(lang, key)}"
        overview_label, names_label, text_title, footer = title, "Names", "Source passage", "Gemcyclopedia"
        source_path = relative_source_href(lang, key)
        local_path = filename
        fig_prefix = "../Images/"
        lang_select = '<label class="language-select"><span data-i18n="language">Language</span><select aria-label="Language" id="language-select"><option value="en">English · EN</option><option value="pl">Polski · PL</option></select></label>'
        use_image = True
        toc_heading = "On this page"
    elif lang == "pl":
        loc, asset, site_base = "pl", "../../assets", "../.."
        prefix, brand = "../../Images/", "../index.html"
        nav = ("Strona główna", "Klejnoty", "Moce", "Miejsca", "Źródła")
        navhrefs = (brand, "index.html", "../Powers/Browse.html", "../Locations/Browse.html", "../Texts/index.html")
        source_name, source_link, badge = "Źródła", "Otwórz tekst źródłowy", "Klejnot"
        source_heading = f"Tractatus de herbis — {source_display(lang, key)}"
        overview_label, names_label, text_title, footer = title, "Nazwy", "Fragment źródła", "Gemcyklopedia"
        source_path = relative_source_href(lang, key)
        local_path = filename
        fig_prefix = "../../Images/"
        lang_select = '<label class="language-select"><span data-i18n="language">Język</span><select aria-label="Język" id="language-select"><option value="en">Angielski · EN</option><option selected="selected" value="pl">Polski · PL</option></select></label>'
        use_image = True
        toc_heading = "Na tej stronie"
    else:
        loc, asset, site_base = "la", "../../assets", "../.."
        prefix, brand = "../../Images/", "../../en/index.html"
        nav = ("Home", "Gems", "Powers", "Locations", "Sources")
        navhrefs = (brand, "index.html", "../../Powers/Browse.html", "../../Locations/Browse.html", "../Texts/index.html")
        source_name, source_link, badge = "Fontes", "Textum fontis lege", "Gemma"
        source_heading = f"Tractatus de herbis — {source_display(lang, key)}"
        overview_label, names_label, text_title, footer = title, "Nomina", "Testimonium", "Gemcyclopedia"
        source_path = relative_source_href(lang, key)
        local_path = filename
        fig_prefix = "../../Images/"
        lang_select = '<label class="language-select"><span data-i18n="language">Lingua</span><select aria-label="Language" id="language-select"><option value="en">English · EN</option><option value="pl">Polski · PL</option></select></label>'
        use_image = True
        toc_heading = "In hac pagina"
    nav_html = ''.join(f'<a data-i18n="{k}" href="{h}">{n}</a>' for k, n, h in zip(("home", "gems", "powers", "locations", "sources"), nav, navhrefs))
    article_id = f"Gems/{Path(filename).stem}"
    image_html = ""
    if gem["image_key"] in images:
        img = images[gem["image_key"]]
        cap = "Illustration from the supplied Tractatus de herbis lapidary PDF."
        if lang == "pl": cap = "Ilustracja z dostarczonego pliku PDF z lapidariuszem Tractatus de herbis."
        if lang == "la": cap = ""
        caption = f'<p><em>{html.escape(cap)}</em></p>' if cap else ""
        image_html = f'<div class="infobox-image"><figure class="embedded-image"><img alt="{html.escape(title)} illustration from the Tractatus de herbis" loading="lazy" src="{fig_prefix}{img}"/></figure>{caption}</div>'
    quoted = quote_block(lang, key, sections, images, include_image=False)
    link_label = html.escape(source_link)
    source_anchor = f"tractatus-de-herbis-{key}"
    paragraph = f'<h3 id="{source_anchor}">1. {html.escape(source_heading)}</h3><p><a href="{html.escape(source_path, quote=True)}">{link_label}</a></p>{quoted}'
    if lang == "en":
        copy = f'<h2 id="sources">{source_name}</h2>{paragraph}'
    elif lang == "pl":
        copy = f'<h2 id="źródła">{source_name}</h2>{paragraph}'
    else:
        copy = f'<h2 id="fontes">{source_name}</h2>{paragraph}'
    title_esc = html.escape(title)
    return title, desc, f'''<!DOCTYPE html>
<html data-locale="{loc}" data-theme="dark" lang="{loc}"><head><meta charset="utf-8"/><meta content="dark light" name="color-scheme"/><meta content="width=device-width, initial-scale=1" name="viewport"/><meta content="{html.escape(desc)}" name="description"/><title>{title_esc} · Gemcyclopedia</title><link href="{asset}/gem-mark.svg" rel="icon" type="image/svg+xml"/><link href="{asset}/site.css?v=3" rel="stylesheet"/><script defer="" src="{asset}/content-index.js?v=6"></script><script defer="" src="{asset}/site.js?v=9"></script></head>
<body class="content-page" data-current-page="{html.escape(article_id)}" data-site-base="{site_base}"><header class="topbar"><button aria-expanded="false" aria-label="Open navigation" class="mobile-nav-toggle" id="mobile-nav-toggle">☰</button><a class="brand" href="{brand}"><strong data-i18n="brand">{footer}</strong></a><div class="search-wrap"><label class="sr-only" data-i18n="searchLabel" for="site-search">Search the encyclopedia</label><input autocomplete="off" id="site-search" placeholder="Search gems, powers, places, and sources…" type="search"/><kbd>⌘ K</kbd><div class="search-results" id="search-results" role="listbox"></div></div><div class="top-actions"><button aria-label="Switch light and dark appearance" class="theme-toggle" id="theme-toggle" title="Switch light and dark appearance" type="button">◐</button>{lang_select}</div></header>
<div class="page-shell with-toc"><aside class="left-rail" id="left-rail"><div class="rail-label">DISCOVER</div><nav class="primary-nav">{nav_html}</nav><div class="rail-divider"></div><button class="rail-action" data-i18n="randomArticle" id="random-article">Open random article</button><button class="rail-action" data-i18n="randomGem" id="random-gem">Open random gem</button></aside><main class="main-column" id="main-content"><article class="article-content" data-page-title="{title_esc}"><div class="article-heading"><div><h1>{title_esc}</h1></div></div><aside class="article-infobox"><h2 id="overview">{html.escape(overview_label)}</h2>{image_html}<div class="infobox-table"><table class="overview-table"><tbody><tr><th scope="row">{names_label}</th><td>{html.escape('; '.join(gem['aliases']))}</td></tr></tbody></table></div></aside><div class="article-text"><h2 id="{slug(text_title)}">{text_title}</h2>{copy}</div></article><footer class="site-footer"><span>{footer} · 2026</span><a href="{brand}">{footer}</a></footer></main><aside class="right-rail"><div class="rail-card"><h2 data-i18n="contents">{toc_heading}</h2><nav class="toc"><a class="toc-level-2" href="#overview">{html.escape(title)}</a><a class="toc-level-2" href="#{slug(text_title)}">{text_title}</a><a class="toc-level-2" href="#{source_name.lower()}">{source_name}</a></nav></div></aside></div></body></html>'''


def source_index_card(lang: str) -> str:
    if lang == "en":
        href, title, summary, full = "Tractatus%20de%20herbis.html", "Tractatus de herbis", "A medieval lapidary text in English translation, with an introductory note on its Old French witness.", "Full text"
    elif lang == "pl":
        href, title, summary, full = "Tractatus%20de%20herbis.html", "Tractatus de herbis", "Średniowieczny lapidariusz w polskim przekładzie, poprzedzony uwagą o francuskim świadku tekstu.", "Pełny tekst"
    else:
        href, title, summary, full = "Tractatus%20de%20herbis%20-%20Latin.html", "Tractatus de herbis", "Textus Latinus de lapidibus.", "Textus plenus"
    return f'<a class="index-card" href="{href}"><span class="index-card-title">{title}</span><span class="index-card-summary">{summary}</span><small>{full}</small></a>'


def gem_index_card(lang: str, key: str) -> str:
    g = NEW_GEMS[key]
    title = g[lang]
    if lang == "en":
        summary = "Source-backed lapidary description from Tractatus de herbis."
        small = "Gemstone"
    elif lang == "pl":
        summary = "Opis kamienia na podstawie Tractatus de herbis."
        small = "Klejnot"
    else:
        summary = "Descriptio gemmae ex Tractatus de herbis."
        small = "Gemma"
    return f'<a class="index-card" href="{quote(g["file"], safe=".-")}"><span class="index-card-title">{html.escape(title)}</span><span class="index-card-summary">{html.escape(summary)}</span><small>{small}</small></a>'


def insert_card(path: Path, letter: str, card: str) -> None:
    text = path.read_text(encoding="utf-8")
    if card.split('href="', 1)[1].split('"', 1)[0] in text:
        return
    pattern = re.compile(rf'<section class="alpha-group" id="letter-{letter}">.*?</section>', re.S)
    match = pattern.search(text)
    if not match:
        # Latin gemstone index groups are generated with div wrappers in some builds.
        pattern = re.compile(rf'<(?:section|div)[^>]*id="letter-{letter}"[^>]*>.*?</(?:section|div)>', re.S)
        match = pattern.search(text)
    if match:
        section = match.group(0)
        pos = section.rfind("</div>")
        if pos >= 0:
            section = section[:pos] + card + section[pos:]
            text = text[:match.start()] + section + text[match.end():]
        else:
            text = text[:match.end()] + card + text[match.end():]
    else:
        section = f'<section class="alpha-group" id="letter-{letter}"><h2>{letter.upper()}</h2><div class="index-grid">{card}</div></section>'
        footer_at = text.rfind('<footer class="site-footer"')
        if footer_at < 0:
            footer_at = text.rfind("</main>")
        text = text[:footer_at] + section + text[footer_at:]
    path.write_text(text, encoding="utf-8", newline="")


def update_count(path: Path, old: str, new: str) -> None:
    text = path.read_text(encoding="utf-8")
    if old in text:
        text = text.replace(old, new, 1)
    path.write_text(text, encoding="utf-8", newline="")


def add_power_and_location_notes() -> None:
    power_notes = {
        "Attraction and Material Transformations": (
            "The Tractatus de herbis says that rubbed yellow amber draws light materials and that magnet stone draws iron; "
            '<a href="../Texts/Tractatus%20de%20herbis.html#yellow-amber">yellow amber</a> and '
            '<a href="../Texts/Tractatus%20de%20herbis.html#magnet">magnet stone</a>.' ,
            "Tractatus de herbis podaje, że potarty żółty bursztyn przyciąga lekkie drobiny, a kamień magnetyczny — żelazo; "
            '<a href="../Texts/Tractatus%20de%20herbis.html#yellow-amber">żółty bursztyn</a> i '
            '<a href="../Texts/Tractatus%20de%20herbis.html#magnet">kamień magnetyczny</a>.'),
        "Healing": (
            "The lapidary describes medicinal uses of coral, copperas and hematite, lapis lazuli and Armenian stone, lynx stone, pearls, and other substances; see the full "
            '<a href="../Texts/Tractatus%20de%20herbis.html#coral">coral</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#copperas">copperas</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#hematite">hematite</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#lapis-lazuli">lapis lazuli</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#lynx">lynx-stone</a>, and '
            '<a href="../Texts/Tractatus%20de%20herbis.html#pearl">pearl</a> entries.' ,
            "Lapidariusz opisuje zastosowania lecznicze koralu, koperwasu i hematytu, lapis lazuli i kamienia armeńskiego, kamienia rysia, pereł oraz innych substancji; zob. pełne hasła: "
            '<a href="../Texts/Tractatus%20de%20herbis.html#coral">koral</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#copperas">koperwas</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#hematite">hematyt</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#lapis-lazuli">lapis lazuli</a>, '
            '<a href="../Texts/Tractatus%20de%20herbis.html#lynx">kamień rysia</a> i '
            '<a href="../Texts/Tractatus%20de%20herbis.html#pearl">perła</a>.'),
        "Fertility and Childbirth": (
            "The ambergris entry describes fumigation for uterine suffocation and descent; see the full "
            '<a href="../Texts/Tractatus%20de%20herbis.html#ambergris">ambergris passage</a>.' ,
            "Hasło o ambrze szarej opisuje okadzanie przy duszności macicy i jej obniżeniu; zob. pełny "
            '<a href="../Texts/Tractatus%20de%20herbis.html#ambergris">ustęp o ambrze szarej</a>.'),
        "Protection and Warding": (
            "The coral entry reports the belief that red coral protects a house from lightning and storms; see the full "
            '<a href="../Texts/Tractatus%20de%20herbis.html#coral">coral passage</a>.' ,
            "Hasło o koralu przekazuje przekonanie, że czerwony koral chroni dom przed piorunami i burzami; zob. pełny "
            '<a href="../Texts/Tractatus%20de%20herbis.html#coral">ustęp o koralu</a>.'),
    }
    for stem, (en_note, pl_note) in power_notes.items():
        for path, lang, note in [(ROOT / "Powers" / f"{stem}.html", "en", en_note), (ROOT / "pl" / "Powers" / f"{stem}.html", "pl", pl_note)]:
            if not path.exists():
                continue
            text = path.read_text(encoding="utf-8")
            if 'id="tractatus-de-herbis"' in text:
                continue
            title = "Tractatus de herbis" if lang == "en" else "Tractatus de herbis"
            h2 = f'<h2 id="tractatus-de-herbis">{title}</h2><p>{note}</p>'
            idx = find_article_text_close(text)
            text = text[:idx] + h2 + text[idx:]
            path.write_text(text, encoding="utf-8", newline="")

    location_notes = {
        "India": ("The Tractatus de herbis describes Indian copperas as white.", "Tractatus de herbis opisuje koperwas indyjski jako biały.", "copperas"),
        "Arabia": ("The text describes Arabian copperas as yellow.", "Tekst opisuje koperwas arabski jako żółty.", "copperas"),
        "Cyprus": ("The text describes Cyprian copperas as green.", "Tekst opisuje koperwas cypryjski jako zielony.", "copperas"),
        "France": ("It also records a French earth called “earth of France” or atramentum.", "Wspomina również francuską ziemię zwaną „ziemią Francji” lub atramentum.", "copperas"),
        "Armenia": ("The Armenian-stone entry identifies it with Armenia and refers back to the lapis lazuli section.", "Hasło o kamieniu armeńskim wiąże go z Armenią i odsyła do części o lapis lazuli.", "armenian"),
    }
    for stem, (en_sentence, pl_sentence, key) in location_notes.items():
        anchor = slug(EN_VARIANTS[key] if key in EN_VARIANTS else "Armenian stone")
        for path, lang, sentence in [
            (ROOT / "Locations" / f"{stem}.html", "en", en_sentence),
            (ROOT / "pl" / "Locations" / f"{stem}.html", "pl", pl_sentence),
        ]:
            if not path.exists():
                continue
            text = path.read_text(encoding="utf-8")
            if 'id="tractatus-de-herbis"' in text:
                continue
            source_href = f'../Gems/{quote(NEW_GEMS[key]["file"], safe=".-") if key in NEW_GEMS else "Armenus.html"}#tractatus-de-herbis-{key}'
            note = f'<h2 id="tractatus-de-herbis">Tractatus de herbis</h2><p>{sentence} <a href="{source_href}">{"See the cited gem passage" if lang == "en" else "Zobacz cytowany ustęp o kamieniu"}</a>.</p>'
            idx = find_article_text_close(text)
            text = text[:idx] + note + text[idx:]
            path.write_text(text, encoding="utf-8", newline="")


def update_content_index(new_gem_data: list[dict], source_entry: dict) -> None:
    path = ROOT / "assets/content-index.js"
    content = path.read_text(encoding="utf-8")
    prefix = "window.GEMCYCLOPEDIA_DATA ="
    raw = content[len(prefix):].strip()
    parsed, _ = json.JSONDecoder().raw_decode(raw)
    existing = {p.get("id") for p in parsed.get("pages", [])}
    additions = [p for p in new_gem_data + [source_entry] if p["id"] not in existing]
    if not additions:
        return
    pages_start = content.index('"pages":[') + len('"pages":[')
    depth, in_string, escaped = 1, False, False
    close = None
    for i in range(pages_start, len(content)):
        ch = content[i]
        if in_string:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
        elif ch == '"':
            in_string = True
        elif ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                close = i
                break
    if close is None:
        raise RuntimeError("Could not locate content-index pages array end")
    object_text = ",".join(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) for obj in additions)
    separator = "," if content[close - 1] != "[" else ""
    content = content[:close] + separator + object_text + content[close:]
    path.write_text(content, encoding="utf-8", newline="")


def main() -> None:
    en, pl, la, pl_intro = section_texts()
    images = extract_images()

    # The English and Polish pages are translations; the Latin page remains raw.
    for lang, sections in (("en", en), ("pl", pl), ("la", la)):
        if lang == "en":
            path = ROOT / "Texts" / "Tractatus de herbis.html"
        elif lang == "pl":
            path = ROOT / "pl" / "Texts" / "Tractatus de herbis.html"
        else:
            path = ROOT / "la" / "Texts" / "Tractatus de herbis - Latin.html"
        path.write_text(source_page(lang, sections, pl_intro, images), encoding="utf-8", newline="")

    new_pages: list[dict] = []
    for key, gem in NEW_GEMS.items():
        content_texts: dict[str, tuple[str, str, str]] = {}
        for lang, sections in (("en", en), ("pl", pl), ("la", la)):
            title, desc, article = new_gem_html(gem["file"], lang, key, sections, images)
            folder = "Gems" if lang == "en" else f"{lang}/Gems"
            (ROOT / folder / gem["file"]).write_text(article, encoding="utf-8", newline="")
            content_texts[lang] = (title, desc, sections[key])
        en_title, en_desc, en_text = content_texts["en"]
        pl_title, pl_desc, pl_text = content_texts["pl"]
        la_title, la_desc, la_text = content_texts["la"]
        article_id = f"Gems/{Path(gem['file']).stem}"
        item = {
            "id": article_id, "href": f"Gems/{quote(gem['file'], safe='.-')} ".strip(), "title": en_title,
            "category": "gem", "description": en_desc, "searchText": en_text,
            "wordCount": len(en_text.split()), "featureImage": f"Images/{images[key]}" if key in images else "",
            "plTitle": pl_title, "plDescription": pl_desc, "plSearchText": pl_text,
            "laTitle": la_title, "laDescription": la_desc, "laSearchText": la_text,
            "characterCount": len(en_text), "plHref": f"pl/Gems/{quote(gem['file'], safe='.-')}",
            "laHref": f"la/Gems/{quote(gem['file'], safe='.-')}",
        }
        new_pages.append(item)

    source_en = " ".join(["The text below is translated from Old French as transmitted in the Livre des simples médecines, a later and slightly expanded version of the Tractatus de herbis."] + [en[x[0]] for x in SPECS])
    source_pl = " ".join([pl_intro] + [pl[x[0]] for x in SPECS])
    source_la = " ".join(la[x[0]] for x in SPECS)
    source_entry = {
        "id": "Texts/Tractatus de herbis", "href": "Texts/Tractatus%20de%20herbis.html",
        "title": "Tractatus de herbis", "category": "source",
        "description": "A medieval lapidary text in English translation from the Old French Livre des simples médecines.",
        "searchText": source_en, "wordCount": len(source_en.split()),
        "plTitle": "Tractatus de herbis", "plDescription": "Średniowieczny lapidariusz w polskim przekładzie z Livre des simples médecines.", "plSearchText": source_pl,
        "laTitle": "Tractatus de herbis", "laDescription": "Textus Latinus de lapidibus.", "laSearchText": source_la,
        "laHref": "la/Texts/Tractatus%20de%20herbis%20-%20Latin.html",
    }
    update_content_index(new_pages, source_entry)

    # Add complete source sections to the corresponding existing or new gem pages in all available languages.
    citations = {"Ambergris.html": ["ambergris"], **EXISTING_MAP}
    for basefile, section_keys in citations.items():
        is_new = basefile == "Ambergris.html"
        if is_new:
            gem_file = NEW_GEMS["ambergris"]["file"]
        else:
            gem_file = basefile if basefile.endswith(".html") else f"{basefile}.html"
        for lang, sections in (("en", en), ("pl", pl), ("la", la)):
            folder = "Gems" if lang == "en" else f"{lang}/Gems"
            path = ROOT / folder / gem_file
            if not path.exists():
                raise FileNotFoundError(path)
            for key in section_keys:
                add_citation(path, lang, key, sections, images, include_image=(not is_new))

    # Append catalog cards for the source and five newly classified stones.
    for lang, text_index in (("en", ROOT / "Texts/index.html"), ("pl", ROOT / "pl/Texts/index.html"), ("la", ROOT / "la/Texts/index.html")):
        insert_card(text_index, "t", source_index_card(lang))
    for lang in ("en", "pl", "la"):
        index_path = ROOT / ("Gems/index.html" if lang == "en" else f"{lang}/Gems/index.html")
        for key, gem in NEW_GEMS.items():
            insert_card(index_path, gem[lang][0].lower(), gem_index_card(lang, key))
    update_count(ROOT / "Texts/index.html", "12 entries", "13 entries")
    update_count(ROOT / "pl/Texts/index.html", "12 wpisów", "13 wpisów")
    update_count(ROOT / "la/Texts/index.html", "22 textus Latini", "23 textus Latini")
    update_count(ROOT / "Gems/index.html", "321 entries", "326 entries")
    update_count(ROOT / "pl/Gems/index.html", "321 wpisów", "326 wpisów")
    update_count(ROOT / "la/Gems/index.html", "321 gemmae et metalla Latine", "326 gemmae et metalla Latine")

    add_power_and_location_notes()

    credits = ROOT / "image-credits.html"
    credit_html = (
        '<section class="article-text"><h2 id="tractatus-de-herbis">Tractatus de herbis illustrations</h2>'
        '<p>The manuscript-style illustrations used with the Tractatus de herbis entries were extracted from the user-provided '
        '<em>Illustrated_Lapidary_English.pdf</em>. The PDF contains illustrations on pages 1–3, 5–13, and 15; pages 4, 14, and 16 have no embedded gem image.</p></section>'
    )
    credits_text = credits.read_text(encoding="utf-8")
    if "Tractatus de herbis illustrations" not in credits_text:
        marker = "</main>"
        pos = credits_text.rfind(marker)
        if pos < 0:
            pos = credits_text.rfind("</body>")
        credits_text = credits_text[:pos] + credit_html + credits_text[pos:]
        credits.write_text(credits_text, encoding="utf-8", newline="")

    print(f"Created 3 Tractatus source pages; extracted {len(images)} illustrations; created {len(NEW_GEMS)} new gems; added citations to {len(citations)} gem pages across en/pl/la.")


if __name__ == "__main__":
    main()
