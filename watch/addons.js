// Gemeinsame Hilfen für screenreview.ch/watch
// Installiert wird über den App-Link screenwatch://addon?url=<manifest.json>
const SW = {
  install(manifest) {
    const url = manifest.replace(/^stremio:\/\//, "https://");
    location.href = "screenwatch://addon?url=" + encodeURIComponent(url);
  },
  async copy(text, label) {
    try { await navigator.clipboard.writeText(text); SW.toast(label || "Link copied"); }
    catch { prompt("Copy link:", text); }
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
  { name: "Real-Debrid", cat: ["Sources"], essential: 1, logo: "https://fcdn.real-debrid.com/0840/favicons/apple-touch-icon-180x180.png", link: "https://real-debrid.com", linkLabel: "Create account", guide: true,
    text: "Debrid service for fast streams in full quality. Create an account, then connect it to Torrentio. The guide walks you through every step." },
  { name: "AIOStreams", cat: ["Sources", "Recommended"], badge: "Recommended", configure: "https://aiostreams.elfhosted.com/configure",
    text: "Combines many source addons in one, with filters for quality, language and size. Works with all common debrid services." },
  { name: "Cinemeta", cat: ["Metadata"], badge: "Required", essential: 3, manifest: "https://v3-cinemeta.strem.io/manifest.json",
    text: "Titles, posters, descriptions and episode lists. Already installed in Screenwatch." },
  { name: "Torrentio", cat: ["Sources"], badge: "Popular", essential: 2, manifest: "https://torrentio.strem.fun/manifest.json", configure: "https://torrentio.strem.fun/configure", guide: true,
    text: "The best-known source. Stream directly with Real-Debrid or AllDebrid. Easiest to set up with the guide." },
  { name: "IMDb Catalogs", cat: ["Catalogs"], manifest: "https://1fe84bc728af-imdb-catalogs.baby-beamup.club/manifest.json",
    text: "Top 250, popular movies and series and more IMDb lists for your home screen." },
  { name: "MediaFusion", cat: ["Sources"], manifest: "https://mediafusion.elfhosted.com/manifest.json", configure: "https://mediafusion.elfhosted.com/configure",
    text: "Sources in many languages plus sports channels, with debrid support." },
  { name: "Comet", cat: ["Sources"], badge: "Popular", manifest: "https://comet.elfhosted.com/manifest.json", configure: "https://comet.elfhosted.com/configure",
    text: "Fast source search for debrid services, with filters for resolution and language." },
  { name: "Streaming Catalogs", cat: ["Catalogs"], manifest: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/manifest.json", configure: "https://7a82163c306e-stremio-netflix-catalog-addon.baby-beamup.club/configure",
    text: "What's on Netflix, Disney+, Prime Video, Apple TV+ and other services right now." },
  { name: "The Movie Database", cat: ["Metadata", "Catalogs"], manifest: "https://94c8cb9f702d-tmdb-addon.baby-beamup.club/manifest.json", configure: "https://94c8cb9f702d-tmdb-addon.baby-beamup.club/configure",
    text: "Metadata and catalogs from TMDB, in many languages." },
  { name: "Trakt", cat: ["Catalogs"], manifest: "https://2ecbbd610840-trakt.baby-beamup.club/manifest.json", configure: "https://2ecbbd610840-trakt.baby-beamup.club/configure",
    text: "Your Trakt lists, watchlist and recommendations as catalogs." },
  { name: "OpenSubtitles", cat: ["Subtitles"], manifest: "https://opensubtitles-v3.strem.io/manifest.json",
    text: "Subtitles in many languages, selectable in the player's track menu." },
  { name: "SubSource", cat: ["Subtitles"], configure: "https://subsource.strem.bar/configure",
    text: "Another subtitle source, especially strong for new series." },
  { name: "Anime Kitsu", cat: ["Catalogs", "Metadata"], manifest: "https://anime-kitsu.strem.fun/manifest.json",
    text: "Anime catalogs and metadata from Kitsu." },
  { name: "TorBox", cat: ["Sources"], configure: "https://torbox.app/settings",
    text: "Sources straight from your TorBox account. Your personal address is in the TorBox settings." },
  { name: "Easynews+", cat: ["Sources"], manifest: "https://b89262c192b0-stremio-easynews-addon.baby-beamup.club/manifest.json", configure: "https://b89262c192b0-stremio-easynews-addon.baby-beamup.club/configure",
    text: "Usenet sources through an Easynews account." },
  { name: "Jackettio", cat: ["Sources"], manifest: "https://jackettio.elfhosted.com/manifest.json", configure: "https://jackettio.elfhosted.com/configure",
    text: "Source search through Jackett indexers, with debrid support." },
  { name: "MDBList", cat: ["Catalogs"], manifest: "https://1fe84bc728af-stremio-mdblist.baby-beamup.club/manifest.json", configure: "https://1fe84bc728af-stremio-mdblist.baby-beamup.club/configure",
    text: "Your own and public lists from MDBList." },
  { name: "Peerflix", cat: ["Sources"], manifest: "https://peerflix.mov/manifest.json", configure: "https://config.peerflix.mov/",
    text: "Sources focused on Spanish and multi-language titles, with debrid support." },
  { name: "Rotten Tomatoes", cat: ["Catalogs"], manifest: "https://7a82163c306e-rottentomatoes.baby-beamup.club/manifest.json", configure: "https://7a82163c306e-rottentomatoes.baby-beamup.club/configure",
    text: "Catalogs of the best-rated movies and series on Rotten Tomatoes." },
  { name: "Screenreview", cat: ["Recommended"], essential: 4, logo: "../icon.png?v=7", link: "https://apps.apple.com/app/id6836321502", linkLabel: "Get the app",
    text: "The sister app: rate movies and series, keep a watchlist and track your progress. Screenwatch shows your watchlist and reports finished episodes." }
];
