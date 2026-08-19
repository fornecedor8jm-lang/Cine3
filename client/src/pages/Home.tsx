// Cineclub / Direção visual: streaming noir ritualístico pensado para mobile.

import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  Languages,
  Menu,
  Play,
  Plus,
  Search,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { catalog, collections, type CatalogItem, getCatalogItem } from "@/lib/catalog";
import MoviePlayerModal from "@/components/MoviePlayerModal";

const markUrl = "/posters/cineclub-mark_87e117a8.png";

type PlaybackSelection = {
  item: CatalogItem;
  watchUrl: string;
  episodeLabel?: string;
};

const buildEmbedPlayEpisodeUrl = (item: CatalogItem, season: number, episode: number) =>
  `https://embedplayapi.top/embed/${item.embedPlayId}/${season}/${episode}`;

function ratingStars(rating?: number) {
  const filled = Math.max(0, Math.min(5, Math.round((rating ?? 0) / 2)));
  return `${"★".repeat(filled)}${"☆".repeat(5 - filled)}`;
}

function TopFiveCard({
  item,
  rank,
  isActive,
  onOpen,
  onSelect,
}: {
  item: CatalogItem;
  rank: number;
  isActive: boolean;
  onOpen: () => void;
  onSelect: () => void;
}) {
  return (
    <article className={`top-five-card ${isActive ? "is-active" : ""}`}>
      <button
        type="button"
        className="top-five-poster"
        onClick={onOpen}
        aria-label={`Abrir detalhes de Top ${rank}: ${item.title}`}
      >
        <span className="top-five-rank">Top {rank}</span>
        <img src={item.poster} alt={`Pôster de ${item.title}`} loading="lazy" />
        <span className="top-five-play">
          <Play size={15} fill="currentColor" />
        </span>
      </button>
      <div className="top-five-copy">
        <div className="top-five-title">
          <h3>{item.title}</h3>
          <span>{item.year}</span>
        </div>
        <div className="top-five-rating">
          <span className="stars" aria-label={`${item.imdbRating} de 10 no IMDb`}>
            {ratingStars(item.imdbRating)}
          </span>
          <strong>{item.imdbRating?.toFixed(1).replace(".", ",")}/10</strong>
          <small>IMDb</small>
        </div>
        <button type="button" className="top-five-details" onClick={onOpen}>
          Ver detalhes <ArrowUpRight size={13} />
        </button>
      </div>
    </article>
  );
}

function PosterCard({
  item,
  isFavorite,
  onOpen,
  onPlay,
  onToggleFavorite,
}: {
  item: CatalogItem;
  isFavorite: boolean;
  onOpen: () => void;
  onPlay?: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <article className="poster-card">
      <button
        className="poster-button"
        type="button"
        onClick={onOpen}
        aria-label={`Abrir detalhes de ${item.title}`}
      >
        <div className="poster-frame">
          <img src={item.poster} alt={`Pôster de ${item.title}`} loading="lazy" />
          <div className="poster-scrim" />
          <div className="poster-topline">
            <span>{item.type}</span>
            <span>{item.year ?? "CINECLUB"}</span>
          </div>
          {item.watchUrl && (
            <span className="poster-trailer-flag">
              <Play size={9} fill="currentColor" /> Player
            </span>
          )}
          <span className="poster-open">
            <ArrowUpRight size={16} strokeWidth={1.6} />
          </span>
          <div className="poster-hover-copy">
            <span className="mini-kicker">{item.genres[0]}</span>
            <strong>{item.title}</strong>
          </div>
        </div>
      </button>
      <div className="poster-caption">
        <button
          type="button"
          className="min-w-0 flex-1 cursor-pointer text-left"
          onClick={onOpen}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onOpen();
            }
          }}
          aria-label={`Abrir detalhes de ${item.title}`}
        >
          <h3 className="truncate">{item.title}</h3>
          <p>{item.seasons ?? item.type}</p>
        </button>
        {((item.watchUrl && onPlay) || item.seriesSeasons?.length) && (
          <button
            type="button"
            className="assist-button"
            onClick={(event) => {
              event.stopPropagation();
              if (item.watchUrl && onPlay) {
                onPlay();
              } else {
                onOpen();
              }
            }}
            title={`Assistir ${item.title} no EmbedPlay`}
            aria-label={`Assistir ${item.title} no EmbedPlay`}
          >
            <Play size={12} fill="currentColor" />
            <span>Assistir agora</span>
          </button>
        )}
        <button
          className={`save-button ${isFavorite ? "is-saved" : ""}`}
          type="button"
          onClick={onToggleFavorite}
          aria-label={
            isFavorite
              ? `Remover ${item.title} da minha lista`
              : `Adicionar ${item.title} à minha lista`
          }
        >
          {isFavorite ? <Check size={15} /> : <Plus size={15} />}
        </button>
      </div>
    </article>
  );
}

