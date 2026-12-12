import json
import re
from pathlib import Path
from bs4 import BeautifulSoup, Doctype

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "scripts" / "data"
SOURCES = [
    ("beda", "lapidary-beda-translations.json", "Texts/Latin/excerptiones-pseudo-bedae-de-duodecim-lapidibus", "On Twelve Stones — Pseudo-Bedan Collectanea"),
    ("augustine", "lapidary-augustine-translations.json", "Texts/Latin/de-duodecim-lapidibus-pseudo-augustini", "On the Twelve Stones — Pseudo-Augustinian Text (PL 40)"),
    ("gloss", "lapidary-gloss-translations.json", "Texts/Latin/tractatus-de-duodecim-lapidibus-testis-sangallensis-74", "Tractatus de duodecim lapidibus — St Gallen witness"),
]
FILES = {
    "beda": {"en": "On_Twelve_Stones_Pseudo_Bedan.html", "pl": "On_Twelve_Stones_Pseudo_Bedan.html"},
    "augustine": {"en": "On_the_Twelve_Stones_Pseudo_Augustinian.html", "pl": "On_the_Twelve_Stones_Pseudo_Augustinian.html"},
    "gloss": {"en": "Tractatus_de_duodecim_lapidibus_St_Gallen.html", "pl": "Tractatus_de_duodecim_lapidibus_St_Gallen.html"},
}
TEMPLATES = {"en": ROOT / "Texts" / "Ambrose - Hexaemeron V.11.33 Pearl.html", "pl": ROOT / "pl" / "Texts" / "Ambrose - Hexaemeron V.11.33 Pearl.html"}
INDEXES = {"en": ROOT / "Texts" / "index.html", "pl": ROOT / "pl" / "Texts" / "index.html"}
TEXTS = {
    "en": {"label": "Source library", "kind": "Source text", "brand": "Gemcyclopedia"},
    "pl": {"label": "Biblioteka źródeł", "kind": "Tekst źródłowy", "brand": "Gemcyklopedia"},
}

def make_page(locale, page_id, title, intro, sections, target):
    soup = BeautifulSoup(TEMPLATES[locale].read_text(encoding="utf-8-sig"), "html.parser")
    html = soup.html
    html["lang"] = locale
    html["data-locale"] = locale
    body = soup.body
    body["data-current-page"] = page_id
    title_node = soup.select_one("title")
    if title_node:
        title_node.string = f"{title} · {TEXTS[locale]['brand']}"
    description = soup.select_one('meta[name="description"]')
    if description:
        description["content"] = intro
    heading = soup.select_one("article.article-content h1")
    heading.string = title
    article = soup.select_one("article.article-content")
    article["data-page-title"] = title
    text = soup.select_one("article .article-text")
    text.clear()
    intro_p = soup.new_tag("p")
    em = soup.new_tag("em")
    em.string = intro
    intro_p.append(em)
    text.append(intro_p)
    toc = []
    for i, section in enumerate(sections, 1):
        h = soup.new_tag("h2", id=f"stone-{i}")
        h.string = section["heading"]
        p = soup.new_tag("p")
        p.string = section["text"]
        text.append(h)
        text.append(p)
        toc.append((f"#stone-{i}", section["heading"]))
    # Replace the template navigation labels and activate the current language.
    for node in soup.select("#language-select option"):
        if node.get("value") == locale:
            node["selected"] = ""
        else:
            node.attrs.pop("selected", None)
    nav = soup.select_one(".right-rail .toc")
    if nav:
        nav.clear()
        for href, label in toc:
            a = soup.new_tag("a", href=href, **{"class": "toc-level-2"})
            a.string = label
            nav.append(a)
    # Remove unrelated template backlinks.
    backlinks = soup.select_one(".backlinks")
    if backlinks:
        backlinks.decompose()
    # Ensure source breadcrumb and article type describe the generated source.
    breadcrumb = soup.select_one(".breadcrumbs")
    if breadcrumb:
        last = breadcrumb.find_all("a")[-1] if breadcrumb.find_all("a") else None
        if last:
            last["href"] = "index.html"
            last.string = TEXTS[locale]["label"]
    page = soup.select_one(".article-toolbar .page-type")
    if page:
        page.string = TEXTS[locale]["kind"]
    target.parent.mkdir(parents=True, exist_ok=True)
    write_html(target, soup)


def write_html(path, soup):
    for node in list(soup.contents):
        if isinstance(node, Doctype):
            node.extract()
    path.write_text("<!DOCTYPE html>\n" + str(soup).lstrip(), encoding="utf-8")


def entry_count_label(locale, count):
    if locale == "en":
        return f"{count} entries"
    if count == 1:
        return "1 źródło"
    last_two = count % 100
    last = count % 10
    noun = "źródła" if 2 <= last <= 4 and not 12 <= last_two <= 14 else "źródeł"
    return f"{count} {noun}"

def update_index(locale, cards):
    path = INDEXES[locale]
    soup = BeautifulSoup(path.read_text(encoding="utf-8-sig"), "html.parser")
    generated_hrefs = {card[2] for card in cards}
    for existing in soup.select(".alpha-group a.index-card"):
        if existing.get("href") in generated_hrefs:
            existing.decompose()
    intro = soup.select_one(".index-intro")
    count = intro.select_one(".eyebrow")
    for letter, title, href, summary in cards:
        section = soup.select_one(f"section.alpha-group#letter-{letter.lower()}")
        if not section:
            section = soup.new_tag("section", id=f"letter-{letter.lower()}", **{"class": "alpha-group"})
            h = soup.new_tag("h2"); h.string = letter.upper(); section.append(h)
            grid = soup.new_tag("div", **{"class": "index-grid"}); section.append(grid)
            next_letter = next((s for s in soup.select("section.alpha-group") if s.select_one("h2") and s.select_one("h2").get_text(strip=True).lower() > letter.lower()), None)
            if next_letter: next_letter.insert_before(section)
            else: soup.select_one("main.main-column").append(section)
            links = intro.select_one(".letter-nav")
            a = soup.new_tag("a", href=f"#letter-{letter.lower()}"); a.string = letter.upper(); links.append(a)
        grid = section.select_one(".index-grid")
        a = soup.new_tag("a", href=href, **{"class": "index-card"})
        t = soup.new_tag("span", **{"class": "index-card-title"}); t.string = title
        d = soup.new_tag("span", **{"class": "index-card-summary"}); d.string = summary
        a.extend([t, d]); grid.append(a)
    count.string = entry_count_label(locale, len(soup.select(".alpha-group a.index-card")))
    write_html(path, soup)

def main():
    cards = {"en": [], "pl": []}
    for key, filename, page_id, _ in SOURCES:
        data = json.loads((DATA / filename).read_text(encoding="utf-8"))
        for locale in ("en", "pl"):
            obj = data[locale]
            locale_root = ROOT / "pl" if locale == "pl" else ROOT
            dest = locale_root / "Texts" / FILES[key][locale]
            make_page(locale, page_id, obj["title"], obj["intro"], obj["sections"], dest)
            if locale == "en":
                stale_copy = ROOT / "en" / "Texts" / FILES[key][locale]
                stale_copy.unlink(missing_ok=True)
            letter = re.sub(r"[^A-Za-z]", "", obj["title"])[0].upper()
            href = FILES[key][locale]
            summary = obj["intro"][:160].rsplit(" ", 1)[0] + "…"
            cards[locale].append((letter, obj["title"], href, summary))
    for locale in ("en", "pl"):
        update_index(locale, cards[locale])
    print("Built six translated source pages and added them to the English and Polish source indexes.")

if __name__ == "__main__":
    main()
