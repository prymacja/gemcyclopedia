"""Integrate the reviewed twelve-stone lapidaries into the existing site articles."""
import csv
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "scripts" / "data"
LOCALES = ("en", "pl", "la")
SOURCE_FILES = {
    "beda": ("On_Twelve_Stones_Pseudo_Bedan", "Collectanea pseudo-Bedae"),
    "augustine": ("On_the_Twelve_Stones_Pseudo_Augustinian", "PL 40"),
    "gloss": ("Tractatus_de_duodecim_lapidibus_St_Gallen", "Glossa Ordinaria"),
}
LABELS = {
    "en": ("Lapidary accounts", "Open cited source"),
    "pl": ("Przekazy lapidariów", "Otwórz cytowane źródło"),
    "la": ("Traditiones lapidariae", "Textum fontis lege"),
}
SUPERSCRIPTS = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
LOCATION_NOTES = (
    ("Scythia", "emerald", "Emerald", "augustine", 4, "Scythia", "Scytia"),
    ("Italy", "sicily", "Emerald", "gloss", 4, "Sicily", "Sycylia"),
    ("India", "chrysopassus", "Chrysopassus", "gloss", 10, "India", "Indie"),
    ("Egypt", "topazon", "Topaz", "gloss", 9, "Topazon (island)", "Topazon (wyspa)"),
    ("Egypt", "red-sea", "Sapphire", "beda", 2, "Red Sea (regional waters)", "Morze Czerwone (wody regionu)"),
    ("Arabia", "red-sea", "Sapphire", "beda", 2, "Red Sea (regional waters)", "Morze Czerwone (wody regionu)"),
)
POWER_NOTES = {
    "Fire, Heat, and Light": (
        ("heat-and-cold", "Beryl", "beda", 9), ("heat-and-cold", "Beryl", "gloss", 8),
        ("fire-and-ignition", "Asbestos", "beda", 4), ("fire-and-ignition", "Chrysolite", "beda", 1),
        ("light-and-radiance", "Sapphire", "gloss", 2), ("light-and-radiance", "Ruby", "beda", 6),
    ),
    "Protection and Warding": (
        ("against-poison-venom-and-harmful-creatures", "Agate", "beda", 12),
        ("against-poison-venom-and-harmful-creatures", "Sard", "beda", 3),
    ),
    "Attraction and Material Transformations": (
        ("attraction-and-repulsion", "Chalcedony", "gloss", 3),
    ),
    "Weather and Waters": (
        ("light-visibility-and-atmospheric-appearances", "Hyacinth", "gloss", 11),
        ("light-visibility-and-atmospheric-appearances", "Ceraunium", "beda", 7),
    ),
    "Healing": (
        ("other-named-ailments", "Agate", "beda", 12),
    ),
}


def locale_root(locale):
    return ROOT if locale == "en" else ROOT / locale


def read(path):
    return BeautifulSoup(path.read_text(encoding="utf-8-sig"), "html.parser")


def write(path, soup):
    path.write_text(str(soup), encoding="utf-8")


def tag(soup, name, text=None, **attrs):
    node = soup.new_tag(name, attrs=attrs)
    if text is not None:
        node.string = text
    return node


def add_toc(soup, anchor, title, level=2):
    toc = soup.select_one(".right-rail .toc")
    if toc and not toc.select_one(f'a[href="#{anchor}"]'):
        toc.append(tag(soup, "a", title, href="#" + anchor, **{"class": f"toc-level-{level}"}))


def source_sections():
    sections = {}
    for key, (translated, latin) in SOURCE_FILES.items():
        file = f"Anonymous - De duodecim lapidibus {latin} - Latin.html"
        soup = read(ROOT / "la" / "Texts" / file)
        headings = soup.select(".article-text h3")[:12]
        assert len(headings) == 12, file
        data = json.loads((DATA / f"lapidary-{key}-translations.json").read_text(encoding="utf-8"))
        for loc in LOCALES:
            title = soup.h1.get_text(strip=True) if loc == "la" else data[loc]["title"]
            for idx, h in enumerate(headings, 1):
                if loc == "la":
                    heading, passage = h.get_text(strip=True), h.find_next_sibling("p").get_text(" ", strip=True)
                    href = f"../Texts/{quote(file)}#{h['id']}"
                else:
                    section = data[loc]["sections"][idx - 1]
                    heading, passage = section["heading"], section["text"]
                    href = f"../Texts/{translated}.html#stone-{idx}"
                sections[(loc, key, idx)] = (f"{title} · {heading}", passage, href)
    return sections


