#!/usr/bin/env python3
"""Attach short Tatoeba example sentences to lemmas.

words.json stays CC BY-SA (Wiktionary examples only). Tatoeba lines are written to
public/data/word-examples.json under CC BY 2.0 FR, keyed by word id.

The app prefers a Wiktionary example when it is already a short sentence, and
otherwise uses the Tatoeba line. The script reuses the Tatoeba exports already
downloaded by build_dataset.py.
"""

from __future__ import annotations

import bz2
import json
import re
import sys
import tarfile
from collections import defaultdict
from pathlib import Path

import simplemma

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
OUT = ROOT / "public" / "data"
WORDS = OUT / "words.json"
DEST = OUT / "word-examples.json"

TOKEN_RE = re.compile(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+")
BAD_PHRASE = re.compile(
    r"\b("
    r"fuck\w*|shit\w*|bitch|cunt|nigger|faggot|fags?|whore\w*|slut\w*|"
    r"dick|cock|pussy|damn|hell|"
    r"joder|jod\w*|coño\w*|mierda\w*|put[oa]s?|putita\w*|"
    r"pendejo\w*|pendeja\w*|cabr[oó]n\w*|gilipollas|maric[oó]n\w*|"
    r"chinga\w*|verga\w*|polla|follar|follad\w*|carajo|cojones|diablos|"
    r"hijueputa|hijoputa"
    r")\b",
    re.I,
)
# These deck lemmas are themselves vulgar. A sentence that uses them is not
# a suitable learner example, even when the match is real.
# Verb lookalikes that are ordinary nouns or adjectives, not uses of the verb.
VERB_LOOKALIKES = {
    "lindar": {"linda", "lindas", "lindo", "lindos"},
    "datar": {"dato", "datos", "data"},
    "largar": {"larga", "largas", "largo", "largos"},
}

SKIP_EXAMPLE_LEMMAS = {
    "puta", "puto", "putas", "coño", "joder", "jodido", "jodidamente",
    "mierda", "cabrón", "cabron", "gilipollas", "pendejo", "verga",
    "carajo", "cojones", "follar", "cagar", "maricón", "maricon", "jódete",
}
CLOSED_POS = {
    "determiner",
    "pronoun",
    "preposition",
    "conjunction",
    "interjection",
    "number",
}
URLS = {
    "spa_sentences_detailed.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/spa/spa_sentences_detailed.tsv.bz2",
    "eng_sentences.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2",
    "links.tar.bz2": "https://downloads.tatoeba.org/exports/links.tar.bz2",
}

# High-frequency irregulars whose conjugated forms do not share a long stem.
IRREGULAR_FORMS = {
    "ser": "soy eres es somos sois son era eras éramos erais eran fui fuiste fue fuimos fuisteis fueron sea seas seamos seáis sean fuera fueras fuéramos fuerais fueran siendo sido sé",
    "estar": "estoy estás está estamos estáis están estaba estabas estábamos estabais estaban estuve estuviste estuvo estuvimos estuvisteis estuvieron esté estés estemos estéis estén estuviera estuvieras estuvieran estando estado",
    "ir": "voy vas va vamos vais van iba ibas íbamos ibais iban fui fuiste fue fuimos fuisteis fueron vaya vayas vayamos vayáis vayan fuera fueras yendo ido ve",
    "haber": "he has ha hemos habéis han había habías habíamos habíais habían hube hubiste hubo hubimos hubisteis hubieron haya hayas hayamos hayáis hayan hubiera hubieras hubieran habiendo habido hay",
    "tener": "tengo tienes tiene tenemos tenéis tienen tenía tenías tenían tuve tuviste tuvo tuvimos tuvieron tenga tengas tengamos tengan teniendo tenido ten",
    "hacer": "hago haces hace hacemos hacéis hacen hacía hacías hacían hice hiciste hizo hicimos hicieron haga hagas hagamos hagan haciendo hecho haz",
    "decir": "digo dices dice decimos decís dicen decía decías decían dije dijiste dijo dijimos dijeron diga digas digamos digan diciendo dicho di",
    "poder": "puedo puedes puede podemos podéis pueden podía podías podían pude pudiste pudo pudimos pudieron pueda puedas puedan pudiendo podido",
    "poner": "pongo pones pone ponemos ponéis ponen ponía ponían puse pusiste puso pusimos pusieron ponga pongas pongan poniendo puesto pon",
    "saber": "sé sabes sabe sabemos sabéis saben sabía sabían supe supiste supo supimos supieron sepa sepas sepan sabiendo sabido",
    "querer": "quiero quieres quiere queremos queréis quieren quería querían quise quisiste quiso quisimos quisieron quiera quieras quieran queriendo querido",
    "venir": "vengo vienes viene venimos venís vienen venía venían vine viniste vino vinimos vinieron venga vengas vengan viniendo venido ven",
    "ver": "veo ves ve vemos veis ven veía veías veían vi viste vio vimos vieron vea veas vean viendo visto",
    "dar": "doy das da damos dais dan daba daban di diste dio dimos dieron dé des den dando dado date",
    "oír": "oigo oyes oye oímos oís oyen oía oían oí oíste oyó oyendo oído",
    "salir": "salgo sales sale salimos salís salen salía salían salí salió saliendo salido sal",
}


def download(name: str) -> None:
    dest = RAW / name
    if dest.exists() and dest.stat().st_size > 0:
        return
    RAW.mkdir(parents=True, exist_ok=True)
    import urllib.request

    print(f"downloading {URLS[name]}", flush=True)
    urllib.request.urlretrieve(URLS[name], dest)


def tokens(text: str) -> list[str]:
    return TOKEN_RE.findall(text)


def spanish_ok(text: str, loose: bool = False) -> bool:
    if not text or any(ch in text for ch in "[]{}<>|@#*_=\\/"):
        return False
    words = tokens(text)
    lo, hi = (2, 14) if loose else (3, 11)
    if not (lo <= len(words) <= hi):
        return False
    letters = re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]", text)
    if len(letters) < 4:
        return False
    raw = text.split()
    caps = 0
    for i, word in enumerate(raw):
        if i == 0:
            continue
        if word[:1].isupper() and word.lower() not in {"i"}:
            caps += 1
    return caps < 2


