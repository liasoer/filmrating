// Gemeinsame Hilfen für screenreview.ch/watch
// Installiert wird über den App-Link screenwatch://addon?url=<manifest.json>
const SW = {
  install(manifest) {
    const url = manifest.replace(/^stremio:\/\//, "https://");
    location.href = "screenwatch://addon?url=" + encodeURIComponent(url);
  },
  async copy(text, label) {
    try { await navigator.clipboard.writeText(text); SW.toast(label || "Link kopiert"); }
    catch { prompt("Link kopieren:", text); }
  },
  toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(SW._t); SW._t = setTimeout(() => t.classList.remove("show"), 1800);
  }
};

// Liste der Addons. manifest = direkt installierbar, configure = zuerst einrichten
const ADDONS = [
  { name: "Real-Debrid", cat: ["Quellen"], essential: 1, logo: "https://fcdn.real-debrid.com/0840/favicons/apple-touch-icon-180x180.png", link: "https://real-debrid.com", linkLabel: "Konto erstellen", guide: true,
    text: "Debrid-Dienst für schnelle Streams in voller Qualität. Konto anlegen, dann mit Torrentio verbinden, die Anleitung zeigt jeden Schritt." },
  { name: "AIOStreams", cat: ["Quellen", "Empfohlen"], badge: "Empfohlen", configure: "https://aiostreams.elfhosted.com/configure",
    text: "Fasst viele Quellen-Addons in einem zusammen, mit Filtern nach Qualität, Sprache und Grösse. Funktioniert mit allen gängigen Debrid-Diensten." },
  { name: "Cinemeta", cat: ["Metadaten"], badge: "Pflicht", essential: 3, manifest: "https://v3-cinemeta.strem.io/manifest.json",
    text: "Titel, Poster, Beschreibungen und Folgenlisten. Ist in Screenwatch schon installiert." },
  { name: "Torrentio", cat: ["Quellen"], badge: "Beliebt", essential: 2, manifest: "https://torrentio.strem.fun/manifest.json", configure: "https://torrentio.strem.fun/configure", guide: true,
    text: "Die bekannteste Quelle. Mit Real-Debrid oder AllDebrid direkt streamen. Am einfachsten über die Anleitung einrichten." },
  { name: "IMDb Catalogs", cat: ["Kataloge"], manifest: "https://1fe84bc728af-imdb-catalogs.baby-beamup.club/manifest.json",
    text: "Top 250, beliebte Filme und Serien und weitere Listen von IMDb für die Startseite." },
  { name: "MediaFusion", cat: ["Quellen"], manifest: "https://mediafusion.elfhosted.com/manifest.json", configure: "https://mediafusion.elfhosted.com/configure",
    text: "Quellen aus vielen Sprachen und Sportkanälen, mit Debrid-Unterstützung." },
  { name: "Comet", cat: ["Quellen"], badge: "Beliebt", manifest: "https://comet.elfhosted.com/manifest.json", configure: "https://comet.elfhosted.com/configure",
    text: "Schnelle Quellensuche für Debrid-Dienste, mit Filtern nach Auflösung und Sprache." },
  { name: "Streaming Catalogs", cat: ["Kataloge"], manifest: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/manifest.json", configure: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/configure",
    text: "Was gerade auf Netflix, Disney+, Prime Video, Apple TV+ und weiteren Diensten läuft." },
  { name: "The Movie Database", cat: ["Metadaten", "Kataloge"], manifest: "https://94c8cb9f702d-tmdb-addon.baby-beamup.club/manifest.json", configure: "https://94c8cb9f702d-tmdb-addon.baby-beamup.club/configure",
    text: "Metadaten und Kataloge von TMDB, auch auf Deutsch." },
  { name: "Trakt", cat: ["Kataloge"], manifest: "https://2ecbbd610840-trakt.baby-beamup.club/manifest.json", configure: "https://2ecbbd610840-trakt.baby-beamup.club/configure",
    text: "Deine Trakt-Listen, Watchlist und Empfehlungen als Kataloge." },
  { name: "OpenSubtitles", cat: ["Untertitel"], manifest: "https://opensubtitles-v3.strem.io/manifest.json",
    text: "Untertitel in vielen Sprachen, im Player über das Spuren-Menü wählbar." },
  { name: "SubSource", cat: ["Untertitel"], configure: "https://subsource.strem.bar/configure",
    text: "Weitere Untertitel-Quelle, besonders stark bei neuen Serien." },
  { name: "Anime Kitsu", cat: ["Kataloge", "Metadaten"], manifest: "https://anime-kitsu.strem.fun/manifest.json",
    text: "Anime-Kataloge und Metadaten von Kitsu." },
  { name: "TorBox", cat: ["Quellen"], configure: "https://torbox.app/settings",
    text: "Quellen direkt aus deinem TorBox-Konto. Die persönliche Adresse findest du in den TorBox-Einstellungen." },
  { name: "Easynews+", cat: ["Quellen"], manifest: "https://b89262c192b0-stremio-easynews-addon.baby-beamup.club/manifest.json", configure: "https://b89262c192b0-stremio-easynews-addon.baby-beamup.club/configure",
    text: "Quellen aus dem Usenet über ein Easynews-Konto." },
  { name: "Jackettio", cat: ["Quellen"], manifest: "https://jackettio.elfhosted.com/manifest.json", configure: "https://jackettio.elfhosted.com/configure",
    text: "Quellensuche über Jackett-Indexer, mit Debrid-Unterstützung." },
  { name: "MDBList", cat: ["Kataloge"], manifest: "https://1fe84bc728af-stremio-mdblist.baby-beamup.club/manifest.json", configure: "https://1fe84bc728af-stremio-mdblist.baby-beamup.club/configure",
    text: "Eigene und öffentliche Listen von MDBList." },
  { name: "Peerflix", cat: ["Quellen"], manifest: "https://peerflix.mov/manifest.json", configure: "https://config.peerflix.mov/",
    text: "Quellen mit Schwerpunkt auf spanischen und mehrsprachigen Titeln, mit Debrid-Unterstützung." },
  { name: "Rotten Tomatoes", cat: ["Kataloge"], manifest: "https://7a82163c306e-rottentomatoes.baby-beamup.club/manifest.json", configure: "https://7a82163c306e-rottentomatoes.baby-beamup.club/configure",
    text: "Kataloge mit den bestbewerteten Filmen und Serien von Rotten Tomatoes." },
  { name: "Screenreview", cat: ["Empfohlen"], essential: 4, logo: "../icon.png", link: "https://apps.apple.com/app/id6836321502", linkLabel: "Laden",
    text: "Die Schwester-App: Filme und Serien bewerten, Merkliste und Serienstand. Screenwatch zeigt deine Merkliste und meldet fertig geschaute Folgen." }
];