def cited_paragraph(soup, text, label, href):
    p = tag(soup, "p", text + " ")
    p.append(tag(soup, "a", label, href=href))
    return p


def update_gem(locale, gem, notes, sections):
    root = locale_root(locale)
    path = root / "Gems" / f"{gem}.html"
    soup = read(path)
    text = soup.select_one(".article-text")
    heading, link_text, *_ = LABELS[locale]
    sources = text.select_one("#fontes" if locale == "la" else "#sources")
    assert sources is not None, path
    old_account = text.select_one("#lapidary-accounts")
    if old_account:
        for sibling in old_account.find_next_siblings():
            if sibling.name != "p":
                break
            sibling.decompose()
        old_account.decompose()
        for key in SOURCE_FILES:
            old = text.find(id=f"lapidary-{key}")
            if old is None:
                continue
            if locale == "la":
                linked = old.parent.select_one("a[href]")["href"]
                for a in sources.find_next_sibling("ol").find_all("a", href=linked):
                    a.parent.decompose()
                old.parent.decompose()
            else:
                link, block = old.find_next_siblings(limit=2)
                link.decompose()
                block.decompose()
                old.decompose()
        for link in soup.select('.right-rail .toc a[href^="#lapidary-"]'):
            link.decompose()
    overview = tag(soup, "h2", heading, id="lapidary-accounts")
    (text.select_one("#testimonia") if locale == "la" else sources).insert_before(overview)
    add_toc(soup, "lapidary-accounts", heading)

    existing_numbers = [int(m[1]) for h in text.select("h3") if (m := re.match(r"\s*(\d+)\.", h.get_text(strip=True)))]
    number = max(existing_numbers, default=0)
    for note in notes:
        key, index = note["source"], int(note["section"])
        label, passage, href = sections[locale, key, index]
        number += 1
        anchor = f"lapidary-{key}"
        marker = "†" if locale == "la" else str(number).translate(SUPERSCRIPTS)
        ref = tag(soup, "a", marker, href=f"#{anchor}", title=label, **{"aria-label": label})
        p = tag(soup, "p", note[locale] + " ")
        p.append(ref)
        overview.insert_after(p)
        overview = p
        link = tag(soup, "p")
        link.append(tag(soup, "a", link_text, href=href))
        if gem == "Ceraunium":
            link.extend([" · ", tag(soup, "a", "Peter Kitson (1983), p. 108", href="https://doi.org/10.1017/S0263675100003355")])
        if locale == "la":
            witness = tag(soup, "section", **{"class": "latin-testimony"})
            witness.extend([tag(soup, "h3", label, id=anchor), tag(soup, "p", passage), link])
            sources.insert_before(witness)
            item = tag(soup, "li")
            item.append(tag(soup, "a", label, href=href))
            sources.find_next_sibling("ol").append(item)
        else:
            text.extend([tag(soup, "h3", f"{number}. {label}", id=anchor), link])
            quote_node = tag(soup, "blockquote")
            quote_node.append(tag(soup, "p", passage))
            text.append(quote_node)
        add_toc(soup, anchor, label, 3)
    write(path, soup)


def typed_name(root, gem):
    return read(root / "Gems" / f"{gem}.html").h1.get_text(strip=True)


def cross_reference(soup, loc, row, sections):
    key, index = row["source"], int(row["section"])
    passage, _, _ = sections[loc, key, index]
    return cited_paragraph(soup, row[loc], passage, f"../Gems/{row['gem']}.html#lapidary-{key}")


