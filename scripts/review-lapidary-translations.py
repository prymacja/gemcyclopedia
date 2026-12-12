"""Apply the editorial corrections from the review of the three lapidaries."""
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "scripts" / "data"
CALCEDONIUS = {
    "la": "Calcedonius colorem pallentis lucernae habet. Fulget sub divo, in domo obscurus. Omnibus sculptentium argumentis resistit. Radio solis vel digitorum excandens, paleas ad se trahit. Significat flammam internae caritatis sanctorum, qui foris despecti lucent in occulto; quia caritas in abscondito bona agit et in secreto conscientiae suae. Quantum ad hoc quod se celat et alios operatione sua latet, non lucet; sed cum aliis praedicare iubetur, tunc apparet quid fulgoris habeat interius. Sculpentibus resistit, quia intus ad visa saeculi fortis et inserabilis est. A nullo vinci potest; vel si quis eam vult suscipere et pingere adulatoria laude, resistit, non ei cedit, quia vanam gloriam contemnit. Et hi tales calefacti radiis solis veri, id est Christi, vel digito, id est Spiritu Sancto, qui contrectati paleas, id est peccatores et fragiles, ad se trahunt sibique coniungunt.",
    "en": "Chalcedony has the colour of a faintly burning lamp. It shines in the open air and is dark indoors. It resists every device of the engravers. Heated by a ray of sunlight or by the fingers, it draws chaff to itself. It signifies the inward flame of charity in the saints, who are despised outwardly but shine in secret. Charity does good in hiding, in the secrecy of its own conscience. Insofar as it conceals itself and keeps its deeds hidden from others, it does not shine. When it is commanded to preach to others, however, its inward brightness appears. It resists engravers because inwardly it is strong and impervious to worldly sights. No one can overcome it. If anyone tries to take it up and paint it with flattering praise, it resists and yields nothing, for it scorns vainglory. Those who are warmed by the rays of the true Sun, that is, Christ, or by the finger, that is, the Holy Spirit, draw chaff to themselves when touched, drawing sinners and the frail and joining them to themselves.",
    "pl": "Chalcedon ma barwę słabo płonącej lampy. Błyszczy pod gołym niebem, w domu zaś jest ciemny. Opiera się wszelkim zabiegom rytowników. Rozgrzany promieniem słońca lub dotykiem palców, przyciąga plewy. Oznacza wewnętrzny płomień miłości świętych, którzy na zewnątrz doznają pogardy, lecz jaśnieją w ukryciu. Miłość bowiem czyni dobro skrycie, w tajemnicy własnego sumienia. Dopóki się ukrywa, a jej czyny pozostają nieznane innym, nie jaśnieje. Gdy jednak otrzymuje polecenie głoszenia słowa innym, ujawnia się jej wewnętrzny blask. Opiera się rytownikom, ponieważ wewnętrznie jest mocna i niedostępna dla widoków tego świata. Nikt nie może jej pokonać. Jeśli ktoś usiłuje ją ująć i przyozdobić pochlebstwami, opiera się i nie ustępuje, bo gardzi próżną chwałą. Ci zaś, którzy zostali ogrzani promieniami prawdziwego Słońca, czyli Chrystusa, lub palcem, czyli przez Ducha Świętego, doznawszy tego dotknięcia, przyciągają ku sobie plewy, to jest grzeszników i słabych, i przyłączają ich do siebie.",
}
OLD_TOPAZ = "aethereus, quae exitum saeculi semper obscurat"
NEW_TOPAZ = "aethereus, quae exitum saeculi semper obscurascit"
OLD_IASPIS = "Iaspidis viror est fidei immarcescentis. Significat: iaspis est sanctorum fides non marcescens, semper in opere virore perseverans."
NEW_IASPIS = "Iaspidis viridis virorem fidei immarcescentem significat, vel iaspis est sanctorum fides non marcescens, sed semper in operis virore perseverans."


def reinforce_witness(path):
    source = path.read_text(encoding="utf-8")
    source = re.sub(r"Calcedonius colorem pallentis lucernae habet.*?digitorum attritu\.", CALCEDONIUS["la"], source)
    source = source.replace(OLD_TOPAZ, NEW_TOPAZ).replace(OLD_IASPIS, NEW_IASPIS)
    source = source.replace("Quem si politum obscuras", "Quem si polis, obscuras").replace("Vel si politum, quasi", "Vel si polis, quasi")
    source = source.replace("praedicantium perfecta operatio", "praedicantium operatio")
    source = source.replace("nihil est eo carius inter divitias", "nihil eo carius regibus inter divitias")
    path.write_text(source, encoding="utf-8")