def english_ok(text: str, loose: bool = False) -> bool:
    words = tokens(text)
    hi = 16 if loose else 13
    return 2 <= len(words) <= hi and "http" not in text.lower() and "[" not in text


def fold(text: str) -> str:
    table = str.maketrans("áéíóúüñÁÉÍÓÚÜÑ", "aeiouunAEIOUUN")
    return text.translate(table).lower()


def pluralize(lemma: str) -> set[str]:
    forms = {lemma}
    if lemma.endswith(("s", "x")) and not lemma.endswith(("és", "ás")):
        forms.add(lemma)
    elif lemma[-1:] in "aeiouáéíóú":
        forms.add(lemma + "s")
    else:
        forms.add(lemma + "es")
    if lemma.endswith("z"):
        forms.add(lemma[:-1] + "ces")
    return forms


def adjective_forms(lemma: str) -> set[str]:
    forms = pluralize(lemma)
    if lemma.endswith("o"):
        fem = lemma[:-1] + "a"
        forms |= {fem, fem + "s"}
    elif lemma.endswith("or") or lemma.endswith("ón") or lemma.endswith("ín"):
        fem = lemma + "a"
        forms |= pluralize(fem)
    return forms


def verb_forms(lemma: str) -> set[str]:
    forms = {lemma}
    extra = IRREGULAR_FORMS.get(lemma)
    if extra:
        forms.update(extra.split())
    if lemma.endswith(("ar", "er", "ir")) and len(lemma) > 3:
        stem = lemma[:-2]
        ending = lemma[-2:]
        if ending == "ar":
            tails = "o as a amos áis an aba abas ábamos abais aban é aste ó amos asteis aron e es emos éis en ara aras áramos arais aran ando ado ad".split()
        elif ending == "er":
            tails = "o es e emos éis en ía ías íamos íais ían í iste ió imos isteis ieron a as amos áis an iera ieras iéramos ierais ieran iendo ido ed".split()
        else:
            tails = "o es e imos ís en ía ías íamos íais ían í iste ió imos isteis ieron a as amos áis an iera ieras iéramos ierais ieran iendo ido id".split()
        for tail in tails:
            forms.add(stem + tail)
        forms.add(stem + ("ando" if ending == "ar" else "iendo"))
    return forms


def allowed_forms(word: dict) -> set[str]:
    lemma = word["lemma"].lower()
    pos = word["pos"]
    if pos in CLOSED_POS or len(lemma) <= 2:
        forms = {lemma}
        # Plural pronouns and determiners that learners still meet as the same card.
        if lemma in {"el", "la", "un", "una", "este", "esta", "ese", "esa", "mi", "tu", "su", "lo", "le"}:
            extra = {
                "el": {"los"},
                "la": {"las"},
                "un": {"unos"},
                "una": {"unas"},
                "este": {"estos"},
                "esta": {"estas"},
                "ese": {"esos"},
                "esa": {"esas"},
                "mi": {"mis"},
                "tu": {"tus"},
                "su": {"sus"},
                "lo": {"los"},
                "le": {"les"},
            }
            forms |= extra.get(lemma, set())
        return forms
    if pos == "verb":
        return verb_forms(lemma)
    if pos == "adjective":
        return adjective_forms(lemma)
    if pos == "noun":
        forms = pluralize(lemma)
    else:
        forms = {lemma, *pluralize(lemma)}
    # Gender pairs such as solo/sola and largo/larga, even when the deck tags the lemma as a noun or adverb.
    if lemma.endswith("o") and len(lemma) > 2:
        feminine = lemma[:-1] + "a"
        forms |= {feminine, feminine + "s"}
    return forms


