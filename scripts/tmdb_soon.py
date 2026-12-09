"""Ergänzt «Demnächst» mit Schweizer Kinostarts von TMDB (über die Edge Function `meta` von Screenreview,
die den TMDB-Schlüssel kennt). Pathé bleibt führend: Filme, die Pathé schon führt (gleiche IMDb-Nummer oder
gleicher Titel), kommen nicht doppelt. TMDB-Einträge erkennt die App am Slug «tmdb…» und an ext.source.
Die Schweizer Startdaten pflegt bei TMDB die Community, sie sind lückenhaft: nur Filme mit eingetragenem
Schweizer Kinostart (Typ 2 oder 3) werden übernommen."""
import json, re, datetime, urllib.request, urllib.parse

META = "https://vpdgwopcsevtvvaufegr.supabase.co/functions/v1/meta"
APP_KEY = "sb_publishable_8igcj2eTIqMjcsjkAxum7A_jSyR96RY"
GENRES = {28: "Action", 12: "Abenteuer", 16: "Animation", 35: "Komödie", 80: "Krimi", 99: "Dokumentarfilm", 18: "Drama",
          10751: "Familie", 14: "Fantasy", 36: "Geschichte", 27: "Horror", 10402: "Musik", 9648: "Mystery", 10749: "Romantik",
          878: "Science-Fiction", 53: "Thriller", 10752: "Krieg", 37: "Western"}

def tmdb(path, **q):
    q = {"src": "tmdb", "path": path, "language": "de-CH", **q}
    req = urllib.request.Request(META + "?" + urllib.parse.urlencode(q), headers={"apikey": APP_KEY})
    try:
        with urllib.request.urlopen(req, timeout=25) as r: return json.load(r)
    except Exception as e:
        print("TMDB:", path, e); return None

def norm(t): return re.sub(r"[^a-z0-9]", "", (t or "").lower())

def ch_release(details):
    """Frühester Schweizer Kinostart (Typ 2 = begrenzt, 3 = regulär) aus append_to_response=release_dates"""
    for c in (details.get("release_dates") or {}).get("results") or []:
        if c.get("iso_3166_1") == "CH":
            dates = sorted(d["release_date"][:10] for d in c.get("release_dates") or [] if d.get("type") in (2, 3) and d.get("release_date"))
            if dates: return dates[0]
    return None

def soon(pathe_entries, days=150, pages=2, limit=15, min_popularity=15):
    today = datetime.date.today()
    known_imdb = {e.get("imdb_id") for e in pathe_entries if e.get("imdb_id")}
    known_title = {norm(e.get("title")) for e in pathe_entries}
    cand = []
    for p in range(1, pages + 1):
        d = tmdb("/discover/movie", region="CH", with_release_type="2|3", sort_by="popularity.desc", page=p,
                 **{"release_date.gte": today.isoformat(), "release_date.lte": (today + datetime.timedelta(days=days)).isoformat()})
        cand += (d or {}).get("results") or []
    out, seen = [], set()
    for m in cand:
        # Nur Filme mit spürbarem Interesse: bei TMDB stehen auch viele kleine Titel mit Schweizer Datum
        if m["id"] in seen or (m.get("popularity") or 0) < min_popularity: continue
        seen.add(m["id"])
        det = tmdb(f"/movie/{m['id']}", append_to_response="release_dates")
        if not det: continue
        rel = ch_release(det)
        imdb = det.get("imdb_id")
        if not rel or rel < today.isoformat(): continue
        if re.search(r"[^\u0000-\u024F\u2010-\u2027 ]", det.get("title") or ""): continue   # ohne deutschen Titel (z. B. nur Japanisch)
        if (imdb and imdb in known_imdb) or norm(det.get("title")) in known_title or norm(det.get("original_title")) in known_title: continue
        g = [GENRES[x["id"]] for x in det.get("genres") or [] if x.get("id") in GENRES]
        out.append({"title": det.get("title") or m.get("title"), "slug": f"tmdb{m['id']}", "release": rel,
                    "poster": det.get("poster_path") and f"https://image.tmdb.org/t/p/w500{det['poster_path']}",
                    "backdrop": det.get("backdrop_path") and f"https://image.tmdb.org/t/p/w780{det['backdrop_path']}",
                    "duration": det.get("runtime") or None, "genres": g, "directors": [], "cast": [], "age": "",
                    "url": f"https://www.themoviedb.org/movie/{m['id']}", "isNew": False, "order": None,
                    "formats": [], "languages": [], "synopsis": (det.get("overview") or "")[:600],
                    "imdb_id": imdb, "ext": {"source": "TMDB", "genre": ", ".join(g)}})
        if len(out) >= limit: break
    print(len(out), "zusätzliche Kinostarts von TMDB")
    return out