def edit(data, locale, index, old, new):
    section = data[locale]["sections"][index - 1]
    section["text"] = section["text"].replace(old, new)


def main():
    for key in ("beda", "augustine", "gloss"):
        path = DATA / f"lapidary-{key}-translations.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        if key == "beda":
            edit(data, "en", 1, "whose light is hidden by daylight", "that daylight hides")
            edit(data, "en", 10, "sets lunar motions in movement", "sets the moon in motion")
            edit(data, "pl", 2, "nie jest sześciokątny", "nie ma sześciu kątów")
            edit(data, "pl", 9, "Beryllus okrywa złoty obłok i ma on sześć boków.", "Złoty obłok okrywa kamień zwany beryllus, który ma sześć kątów.")
        if key == "augustine":
            edit(data, "en", 5, "Its first colour is black", "Its lowest colour is black")
            edit(data, "pl", 5, "Jego pierwsza barwa jest czarna, środkowa biała, a najwyższa czerwona.", "U dołu jest czarny, pośrodku biały, u góry zaś czerwony.")
            edit(data, "pl", 4, "Arimaspowie", "Arymaspowie")
        if key == "gloss":
            for loc in ("en", "pl"):
                data[loc]["sections"][2]["text"] = CALCEDONIUS[loc]
            data["en"]["sections"][0]["text"] = "Green jasper signifies the greenness of unfading faith. Or jasper is the faith of the saints, which does not wither but always retains its greenness in their works."
            data["pl"]["sections"][0]["text"] = "Zielony jaspis oznacza zieleń niewiędnącej wiary. Albo też jaspis jest wiarą świętych, która nie więdnie, lecz zawsze zachowuje zieleń w ich uczynkach."
            edit(data, "en", 4, "They take the stones away from human beings, rather than keeping them for themselves.", "They guard the stones and keep them away from human beings.")
            edit(data, "en", 4, "Christ, or faith, is seized by them.", "They seize Christ, or faith.")
            edit(data, "en", 4, "a single eye, namely Christ: they", "a single eye, namely Christ. They")
            edit(data, "pl", 4, "Zabierają kamienie ludziom, choć nie zachowują ich dla siebie.", "Strzegą kamieni i nie dopuszczają do nich ludzi.")
            edit(data, "pl", 4, "jedno oko, czyli Chrystusa: nie chodzi", "jedno oko, czyli Chrystusa. Lud ten nie chodzi")
            edit(data, "en", 8, "the perfection of the preachers’ deeds", "the work of preachers")
            edit(data, "pl", 8, "doskonałość czynów głosicieli słowa", "działalność głosicieli słowa")
            edit(data, "en", 9, "Among treasures nothing is more costly.", "Among their treasures, kings prize none more highly.")
            edit(data, "pl", 9, "Pośród skarbów nic nie jest od niego droższe.", "Pośród swych skarbów królowie żadnego nie cenią wyżej.")
            edit(data, "en", 9, "[The next clause of the Latin is grammatically uncertain: it associates the golden colour with the sweetness of contemplation, and heavenly brightness with a phrase concerning the end of the world or departure from worldly life and obscurity.]", "The golden colour comes from the sweetness of contemplation. [The next clause associates the sky-like colour with a darkening and the end of the world, but its syntax remains uncertain.]")
            edit(data, "pl", 9, "[Następny człon tekstu łacińskiego jest niepewny gramatycznie: łączy złotą barwę ze słodyczą kontemplacji, a niebiańską jasność ze zwrotem dotyczącym końca świata lub odejścia od życia światowego oraz ciemności.]", "Złota barwa bierze się ze słodyczy kontemplacji. [Następny człon wiąże barwę nieba z ciemnieniem i kresem świata, lecz jego składnia pozostaje niepewna.]")
            edit(data, "en", 12, "humble modesty", "modest humility")
            data["en"]["intro"] = data["en"]["intro"].replace("Some passages in that transcription remain incomplete or uncertain; these are identified below.", "Uncertain readings are marked below.")
            data["pl"]["intro"] = data["pl"]["intro"].replace("Niektóre ustępy tej transkrypcji pozostają niepełne lub niepewne; zaznaczono je poniżej.", "Niepewne odczytania zaznaczono poniżej.")
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    reinforce_witness(ROOT / "la/Texts/Anonymous - De duodecim lapidibus Glossa Ordinaria - Latin.html")


if __name__ == "__main__":
    main()