def sentence_hits(word: dict, raw_toks: list[str], owner: dict[str, str], owner_fold: dict[str, str]) -> bool:
    """Accept a sentence only when a token is owned by this lemma.

    Ownership prefers the most frequent deck word that can form the token, so
    lookalikes such as larga/largar, diste/distar, and Mónica/mónico do not match.
    A capitalized token after the first word is treated as a name.
    """
    lemma = word["lemma"].lower()
    for index, raw in enumerate(raw_toks):
        low = raw.lower()
        # A capitalized token is a name unless it is the lemma itself or a verb form at the start of the sentence.
        if raw[:1].isupper() and low != lemma and not (index == 0 and word["pos"] == "verb"):
            continue
        if word["pos"] == "verb" and low in VERB_LOOKALIKES.get(lemma, set()):
            continue
        claimed = owner.get(low)
        folded_owner = owner_fold.get(fold(low))
        if claimed == lemma:
            # "tenias" belongs to tenia only as an unaccented spelling; tener owns tenías.
            if low != lemma and folded_owner and folded_owner != lemma:
                continue
            return True
        if claimed is None and folded_owner == lemma and fold(low) == fold(lemma):
            return True
    return False


def build_owners(words: list[dict]) -> tuple[dict[str, str], dict[str, str]]:
    ranked = sorted(words, key=lambda word: word["rank"])
    owner: dict[str, str] = {}
    owner_fold: dict[str, str] = {}
    # A headword keeps its own spelling, even when a more frequent word can inflect to it.
    for word in ranked:
        lemma = word["lemma"].lower()
        owner.setdefault(lemma, lemma)
    for word in ranked:
        lemma = word["lemma"].lower()
        for form in allowed_forms(word):
            owner.setdefault(form, lemma)
            owner_fold.setdefault(fold(form), lemma)
    for word in ranked:
        lemma = word["lemma"].lower()
        owner_fold.setdefault(fold(lemma), lemma)
    return owner, owner_fold


