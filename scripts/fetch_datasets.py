#!/usr/bin/env python3
"""
Fetch clean, age-appropriate Hebrew Wikipedia articles (CC BY-SA 4.0) for:
  1. Harry Potter world (public/datasets/harry_potter.json)
  2. Pokémon world (public/datasets/pokemon.json)

Uses only Python stdlib so it works anywhere without extra installs.
"""

import json
import os
import re
import time
import urllib.parse
import urllib.request

API_URL = "https://he.wikipedia.org/w/api.php"
HEADERS = {"User-Agent": "LLM-Hebrew-Education-Presentation/1.0 (CC-BY-SA educational demo)"}

HARRY_POTTER_ARTICLES = [
    "הארי פוטר",
    "הוגוורטס",
    "הארי פוטר (דמות)",
    "הרמיוני גריינג'ר",
    "רון ויזלי",
    "אלבוס דמבלדור",
    "לורד וולדמורט",
    "סוורוס סנייפ",
    "קווידיץ'",
    "הארי פוטר ואבן החכמים",
]

POKEMON_ARTICLES = [
    "פוקימון",
    "פיקאצ'ו",
    "אש קטצ'אם",
    "פוקימון (אנימה)",
    "פוקימון אדום וכחול",
    "פוקימון גו",
    "מיסטי (פוקימון)",
    "ברוק (פוקימון)",
    "צוות רוקט",
    "מיוטו",
    "פוקימון: הסרט הראשון",
    "פוקימון חרב ומגן",
]


def fetch_articles_batch(titles: list[str]) -> list[tuple[str, str]]:
    """Fetch multiple Wikipedia articles in a single polite API request."""
    params = urllib.parse.urlencode({
        "action": "query",
        "prop": "extracts",
        "explaintext": "1",
        "exsectionformat": "plain",
        "redirects": "1",
        "titles": "|".join(titles),
        "format": "json",
    })
    url = f"{API_URL}?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    results: list[tuple[str, str]] = []
    for page_id, page in pages.items():
        if str(page_id).startswith("-"):
            continue
        extract = page.get("extract", "")
        if extract:
            results.append((page.get("title", ""), extract))
    return results


def clean_hebrew_text(raw: str) -> list[str]:
    """Split Wikipedia plaintext into clean, readable Hebrew sentences."""
    # Remove sections like "ראו גם", "קישורים חיצוניים", "הערות שוליים", "לקריאה נוספת"
    stop_headers = [
        "ראו גם",
        "קישורים חיצוניים",
        "הערות שוליים",
        "לקריאה נוספת",
        "ביבליוגרפיה",
    ]
    lines = raw.splitlines()
    kept_lines = []
    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
        if stripped in stop_headers:
            break
        # Skip very short heading-like lines without punctuation
        if len(stripped) < 35 and "." not in stripped:
            continue
        kept_lines.append(stripped)

    text = " ".join(kept_lines)
    # Remove parenthetical English/reference clutter like (באנגלית: ...) or [1]
    text = re.sub(r"\[[^\]]*\]", "", text)
    text = re.sub(r"\([^)]*[A-Za-z][^)]*\)", "", text)
    text = re.sub(r"\s+", " ", text).strip()

    # Split into sentences
    raw_sentences = re.split(r"(?<=[.!?])\s+", text)
    sentences = []
    for s in raw_sentences:
        s = s.strip()
        # Keep natural Hebrew sentences of reasonable length (6..38 words)
        words = s.split()
        if len(words) < 6 or len(words) > 40:
            continue
        # Ensure mostly Hebrew characters
        heb_chars = len(re.findall(r"[\u0590-\u05FF]", s))
        if heb_chars < len(s) * 0.55:
            continue
        # Avoid meta-wikipedia sentences about box office / release dates if too dry
        if any(bad in s for bad in ["ISBN", "http", "ויקיפדיה", "קישור"]):
            continue
        sentences.append(s)
    return sentences


def build_dataset(
    dataset_id: str,
    real_name: str,
    subtitle: str,
    emoji: str,
    accent_color: str,
    articles: list[str],
    out_path: str,
):
    print(f"Fetching {real_name} ({len(articles)} articles)...")
    all_sentences: list[str] = []
    used_articles: list[str] = []
    seen = set()

    # Fetch one article at a time with polite 1.2s delay & retry on 429
    for title in articles:
        for attempt in range(3):
            try:
                results = fetch_articles_batch([title])
                for resolved_title, extract in results:
                    sents = clean_hebrew_text(extract)
                    added = 0
                    for s in sents:
                        if s not in seen:
                            seen.add(s)
                            all_sentences.append(s)
                            added += 1
                    if added > 0:
                        used_articles.append(resolved_title)
                        print(f"  [ok] {resolved_title}: +{added} sentences")
                time.sleep(1.3)
                break
            except Exception as e:
                print(f"  [retry {attempt+1}] {title}: {e}")
                time.sleep(4.0 * (attempt + 1))

    # Cap at ~2200 sentences (~35,000-45,000 words) so JSON stays compact & fast to load
    all_sentences = all_sentences[:2200]
    total_words = sum(len(s.split()) for s in all_sentences)

    payload = {
        "id": dataset_id,
        "realName": real_name,
        "subtitle": subtitle,
        "emoji": emoji,
        "accentColor": accent_color,
        "source": "ויקיפדיה העברית (CC BY-SA 4.0)",
        "articles": used_articles,
        "sentenceCount": len(all_sentences),
        "wordCount": total_words,
        "sentences": all_sentences,
    }

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(out_path) / 1024
    print(
        f"Saved {out_path}: {len(all_sentences)} sentences, {total_words} words, {size_kb:.1f} KB\n"
    )


if __name__ == "__main__":
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    build_dataset(
        dataset_id="harry_potter",
        real_name="עולם הארי פוטר",
        subtitle="קסמים, הוגוורטס, שרביטים ומסדר עוף החול",
        emoji="⚡",
        accent_color="#f59e0b",
        articles=HARRY_POTTER_ARTICLES,
        out_path=os.path.join(base, "public", "datasets", "harry_potter.json"),
    )
    build_dataset(
        dataset_id="pokemon",
        real_name="עולם הפוקימון",
        subtitle="פיקאצ'ו, פוכדורים, מאמנים, מכונים והתפתחויות",
        emoji="🔴",
        accent_color="#ef4444",
        articles=POKEMON_ARTICLES,
        out_path=os.path.join(base, "public", "datasets", "pokemon.json"),
    )
