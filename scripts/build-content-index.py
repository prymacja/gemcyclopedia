#!/usr/bin/env python3
"""Rebuild assets/content-index.js from the current article HTML.

Run from the repository root with: python scripts/build-content-index.py

Maintained search aliases live in scripts/data. Article titles, descriptions,
searchable text, counts, images, routes, and cross-links are read from the
website HTML on each run.
"""

from __future__ import annotations

import html
import json
import posixpath
import re
import sys
import unicodedata
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "assets" / "content-index.js"
ALIASES_PATH = ROOT / "scripts" / "data" / "search-aliases.json"
LOCAL_CODES = ("en", "pl", "la")
LOCALE_NAMES = {"en": "English", "pl": "Polski", "la": "Latin"}
EXCLUDED_SEARCH_IDS = {
    "home",
    "image-credits",
    "unresolved/amphikochlon",
    "Metals/List of metals",
    "__gems_browse__",
    "__locations_browse__",
    "__powers_browse__",
    "__texts_browse__",
}
BLOCK_TAGS = {
    "address", "article", "aside", "blockquote", "br", "dd", "div", "dl",
    "dt", "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2",
    "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "ol", "p",
    "pre", "section", "table", "tbody", "td", "tfoot", "th", "thead", "tr",
    "ul",
}
NAME_LABELS = {"name", "names", "nazwy", "nomen", "nomina"}
GENERIC_DESCRIPTIONS = {
    "latin source text",
    "source text",
    "tekst źródłowy",
    "tekst łaciński źródłowy",
}


def norm_space(value: str) -> str:
    return " ".join(value.split())


def normalize_name(value: str) -> str:
    value = unicodedata.normalize("NFKD", value.lower())
    value = "".join(char for char in value if not unicodedata.combining(char))
    return norm_space(value)