function CatalogRow({
  id,
  eyebrow,
  title,
  description,
  items,
  favorites,
  onOpen,
  onPlay,
  onToggleFavorite,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  items: CatalogItem[];
  favorites: string[];
  onOpen: (item: CatalogItem) => void;
  onPlay?: (item: CatalogItem) => void;
  onToggleFavorite: (item: CatalogItem) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) =>
    rowRef.current?.scrollBy({ left: direction * 420, behavior: "smooth" });

  return (
    <section className="catalog-row" data-row={id} aria-labelledby={`${id}-title`}>
      <div className="row-heading shell">
        <div className="row-heading-copy">
          <p className="section-kicker">
            <span />
            {eyebrow}
          </p>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="row-controls" aria-label={`Controles de ${title}`}>
          <button type="button" onClick={() => scroll(-1)} aria-label="Voltar cards">
            <ChevronLeft size={19} />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Avançar cards">
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
      <div className="poster-row" ref={rowRef}>
        {items.map((item) => (
          <PosterCard
            key={item.id}
            item={item}
            isFavorite={favorites.includes(item.id)}
            onOpen={() => onOpen(item)}
            onPlay={onPlay ? () => onPlay(item) : undefined}
            onToggleFavorite={() => onToggleFavorite(item)}
          />
        ))}
      </div>
    </section>
  );
}