def update_locations(loc, notes, sections):
    root = locale_root(loc)
    for location, anchor, gem, key, idx, en_title, pl_title in LOCATION_NOTES:
        path = root / "Locations" / f"{location}.html"
        soup = read(path)
        article = soup.select_one(".article-text")
        heading = article.find(id=anchor)
        title = en_title if loc == "en" else pl_title
        gem_href = f"../Gems/{gem}.html"
        gem_name = typed_name(root, gem)
        if heading is None:
            heading = tag(soup, "h2", title, id=anchor)
            article.append(heading)
            add_toc(soup, anchor, title)
        paragraph = cross_reference(soup, loc, notes[gem, key, idx], sections)
        if not article.select_one(f'a[href="{paragraph.a["href"]}"]'):
            if heading.name == "h2":
                subheading = tag(soup, "h3", id=f"{anchor}-{gem.lower()}")
                subheading.append(tag(soup, "a", gem_name, href=gem_href))
                heading.insert_after(subheading)
                subheading.insert_after(paragraph)
                add_toc(soup, subheading["id"], gem_name, 3)
            else:
                heading.find_next_sibling("p").insert_after(paragraph)
        if heading.name == "h2":
            table = article.select_one("#index + table")
            row = next((r for r in table.select("tr") if r.find(["th", "td"]).get_text(strip=True) == title), None)
            if row is None:
                row = tag(soup, "tr")
                cell = tag(soup, "td")
                cell.append(tag(soup, "a", title, href="#" + anchor))
                row.extend([cell, tag(soup, "td")])
                (table.tbody or table).append(row)
            cell = row.find_all("td")[-1]
            if not cell.select_one(f'a[href="{gem_href}"]'):
                if cell.get_text(strip=True):
                    cell.append(", ")
                cell.append(tag(soup, "a", gem_name, href=gem_href))
        write(path, soup)


def update_powers(loc, notes, sections):
    root = locale_root(loc)
    for name, additions in POWER_NOTES.items():
        path = root / "Powers" / f"{name}.html"
        soup = read(path)
        article = soup.select_one(".article-text")
        for category, gem, key, idx in additions:
            group = article.find(id=category)
            gem_href = f"../Gems/{gem}.html"
            heading = None
            boundary = None
            for sibling in group.next_siblings:
                if sibling.name == "h2":
                    boundary = sibling
                    break
                if sibling.name == "h3" and sibling.a and sibling.a.get("href") == gem_href:
                    heading = sibling
            paragraph = cross_reference(soup, loc, notes[gem, key, idx], sections)
            if heading is None:
                gem_name = typed_name(root, gem)
                heading = tag(soup, "h3", id=f"{category}-{gem.lower()}")
                heading.append(tag(soup, "a", gem_name, href=gem_href))
                if boundary:
                    boundary.insert_before(heading)
                else:
                    article.append(heading)
                add_toc(soup, heading["id"], gem_name, 3)
                index = article.select_one(f'#index + ul a[href$="#{category}"]')
                if index:
                    count = index.next_sibling
                    if count is not None:
                        count.replace_with(re.sub(r"\d+", lambda m: str(int(m[0]) + 1), str(count), count=1))
            found = False
            for sibling in heading.find_next_siblings():
                if sibling.name in ("h2", "h3"):
                    break
                if sibling.select_one(f'a[href="{paragraph.a["href"]}"]'):
                    found = True
                    break
            if not found:
                heading.insert_after(paragraph)
        write(path, soup)


def main():
    with (DATA / "lapidary-gem-notes.tsv").open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file, delimiter="\t"))
    groups = defaultdict(list)
    for row in rows:
        groups[row["gem"]].append(row)
    sections = source_sections()
    for locale in LOCALES:
        for gem, notes in groups.items():
            update_gem(locale, gem, notes, sections)
    by_reference = {(r["gem"], r["source"], int(r["section"])): r for r in rows}
    for locale in ("en", "pl"):
        update_locations(locale, by_reference, sections)
        update_powers(locale, by_reference, sections)
    print(f"Integrated {len(rows)} passages into {len(groups)} gem articles per language.")


if __name__ == "__main__":
    main()