def safe_rel(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def clean_meta(value: str) -> str:
    value = html.unescape(value or "")
    value = re.sub(r"<\s*br\s*/?\s*>", " ", value, flags=re.I)
    value = re.sub(r"</\s*(?:p|div|li|h[1-6])\s*>", " ", value, flags=re.I)
    value = re.sub(r"<[^>]*>", "", value)
    return norm_space(value)


class ArticleParser(HTMLParser):
    """Collect only the article's own text, metadata, links and overview names."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.locale = ""
        self.current_page = ""
        self.meta_description = ""
        self.article_depth = 0
        self.article_title = ""
        self.h1_depth = 0
        self.h1_parts: list[str] = []
        self.text_parts: list[str] = []
        self.first_paragraphs: list[str] = []
        self.paragraph_depth = 0
        self.paragraph_parts: list[str] = []
        self.in_article_text = 0
        self.in_blockquote = 0
        self.in_editor_note = 0
        self.infobox_depth = 0
        self.feature_images: list[tuple[str, bool]] = []
        self.links: list[str] = []
        self.overview_depth = 0
        self.row: dict[str, str] | None = None
        self.cell_kind = ""
        self.cell_parts: list[str] = []
        self.name_values: list[str] = []
        self.suppress_text = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr = dict(attrs)
        classes = set((attr.get("class") or "").split())
        if tag == "html":
            self.locale = attr.get("data-locale") or ""
        elif tag == "body":
            self.current_page = attr.get("data-current-page") or ""
        elif tag == "meta" and (attr.get("name") or "").lower() == "description":
            self.meta_description = attr.get("content") or ""

        if tag == "article" and "article-content" in classes:
            self.article_depth += 1
            self.article_title = attr.get("data-page-title") or self.article_title
        if not self.article_depth:
            return

        if tag in {"script", "style", "template"}:
            self.suppress_text += 1
        if tag in BLOCK_TAGS:
            self.text_parts.append(" ")
        if tag == "h1":
            self.h1_depth += 1
        if tag == "div" and "article-text" in classes:
            self.in_article_text += 1
        if tag == "blockquote":
            self.in_blockquote += 1
        if tag in {"p", "li"}:
            if tag == "p":
                self.paragraph_depth += 1
                if self.paragraph_depth == 1:
                    self.paragraph_parts = []
        if tag in {"p", "div"} and "editor-note" in classes:
            self.in_editor_note += 1
        if tag in {"aside", "div"} and "article-infobox" in classes:
            self.infobox_depth += 1
        if tag == "img" and attr.get("src"):
            self.feature_images.append((attr["src"] or "", bool(self.infobox_depth)))
        if tag == "a" and attr.get("href"):
            self.links.append(attr["href"] or "")
        if tag == "sup":
            self.suppress_text += 1

        if tag == "table" and "overview-table" in classes:
            self.overview_depth += 1
        if self.overview_depth and tag == "tr":
            self.row = {"th": "", "td": ""}
        if self.overview_depth and tag in {"th", "td"}:
            self.cell_kind = tag
            self.cell_parts = []

    def handle_endtag(self, tag: str) -> None:
        if self.article_depth:
            if tag in BLOCK_TAGS:
                self.text_parts.append(" ")
            if tag == "h1" and self.h1_depth:
                self.h1_depth -= 1
            if tag == "blockquote" and self.in_blockquote:
                self.in_blockquote -= 1
            if tag == "div" and self.in_article_text:
                self.in_article_text -= 1
            if tag in {"p", "div"} and self.in_editor_note:
                self.in_editor_note -= 1
            if tag == "aside" and self.infobox_depth:
                self.infobox_depth -= 1
            if tag == "p" and self.paragraph_depth:
                self.paragraph_depth -= 1
                if self.paragraph_depth == 0:
                    paragraph = norm_space(" ".join(self.paragraph_parts))
                    if paragraph and not self.in_blockquote and not self.in_editor_note:
                        self.first_paragraphs.append(paragraph)
                    self.paragraph_parts = []
            if self.overview_depth and tag in {"th", "td"}:
                if self.row is not None and self.cell_kind:
                    self.row[self.cell_kind] = norm_space(" ".join(self.cell_parts))
                self.cell_kind = ""
                self.cell_parts = []
            if self.overview_depth and tag == "tr":
                if self.row is not None and normalize_name(self.row.get("th", "")).rstrip(":") in NAME_LABELS:
                    if self.row.get("td"):
                        self.name_values.append(self.row["td"])
                self.row = None
            if tag == "table" and self.overview_depth:
                self.overview_depth -= 1
            if tag in {"script", "style", "template", "sup"} and self.suppress_text:
                self.suppress_text -= 1
            if tag == "article":
                self.article_depth -= 1

    def handle_data(self, data: str) -> None:
        if not self.article_depth or self.suppress_text:
            return
        self.text_parts.append(data)
        if self.h1_depth:
            self.h1_parts.append(data)
        if self.paragraph_depth:
            self.paragraph_parts.append(data)
        if self.overview_depth and self.cell_kind:
            self.cell_parts.append(data)

    @property
    def title(self) -> str:
        return norm_space(" ".join(self.h1_parts)) or norm_space(self.article_title)

    @property
    def article_text(self) -> str:
        return norm_space(" ".join(self.text_parts))

    @property
    def description(self) -> str:
        description = clean_meta(self.meta_description)
        invalid_markup = "<" in description or ">" in description
        if description.lower() not in GENERIC_DESCRIPTIONS and not invalid_markup:
            return description
        # Source templates used to emit a generic "Latin source text" teaser.
        # Fall back to the first substantive content paragraph from the page.
        for paragraph in self.first_paragraphs:
            if len(paragraph) >= 35 and not paragraph.lower().startswith(("open source", "open cited", "otwórz tekst", "otwórz cytowany")):
                return paragraph
        return "" if invalid_markup or description.lower() in GENERIC_DESCRIPTIONS else description

    def feature_image(self, route: str) -> str:
        # Prefer an infobox image, then the first substantive image in the article
        # (often the first subtype panel). A number of valid articles have no
        # image in the overview table but do include documented subtype images.
        candidates = sorted(self.feature_images, key=lambda item: not item[1])
        for src, _is_infobox in candidates:
            resolved = image_route(route, src)
            if resolved:
                return resolved
        return ""


def read_html(path: Path) -> ArticleParser:
    parser = ArticleParser()
    parser.feed(path.read_text(encoding="utf-8-sig"))
    return parser


def bump_content_index_cache_version() -> tuple[int, int | None]:
    pattern = re.compile(rb"content-index\.js\?v=(\d+)")
    page_paths = [
        path for path in ROOT.rglob("*.html")
        if not safe_rel(path).startswith((".git/", ".agents/", "tmp/"))
    ]
    versions = []
    for path in page_paths:
        versions.extend(int(value) for value in pattern.findall(path.read_bytes()))
    if not versions:
        return 0, None

    next_version = max(versions) + 1
    replacement = f"content-index.js?v={next_version}".encode("ascii")
    changed = 0
    for path in page_paths:
        original = path.read_bytes()
        updated, count = pattern.subn(replacement, original)
        if count and updated != original:
            path.write_bytes(updated)
            changed += 1
    return changed, next_version


def category_for(page_id: str, old_category: str | None = None) -> str:
    prefix = page_id.split("/", 1)[0]
    if prefix == "Metals":
        return "metal"
    if old_category:
        return old_category
    return {
        "Gems": "gem",
        "Powers": "power",
        "Locations": "location",
        "Texts": "source",
    }.get(prefix, "article")


def image_route(route: str, src: str) -> str:
    parts = urlsplit(src)
    if parts.scheme or parts.netloc or not parts.path:
        return ""
    resolved = posixpath.normpath(posixpath.join(posixpath.dirname(route), unquote(parts.path)))
    if resolved.startswith("../") or resolved == "..":
        return ""
    return resolved


def route_destination(source_route: str, href: str) -> str:
    parts = urlsplit(href)
    if parts.scheme or parts.netloc:
        return ""
    raw_path = unquote(parts.path)
    if not raw_path:
        return source_route
    destination = posixpath.normpath(posixpath.join(posixpath.dirname(source_route), raw_path))
    return "" if destination.startswith("../") or destination == ".." else destination


def article_candidates(
    page_locales: dict[str, dict[str, str]],
    parsers: dict[str, ArticleParser],
    body_ids: set[str],
) -> list[str]:
    ids: set[str] = set()
    for page_id, routes in page_locales.items():
        if page_id in EXCLUDED_SEARCH_IDS or page_id not in body_ids:
            continue
        if not any(code in routes for code in LOCAL_CODES):
            continue
        if any(parsers.get(route) and parsers[route].title for route in routes.values()):
            prefix = page_id.split("/", 1)[0]
            if prefix in {"Gems", "Metals", "Powers", "Locations", "Texts"}:
                ids.add(page_id)
    return sorted(ids, key=lambda value: value.casefold())


def main() -> int:
    if not INDEX_PATH.exists():
        raise SystemExit(f"Missing {INDEX_PATH}")
    original = json.loads(INDEX_PATH.read_text(encoding="utf-8-sig").split("=", 1)[1].strip().rstrip(";"))
    old_pages = {page["id"]: page for page in original.get("pages", [])}
    raw_routes = original.get("pageLocales", {})
    routes: dict[str, dict[str, str]] = defaultdict(dict)
    parsers: dict[str, ArticleParser] = {}
    files_by_id: dict[str, dict[str, str]] = defaultdict(dict)

    for path in sorted(ROOT.rglob("*.html")):
        rel = safe_rel(path)
        if rel.startswith((".git/", ".agents/", "tmp/")):
            continue
        parser = read_html(path)
        if not parser.current_page or parser.locale not in LOCAL_CODES:
            continue
        page_id = parser.current_page
        routes[page_id][parser.locale] = rel
        files_by_id[page_id][parser.locale] = rel
        parsers[rel] = parser

    body_ids = set(routes)

    # Also retain any newly added redirect target maps that still correspond to files.
    # The static redirects themselves are never included in the searchable page set.
    route_to_id: dict[str, str] = {}
    for page_id, localized_routes in files_by_id.items():
        for route in localized_routes.values():
            route_to_id[route] = page_id

    redirect_to_target: dict[str, str] = {}
    location_call = re.compile(r"(?:window\.)?location\.replace\(\s*['\"]([^'\"]+)['\"]", re.I)
    refresh_call = re.compile(r"http-equiv=['\"]?refresh['\"]?[^>]+content=['\"]\s*\d+\s*;\s*url=([^'\"]+)", re.I)
    for path in sorted(ROOT.rglob("*.html")):
        rel = safe_rel(path)
        if rel.startswith((".git/", ".agents/", "tmp/")) or rel in parsers:
            continue
        try:
            raw = path.read_text(encoding="utf-8-sig")
        except (OSError, UnicodeError):
            continue
        match = location_call.search(raw) or refresh_call.search(raw)
        if match:
            target = route_destination(rel, match.group(1).replace("\\", "/"))
            if target:
                redirect_to_target[rel] = target

    page_ids = article_candidates(routes, parsers, body_ids)
    pages: list[dict[str, object]] = []
    localized_by_id: dict[str, dict[str, ArticleParser]] = {}
    route_by_id: dict[str, dict[str, str]] = {}
    for page_id in page_ids:
        available = {locale: route for locale, route in files_by_id[page_id].items() if route in parsers and parsers[route].title}
        if not available:
            continue
        localized_by_id[page_id] = {locale: parsers[route] for locale, route in available.items()}
        route_by_id[page_id] = available
        primary_locale = "en" if "en" in available else "la" if "la" in available else "pl"
        primary = localized_by_id[page_id][primary_locale]
        primary_route = available[primary_locale]
        title = primary.title
        desc = primary.description
        body = primary.article_text
        record: dict[str, object] = {
            "id": page_id,
            "href": primary_route,
            "title": title,
            "category": category_for(page_id, old_pages.get(page_id, {}).get("category")),
            "description": desc,
            "searchText": body,
            "wordCount": len(body.split()),
            "characterCount": len(body),
        }
        feature = primary.feature_image(primary_route)
        if feature:
            record["featureImage"] = feature
        for locale, prefix in (("pl", "pl"), ("la", "la")):
            localized = localized_by_id[page_id].get(locale)
            if not localized:
                continue
            record[f"{prefix}Title"] = localized.title
            record[f"{prefix}Description"] = localized.description
            record[f"{prefix}SearchText"] = localized.article_text
        pages.append(record)

    page_ids_set = {page["id"] for page in pages}
    seed_aliases = json.loads(ALIASES_PATH.read_text(encoding="utf-8")) if ALIASES_PATH.exists() else {}

    # Supplement maintained aliases with visible Overview names. Include metals
    # in collision detection so a shared name (for example, chalybs) cannot be
    # assigned as a one-to-one alias to only one article.
    name_targets: dict[str, set[str]] = defaultdict(set)
    for page_id, localized in localized_by_id.items():
        if category_for(page_id, old_pages.get(page_id, {}).get("category")) not in {"gem", "metal"}:
            continue
        for parser in localized.values():
            for value in parser.name_values:
                # Superscript citation marks may be literal Unicode characters
                # inside links rather than <sup> elements; they are not names.
                value = re.sub(r"[⁰¹²³⁴⁵⁶⁷⁸⁹]+", "", value)
                for candidate in re.split(r"\s*;\s*", value):
                    # Several historical name cells place source-reference
                    # numbers after a name as ordinary digits, e.g. "Par 1 2".
                    candidate = re.sub(r"(?:\s+\d+)+\s*$", "", candidate)
                    candidate = norm_space(candidate.strip(" .,:;–—"))
                    if not candidate:
                        continue
                    # Overview cells often show a localized spelling followed
                    # by its source form in parentheses, e.g. "Elektrum
                    # (Electrum)". Index each independently so collisions with
                    # another page's title remain detectable.
                    variants = [candidate, re.sub(r"\s*\([^()]*\)", "", candidate)]
                    variants.extend(re.findall(r"\(([^()]*)\)", candidate))
                    for variant in variants:
                        normalized = normalize_name(norm_space(variant.strip(" .,:;–—")))
                        if normalized and any(char.isalpha() for char in normalized):
                            name_targets[normalized].add(page_id)
    # Treat a term as a one-to-one alias only if it resolves to one page across
    # both the names tables and localized titles. This also audits curated seed
    # aliases: a hand-maintained target must not override a visible collision or
    # contradict the sole article that actually displays the name. Context-
    # dependent names remain searchable as article text without a false badge.
    generated_targets: dict[str, set[str]] = defaultdict(set)
    for normalized, targets in name_targets.items():
        generated_targets[normalized].update(targets)
    for page_id, localized in localized_by_id.items():
        for parser in localized.values():
            normalized = normalize_name(parser.title)
            if normalized:
                generated_targets[normalized].add(page_id)
    aliases: dict[str, str] = {}
    for name, target in seed_aliases.items():
        normalized = normalize_name(name)
        if target not in page_ids_set or not normalized:
            continue
        visible_targets = generated_targets.get(normalized, set())
        if visible_targets and visible_targets != {target}:
            continue
        aliases[normalized] = target
    for normalized, targets in generated_targets.items():
        if normalized not in aliases and len(targets) == 1:
            aliases[normalized] = next(iter(targets))

    links: dict[str, list[str]] = {}
    searchable_paths = {route: page_id for page_id, localized_routes in route_by_id.items() for route in localized_routes.values()}
    # Resolve relative links, including old redirect files, to canonical records.
    def target_id(source_route: str, href: str) -> str:
        destination = route_destination(source_route, href)
        if not destination:
            return ""
        seen: set[str] = set()
        while destination in redirect_to_target and destination not in seen:
            seen.add(destination)
            destination = redirect_to_target[destination]
        return searchable_paths.get(destination, route_to_id.get(destination, ""))

    for page_id, localized in localized_by_id.items():
        outgoing: set[str] = set()
        for locale, parser in localized.items():
            source_route = route_by_id[page_id][locale]
            for href in parser.links:
                destination_id = target_id(source_route, href)
                if destination_id and destination_id != page_id and destination_id in page_ids_set:
                    outgoing.add(destination_id)
        links[page_id] = sorted(outgoing, key=lambda value: value.casefold())

    backlinks: dict[str, list[str]] = {
        page_id: [] for page_id in sorted(page_ids_set, key=str.casefold)
    }
    for source_id, targets in links.items():
        for target_id_value in targets:
            backlinks[target_id_value].append(source_id)
    for source_ids in backlinks.values():
        source_ids.sort(key=lambda value: value.casefold())

    ui = original.get("ui", {})
    # Older static pages render the rail label as plain text rather than a
    # data-i18n node. Keep the localized value in the generated index so the
    # runtime can translate every legacy and generated page consistently.
    ui.setdefault("en", {}).setdefault("discover", "DISCOVER")
    ui.setdefault("pl", {}).setdefault("discover", "ODKRYWAJ")
    ui.setdefault("la", {}).setdefault("discover", "INSPICE")
    result = {
        "pages": pages,
        "links": links,
        "backlinks": backlinks,
        "ui": ui,
        "locale": "en",
        "locales": [{"code": code, "name": LOCALE_NAMES[code]} for code in LOCAL_CODES],
        "pageLocales": {key: routes[key] for key in sorted(routes, key=lambda value: value.casefold())},
        "aliases": {key: aliases[key] for key in sorted(aliases)},
    }

    # Validate that all records and paths are internally consistent before write.
    ids = {page["id"] for page in pages}
    if len(ids) != len(pages):
        raise SystemExit("Duplicate searchable page IDs")
    for page in pages:
        for key in ("href",):
            if not (ROOT / page[key]).is_file():
                raise SystemExit(f"Missing {key} for {page['id']}: {page[key]}")
        for key, route in routes.get(page["id"], {}).items():
            if not (ROOT / route).is_file():
                raise SystemExit(f"Missing {key} route for {page['id']}: {route}")
    bad_aliases = {name: target for name, target in aliases.items() if target not in ids}
    bad_links = {page_id: [target for target in targets if target not in ids] for page_id, targets in links.items()}
    bad_links = {page_id: targets for page_id, targets in bad_links.items() if targets}
    bad_backlinks = {
        target_id: [source_id for source_id in source_ids if target_id not in links.get(source_id, [])]
        for target_id, source_ids in backlinks.items()
    }
    bad_backlinks = {target_id: source_ids for target_id, source_ids in bad_backlinks.items() if source_ids}
    if bad_aliases or bad_links:
        raise SystemExit(f"Invalid index references: aliases={len(bad_aliases)} links={len(bad_links)}")
    if bad_backlinks or set(links) != ids or set(backlinks) != ids:
        raise SystemExit(
            "Invalid link graph: "
            f"outgoing keys={len(links)}/{len(ids)}, backlinks={len(bad_backlinks)}, "
            f"backlink keys={len(backlinks)}/{len(ids)}"
        )

    serialized = "window.GEMCYCLOPEDIA_DATA = " + json.dumps(result, ensure_ascii=False, separators=(",", ":")) + ";\n"
    existing_index = INDEX_PATH.read_text(encoding="utf-8-sig") if INDEX_PATH.exists() else ""
    if existing_index != serialized:
        changed_pages, next_version = bump_content_index_cache_version()
        INDEX_PATH.write_text(serialized, encoding="utf-8")
        if next_version is not None:
            print(f"Updated content-index cache URL to v{next_version} in {changed_pages} HTML pages.")
    print(
        f"Built {len(pages)} searchable pages, {len(links)} outgoing and "
        f"{len(backlinks)} backlink lists, "
        f"{len(routes)} language routes, {len(aliases)} aliases."
    )
    for locale in LOCAL_CODES:
        available = sum(locale in routes.get(page["id"], {}) for page in pages)
        print(f"  {locale}: {available} searchable pages")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        print(f"Index build failed: {error}", file=sys.stderr)
        raise SystemExit(1)