def main() -> None:
    for name in URLS:
        download(name)

    words = json.loads(WORDS.read_text(encoding="utf-8"))
    rank_of = {word["lemma"]: word["rank"] for word in words}
    print(f"lemmas: {len(words)}", flush=True)

    print("loading Spanish sentences…", flush=True)
    spa: dict[int, dict] = {}
    with bz2.open(RAW / "spa_sentences_detailed.tsv.bz2", "rt", encoding="utf-8", errors="replace") as handle:
        for line in handle:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 3 or parts[1] != "spa":
                continue
            try:
                sid = int(parts[0])
            except ValueError:
                continue
            text = parts[2].strip()
            user = parts[3] if len(parts) > 3 and parts[3] not in {"\\N", ""} else ""
            if not spanish_ok(text, loose=True):
                continue
            if BAD_PHRASE.search(text):
                continue
            spa[sid] = {"es": text, "by": user, "raw": tokens(text), "toks": [tok.lower() for tok in tokens(text)]}
    print(f"  candidate Spanish sentences: {len(spa):,}", flush=True)

    print("scanning Tatoeba links…", flush=True)
    links: dict[int, list[int]] = defaultdict(list)
    with tarfile.open(RAW / "links.tar.bz2", "r:bz2") as archive:
        handle = archive.extractfile("links.csv")
        if handle is None:
            raise SystemExit("links.csv missing from archive")
        for raw in handle:
            line = raw.decode("utf-8", "replace").strip()
            if not line or "\t" not in line:
                continue
            a, b = line.split("\t", 1)
            try:
                ia, ib = int(a), int(b)
            except ValueError:
                continue
            if ia in spa and len(links[ia]) < 6:
                links[ia].append(ib)
            elif ib in spa and len(links[ib]) < 6:
                links[ib].append(ia)
    needed = {eid for ids in links.values() for eid in ids}
    print(f"  linked sentences: {len(links):,}  candidate English ids: {len(needed):,}", flush=True)

    print("loading English translations…", flush=True)
    eng: dict[int, str] = {}
    with bz2.open(RAW / "eng_sentences.tsv.bz2", "rt", encoding="utf-8", errors="replace") as handle:
        for line in handle:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 3:
                continue
            try:
                eid = int(parts[0])
            except ValueError:
                continue
            if eid not in needed:
                continue
            text = parts[2].strip()
            if english_ok(text, loose=True) and not BAD_PHRASE.search(text):
                eng[eid] = text
    print(f"  English matches: {len(eng):,}", flush=True)

    print("indexing sentences by surface token…", flush=True)
    by_token: dict[str, list[dict]] = defaultdict(list)
    kept = 0
    for sid, row in spa.items():
        translations = [eng[i] for i in links.get(sid, []) if i in eng]
        if not translations:
            continue
        es = row["es"]
        en = min(translations, key=lambda s: (abs(len(tokens(s)) - len(row["toks"])), len(s)))
        ranks = []
        unknown = 0
        for tok in row["toks"]:
            lem = simplemma.lemmatize(tok, lang="es")
            rank = rank_of.get(lem) or rank_of.get(tok)
            if rank:
                ranks.append(rank)
            else:
                unknown += 1
                ranks.append(12000)
        item = {
            "es": es,
            "en": en,
            "tatoeba": sid,
            "by": row["by"],
            "n": len(row["toks"]),
            "avg": sum(ranks) / len(ranks),
            "unknown": unknown,
            "strict": spanish_ok(es) and english_ok(en),
            "toks": row["toks"],
            "raw": row["raw"],
        }
        kept += 1
        seen = set()
        for tok in row["toks"]:
            if tok in seen:
                continue
            seen.add(tok)
            by_token[tok].append(item)
            folded = fold(tok)
            if folded != tok:
                by_token[folded].append(item)
    print(f"  bilingual candidates: {kept:,}", flush=True)

    def score(item: dict, word: dict, forms: set[str]) -> float:
        value = 0.0
        if item["strict"]:
            value += 40
        value += 30 - abs(item["n"] - 6) * 3
        value += max(0, 24 - item["avg"] / 180)
        value -= item["unknown"] * 12
        lemma = word["lemma"].lower()
        if lemma in item["toks"]:
            value += 14
        elif any(tok in forms for tok in item["toks"]):
            value += 6
        if item["es"][:1].isupper():
            value += 2
        if item["es"].endswith((".", "?", "!")):
            value += 2
        # Prefer a determiner sitting in front of a noun-looking word.
        if word["pos"] == "determiner":
            for i, tok in enumerate(item["toks"][:-1]):
                if tok == lemma:
                    value += 8
                    break
        return value

    owner, owner_fold = build_owners(words)
    examples: dict[str, dict] = {}
    missed: list[str] = []
    for word in words:
        if word["lemma"].lower() in SKIP_EXAMPLE_LEMMAS:
            missed.append(word["lemma"])
            continue
        forms = allowed_forms(word)
        pool: list[dict] = []
        seen_ids: set[int] = set()
        for form in forms:
            for item in by_token.get(form, []) + by_token.get(fold(form), []):
                if item["tatoeba"] in seen_ids:
                    continue
                seen_ids.add(item["tatoeba"])
                pool.append(item)
        usable = [
            item for item in pool
            if sentence_hits(word, item["raw"], owner, owner_fold)
            and not BAD_PHRASE.search(item["es"])
            and not BAD_PHRASE.search(item["en"])
        ]
        if not usable:
            missed.append(word["lemma"])
            continue
        usable.sort(key=lambda item: score(item, word, forms), reverse=True)
        best = usable[0]
        if best["unknown"] > 2 and best["n"] > 8:
            missed.append(word["lemma"])
            continue
        entry = {
            "es": best["es"],
            "en": best["en"],
            "source": "tatoeba",
            "tatoeba": best["tatoeba"],
        }
        if best["by"]:
            entry["by"] = best["by"]
        examples[word["id"]] = entry

    DEST.write_text(json.dumps(examples, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {DEST} with {len(examples)} Tatoeba examples", flush=True)
    print(f"still missing: {len(missed)}", flush=True)
    print("sample missing:", ", ".join(missed[:50]), flush=True)
    for lemma in ("de", "casa", "preocupar", "mónico", "lindar", "largar", "distar", "datar", "parir", "soler", "tenia", "acercar", "puta", "joder"):
        word = next((item for item in words if item["lemma"] == lemma), None)
        if not word:
            continue
        wiki = word.get("example", {}).get("es")
        tato = examples.get(word["id"])
        print(f"  {lemma}: wiki={wiki!r} tatoeba={None if not tato else tato['es'] + ' / ' + tato['en']}")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(130)