function DetailsModal({
  item,
  isFavorite,
  onClose,
  onToggleFavorite,
  onPlayMovie,
}: {
  item: CatalogItem;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
  onPlayMovie?: (selection: PlaybackSelection) => void;
}) {
  const [shareStatus, setShareStatus] = useState<"idle" | "copied">("idle");
  const firstSeason = item.seriesSeasons?.[0];
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState(firstSeason?.number ?? 1);
  const [selectedEpisodeNumber, setSelectedEpisodeNumber] = useState(firstSeason?.episodes[0]?.number ?? 1);
  const selectedSeason = item.seriesSeasons?.find((season) => season.number === selectedSeasonNumber) ?? firstSeason;
  const selectedEpisode = selectedSeason?.episodes.find((episode) => episode.number === selectedEpisodeNumber) ?? selectedSeason?.episodes[0];

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" ||
        event.key === "Back" ||
        event.keyCode === 27 ||
        event.keyCode === 10009 ||
        event.keyCode === 461 ||
        event.keyCode === 8
      ) {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  const shareItem = async () => {
    const shareUrl = `${window.location.origin}/?titulo=${encodeURIComponent(item.id)}`;
    const shareData = {
      title: `${item.title} | Cineclub`,
      text: `Assista ${item.title} no Cineclub.`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const helper = document.createElement("textarea");
        helper.value = shareUrl;
        helper.setAttribute("readonly", "true");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        const copied = document.execCommand("copy");
        helper.remove();
        if (!copied) throw new Error("Não foi possível copiar o link");
      }

      setShareStatus("copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  };

  return (
    <div
      className="modal-layer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-title"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <div className="details-modal">
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
        >
          <X size={20} />
        </button>
        <div className="details-visual">
          <img src={item.poster} alt={`Pôster de ${item.title}`} />
          <div className="details-visual-overlay" />
          <div className="details-visual-label">
            <span /> CINECLUB STREAMING
          </div>
        </div>
        <div className="details-content">
          <p className="section-kicker">
            <span />
            Escolha para assistir
          </p>
          <h2 id="details-title">{item.title}</h2>
          <div className="detail-meta">
            <span>{item.year ?? "—"}</span>
            <span>{item.rating ? `Classificação ${item.rating}` : item.type}</span>
            <span>{item.seasons}</span>
            <span>{item.language}</span>
          </div>
          <p className="details-synopsis">{item.synopsis}</p>
          <div className="tag-list">
            {item.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="detail-actions">
            <button
              className={`button ${isFavorite ? "button-secondary saved" : "button-secondary"}`}
              type="button"
              onClick={onToggleFavorite}
            >
              {isFavorite ? <Check size={17} /> : <Plus size={17} />}
              {isFavorite ? "Na minha lista" : "Minha lista"}
            </button>
            {item.type === "Filme" && (
              <button
                className="button button-secondary share-button"
                type="button"
                onClick={shareItem}
              >
                <Share2 size={17} /> {shareStatus === "copied" ? "Link copiado" : "Compartilhar"}
              </button>
            )}
            <span className="detail-note">
              <Languages size={15} /> {item.availability}
            </span>
          </div>

          {/* Único botão principal de reprodução */}
          {item.seriesSeasons?.length && item.embedPlayId ? (
            <section className="episode-picker" aria-labelledby="episode-picker-title">
              <div className="episode-picker-heading">
                <div>
                  <p className="section-kicker"><span /> Guia de episódios</p>
                  <h3 id="episode-picker-title">Escolha seu próximo capítulo</h3>
                </div>
                <span className="episode-count">{selectedSeason?.episodes.length ?? 0} episódios</span>
              </div>
              <div className="season-chips" role="tablist" aria-label="Temporadas">
                {item.seriesSeasons.map((season) => (
                  <button
                    key={season.number}
                    type="button"
                    role="tab"
                    aria-selected={selectedSeasonNumber === season.number}
                    className={selectedSeasonNumber === season.number ? "is-active" : ""}
                    onClick={() => {
                      setSelectedSeasonNumber(season.number);
                      setSelectedEpisodeNumber(season.episodes[0]?.number ?? 1);
                    }}
                  >
                    T{String(season.number).padStart(2, "0")}
                  </button>
                ))}
              </div>
              <div className="episode-list" role="listbox" aria-label={`Episódios da temporada ${selectedSeasonNumber}`}>
                {selectedSeason?.episodes.map((episode) => (
                  <button
                    key={episode.number}
                    type="button"
                    role="option"
                    aria-selected={selectedEpisode?.number === episode.number}
                    className={`episode-card ${selectedEpisode?.number === episode.number ? "is-active" : ""}`}
                    onClick={() => setSelectedEpisodeNumber(episode.number)}
                  >
                    <span className="episode-number">{String(episode.number).padStart(2, "0")}</span>
                    <span className="episode-card-copy">
                      <strong>{episode.title}</strong>
                      <small>{episode.synopsis ? "Sinopse disponível" : "Detalhes do episódio"}</small>
                    </span>
                    <span className="episode-card-mark">{selectedEpisode?.number === episode.number ? "●" : "○"}</span>
                  </button>
                ))}
              </div>
              {selectedEpisode && (
                <div className="episode-synopsis-panel">
                  <div className="episode-synopsis-label"><BookOpen size={14} /> Sinopse</div>
                  <h4>E{String(selectedEpisode.number).padStart(2, "0")} · {selectedEpisode.title}</h4>
                  <p>{selectedEpisode.synopsis ?? "A sinopse deste episódio será adicionada em breve."}</p>
                </div>
              )}
              <button
                id={`play-now-${item.id}`}
                className="button button-primary watch-button w-full justify-center"
                type="button"
                onClick={() => {
                  if (!onPlayMovie || !selectedSeason || !selectedEpisode) return;
                  onClose();
                  onPlayMovie({
                    item,
                    watchUrl: buildEmbedPlayEpisodeUrl(item, selectedSeason.number, selectedEpisode.number),
                    episodeLabel: `T${String(selectedSeason.number).padStart(2, "0")} · E${String(selectedEpisode.number).padStart(2, "0")} — ${selectedEpisode.title}`,
                  });
                }}
              >
                <Play size={18} fill="currentColor" /> Assistir agora
              </button>
            </section>
          ) : item.watchUrl ? (
            <div className="mt-4">
              <button
                id={`play-now-${item.id}`}
                className="button button-primary watch-button w-full justify-center"
                type="button"
                onClick={() => {
                  onClose();
                  if (onPlayMovie) onPlayMovie({ item, watchUrl: item.watchUrl! });
                }}
              >
                <Play size={18} fill="currentColor" /> Assistir agora
              </button>
            </div>
          ) : item.accessLinks.length > 0 && item.accessLinks[0]?.href ? (
            <div className="mt-4">
              <a
                id={`play-now-${item.id}`}
                className="button button-primary watch-button w-full justify-center"
                href={item.accessLinks[0].href}
                target="_blank"
                rel="noreferrer"
              >
                <Play size={18} fill="currentColor" /> Assistir agora
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Tudo");
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [playingMovie, setPlayingMovie] = useState<PlaybackSelection | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [topIndex, setTopIndex] = useState(0);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("cineclub-list") ?? "[]") as string[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cineclub-list", JSON.stringify(favorites));
  }, [favorites]);

  // Check URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get("titulo") || params.get("filme") || params.get("assistir");
    if (!sharedId) return;
    const sharedItem = getCatalogItem(sharedId);
    if (sharedItem) {
      if ((params.get("assistir") || params.get("filme")) && sharedItem.watchUrl) {
        setPlayingMovie({ item: sharedItem, watchUrl: sharedItem.watchUrl });
      } else {
        setSelectedItem(sharedItem);
      }
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const playCatalogItem = (item: CatalogItem) => {
    if (item.watchUrl) {
      setPlayingMovie({ item, watchUrl: item.watchUrl });
    } else {
      setSelectedItem(item);
    }
  };

  const toggleFavorite = (item: CatalogItem) =>
    setFavorites((current) =>
      current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]
    );

  const scrollTo = (id: string) => {
    document.querySelector(`[data-row="${id}"]`)?.scrollIntoView({ behavior: "auto", block: "start" });
    setMobileOpen(false);
  };

  const filters = ["Tudo", "Sobrenatural", "Terror", "Fantasia", "Drama", "Comédia", "Anime"];
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
  const filtered = useMemo(
    () =>
      catalog.filter((item) => {
        const matchesQuery =
          !normalizedQuery ||
          [item.title, item.synopsis, ...item.genres, ...item.tags]
            .join(" ")
            .toLocaleLowerCase("pt-BR")
            .includes(normalizedQuery);
        const matchesFilter =
          activeFilter === "Tudo" ||
          item.genres.some((genre) =>
            genre.toLocaleLowerCase("pt-BR").includes(activeFilter.toLocaleLowerCase("pt-BR"))
          );
        return matchesQuery && matchesFilter;
      }),
    [activeFilter, normalizedQuery]
  );

  const favoriteItems = favorites
    .map((id) => getCatalogItem(id))
    .filter(Boolean) as CatalogItem[];

  const topFive = useMemo(
    () =>
      catalog
        .filter((item) => item.type === "Série" && typeof item.imdbRating === "number")
        .sort(
          (a, b) =>
            (b.imdbRating ?? 0) - (a.imdbRating ?? 0) ||
            (Number(b.imdbVotes?.replace(/\D/g, "")) || 0) -
              (Number(a.imdbVotes?.replace(/\D/g, "")) || 0)
        )
        .slice(0, 5),
    []
  );

  const hero = topFive[topIndex] ?? topFive[0] ?? catalog[0];

  useEffect(() => {
    if (topFive.length < 2) return;
    const timer = window.setInterval(
      () => setTopIndex((current) => (current + 1) % topFive.length),
      8500
    );
    return () => window.clearInterval(timer);
  }, [topFive.length]);

  const hasSearch = Boolean(normalizedQuery || activeFilter !== "Tudo");

  return (
    <div
      className="cineclub-app"
    >
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="header-inner shell">
          <button
            className="brand"
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Voltar ao início do Cineclub"
          >
            <img src={markUrl} alt="" />
            <span>
              cine<em>club</em>
            </span>
          </button>

          <nav
            id="main-navigation"
            className={`main-nav ${mobileOpen ? "is-open" : ""}`}
            aria-label="Navegação principal"
          >
            <button
              className="active"
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                setMobileOpen(false);
              }}
            >
              Início
            </button>
            <button type="button" onClick={() => scrollTo("doors")}>
              Séries
            </button>
            <button type="button" onClick={() => scrollTo("terror")}>
              Terror
            </button>
            <button type="button" onClick={() => scrollTo("films")}>
              Filmes
            </button>
            <button type="button" onClick={() => scrollTo("top-five")}>
              Top 5 IMDb
            </button>
            <button type="button" onClick={() => scrollTo("my-list")}>
              Minha lista <span>{favorites.length || ""}</span>
            </button>
            <button type="button" onClick={() => scrollTo("about")}>
              Sobre
            </button>
          </nav>

          <div className="header-tools">
            <label className="search-field">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar títulos"
                aria-label="Buscar no catálogo"
              />
            </label>



            <button
              className="mobile-menu"
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="main-navigation"
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero-section" style={{ backgroundImage: `url(${hero.poster})` }}>
          <div className="hero-overlay" />
          <div className="hero-grain" />
          <div className="hero-content shell">
            <p className="hero-kicker">
              <span /> TOP {topIndex + 1} / RECOMENDADOS PELO IMDb
            </p>
            <h1>{hero.title}</h1>
            <p className="hero-intro">Uma das séries mais bem avaliadas do catálogo.</p>
            <p className="hero-copy">{hero.synopsis}</p>
            <div className="hero-meta">
              <span>{hero.year}</span>
              <span>{hero.type}</span>
              <span>{hero.seasons}</span>
              <span>{hero.genres[0]}</span>
              <span className="hero-imdb">
                <strong>{ratingStars(hero.imdbRating)}</strong>{" "}
                {hero.imdbRating?.toFixed(1).replace(".", ",")}/10 IMDb
              </span>
            </div>
            <div className="hero-actions">
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  if (hero.watchUrl) {
                    playCatalogItem(hero);
                  } else {
                    setSelectedItem(hero);
                  }
                }}
              >
                <Play size={17} fill="currentColor" /> Assistir agora
              </button>
              <button
                className="button button-ghost"
                type="button"
                onClick={() => toggleFavorite(hero)}
              >
                {favorites.includes(hero.id) ? <Check size={17} /> : <Plus size={17} />}
                {favorites.includes(hero.id) ? "Na minha lista" : "Minha lista"}
              </button>
            </div>
          </div>
          <div className="hero-index">
            TOP {topIndex + 1} <span>/</span> 05
          </div>
          <div className="hero-bottom-line shell">
            <span>STREAMING CINECLUB</span>
            <span>Assista no celular, onde estiver</span>
            <ArrowUpRight size={15} />
          </div>
        </section>

        {/* Top 5 Section */}
        <section
          className="top-five-section shell"
          data-row="top-five"
          aria-labelledby="top-five-title"
        >
          <div className="top-five-heading">
            <div>
              <p className="section-kicker">
                <span />
                Ranking do catálogo
              </p>
              <h2 id="top-five-title">Top 5 recomendados pelo IMDb</h2>
              <p>Somente séries disponíveis no Cineclub, ordenadas pela nota exibida no IMDb.</p>
            </div>
            <span className="top-five-updated">Notas conferidas em 2026</span>
          </div>
          <div className="top-five-grid">
            {topFive.map((item, index) => (
              <TopFiveCard
                key={item.id}
                item={item}
                rank={index + 1}
                isActive={index === topIndex}
                onSelect={() => setTopIndex(index)}
                onOpen={() => setSelectedItem(item)}
              />
            ))}
          </div>
        </section>

        {/* Catalog Search & Genres */}
        <section className="discovery-strip shell" aria-label="Filtros do catálogo">
          <div className="discovery-copy">
            <p className="section-kicker">
              <span />
              Explore o catálogo
            </p>
            <h2>Encontre algo para assistir.</h2>
          </div>
          <div className="filter-list">
            {filters.map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? "active" : ""}
                type="button"
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="discovery-status">
            <Filter size={15} /> {filtered.length} títulos
          </div>
        </section>

        {/* Catalog Grid / Rows */}
        <section className="catalog-area">
          {hasSearch ? (
            <div className="search-results shell">
              <div className="row-heading-copy">
                <p className="section-kicker">
                  <span />
                  Busca no catálogo
                </p>
                <h2>
                  {normalizedQuery
                    ? `Resultados para “${query}”`
                    : `Títulos de ${activeFilter}`}
                </h2>
                <p>
                  {filtered.length
                    ? "Escolha um título para assistir agora."
                    : "Nenhum título encontrado. Tente outra palavra ou outro clima."}
                </p>
              </div>
              {filtered.length ? (
                <div className="results-grid">
                  {filtered.map((item) => (
                    <PosterCard
                      key={item.id}
                      item={item}
                      isFavorite={favorites.includes(item.id)}
                      onOpen={() => setSelectedItem(item)}
                      onPlay={item.watchUrl ? () => playCatalogItem(item) : undefined}
                      onToggleFavorite={() => toggleFavorite(item)}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Sparkles size={22} />
                  <span>Nenhum título disponível com essa busca.</span>
                </div>
              )}
            </div>
          ) : (
            <>
              {favoriteItems.length > 0 && (
                <CatalogRow
                  id="my-list"
                  eyebrow="Sua seleção"
                  title="Minha lista"
                  description="Títulos guardados para assistir em uma próxima sessão."
                  items={favoriteItems}
                  favorites={favorites}
                  onOpen={setSelectedItem}
                  onPlay={playCatalogItem}
                  onToggleFavorite={toggleFavorite}
                />
              )}
              {favoriteItems.length === 0 && (
                <section className="empty-list shell" data-row="my-list">
                  <div>
                    <p className="section-kicker">
                      <span />
                      Minha lista
                    </p>
                    <h2>Salve para assistir depois.</h2>
                    <p>Adicione títulos com o símbolo + e eles aparecerão aqui.</p>
                  </div>
                  <BookOpen size={28} />
                </section>
              )}
              {collections.map((collection) => {
                const items = collection.itemIds
                  .map((id) => getCatalogItem(id))
                  .filter(Boolean) as CatalogItem[];
                return (
                  <CatalogRow
                    key={collection.id}
                    id={collection.id}
                    eyebrow={collection.eyebrow}
                    title={collection.title}
                    description={collection.description}
                    items={items}
                    favorites={favorites}
                    onOpen={setSelectedItem}
                    onPlay={playCatalogItem}
                    onToggleFavorite={toggleFavorite}
                  />
                );
              })}
            </>
          )}
        </section>

        {/* About section */}
        <section
          className="about-section shell"
          data-row="about"
          aria-labelledby="about-title"
        >
          <div className="about-intro">
            <p className="section-kicker">
              <span />
              Nossa história
            </p>
            <h2 id="about-title">O Cine Club começou em outro lugar.</h2>
            <p className="about-lead">
              Antes de ser uma área própria de entretenimento, o projeto nasceu dentro do site
              Caçadores Winchesters.
            </p>
          </div>
          <div className="about-story">
            <p>
              Anteriormente chamado de <strong>Cineclube</strong>, o projeto funcionava como uma
              aba ligada ao universo de Supernatural e aos conteúdos relacionados aos Winchesters.
            </p>
            <p>
              Com o tempo, o Cineclube ganhou identidade própria como <strong>Cine Club</strong>:
              pensado para uma experiência simples, rápida e confortável no celular.
            </p>
          </div>
          <div className="about-pillars" aria-label="Pilares do projeto">
            <article>
              <span>01</span>
              <h3>Cine Club</h3>
              <p>A área audiovisual que cresceu e ganhou seu próprio espaço.</p>
            </article>
          </div>
        </section>
      </main>

      {/* Persistent TV Remote Helper Bar at bottom of screen in TV Mode */}
      <footer className="site-footer shell">
        <div className="footer-brand">
          <img src={markUrl} alt="" />
          <span>
            cine<em>club</em>
          </span>
        </div>
        <p>Uma curadoria independente para histórias que deixam marcas.</p>
        <span className="footer-stamp">MOBILE EDITION 2026</span>
      </footer>

      {/* Modals & Player */}
      {selectedItem && (
        <DetailsModal
          item={selectedItem}
          isFavorite={favorites.includes(selectedItem.id)}
          onClose={() => setSelectedItem(null)}
          onPlayMovie={(selection) => {
            setSelectedItem(null);
            setPlayingMovie(selection);
          }}
          onToggleFavorite={() => toggleFavorite(selectedItem)}
        />
      )}

      {playingMovie && (
        <MoviePlayerModal
          movie={playingMovie.item}
          watchUrl={playingMovie.watchUrl}
          episodeLabel={playingMovie.episodeLabel}
          onClose={() => setPlayingMovie(null)}
        />
      )}
    </div>
  );
}
