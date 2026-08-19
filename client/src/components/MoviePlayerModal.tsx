import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Maximize2, Minimize2 } from "lucide-react";
import { type CatalogItem } from "@/lib/catalog";

interface MoviePlayerModalProps {
  movie: CatalogItem;
  onClose: () => void;
  watchUrl?: string;
  episodeLabel?: string;
}

export default function MoviePlayerModal({
  movie,
  onClose,
  watchUrl,
  episodeLabel,
}: MoviePlayerModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  // Body scroll lock & ESC key handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      }
    };
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  // Fullscreen state listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Browser prevented fullscreen
    }
  };

  const handleReload = () => {
    setHasError(false);
    setShowInstructions(false);
    setReloadKey((prev) => prev + 1);
  };

  return (
    <div
      id="movie-player-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-0 md:p-4 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={containerRef}
        id={`movie-player-container-${movie.id}`}
        className="relative flex flex-col w-full max-w-6xl h-full md:h-[90vh] bg-black border border-[#f6eddb]/15 shadow-2xl overflow-hidden"
      >
        {/* Compact Header: Voltar, Título e Ano, Tela cheia */}
        <header className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 bg-[#0a1a1f] border-b border-[#f6eddb]/15 shrink-0 z-20">
          <button
            id="player-back-button"
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#f6eddb] bg-[#194650]/60 hover:bg-[#a52f4b] border border-[#f6eddb]/20 transition-colors"
            aria-label="Voltar"
          >
            <ArrowLeft size={16} />
            <span>Voltar</span>
          </button>

          <div className="min-w-0 text-center px-2">
            <h2 className="text-sm sm:text-base font-bold text-[#f6eddb] truncate font-serif">
              {movie.title}
              {episodeLabel && (
                <span className="ml-1.5 text-xs font-normal text-[#b8ccca]/80">
                  · {episodeLabel}
                </span>
              )}
              {!episodeLabel && movie.year && (
                <span className="ml-1.5 text-xs font-normal text-[#b8ccca]/80">
                  ({movie.year})
                </span>
              )}
            </h2>
          </div>

          <button
            id="player-fullscreen-button"
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#b8ccca] hover:text-[#f6eddb] bg-[#194650]/60 border border-[#f6eddb]/20 transition-colors"
            aria-label={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span className="hidden sm:inline">
              {isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
            </span>
          </button>
        </header>

        {/* Video Player Frame */}
        <div className="relative w-full h-full flex-1 bg-black flex items-center justify-center overflow-hidden">
          {hasError ? (
            <div
              id="player-adblock-fallback"
              className="p-6 text-center max-w-md mx-4 bg-[#0a1a1f] border border-[#f6eddb]/20 shadow-2xl text-[#f6eddb]"
            >
              <p className="font-semibold text-sm sm:text-base text-[#f6eddb] mb-2 leading-snug">
                Por favor, desative o bloqueador de anúncios para assistir.
              </p>
              <p className="text-xs sm:text-sm text-[#b8ccca] mb-5 leading-relaxed">
                Os anúncios ajudam a manter o site e os servidores funcionando gratuitamente.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  id="player-error-reload-btn"
                  type="button"
                  onClick={handleReload}
                  className="px-4 py-2 bg-[#d65b72] hover:bg-[#a52f4b] text-[#f6eddb] text-xs font-semibold border border-[#f6eddb]/20 transition-colors"
                >
                  Recarregar player
                </button>

                <button
                  id="player-error-guide-btn"
                  type="button"
                  onClick={() => setShowInstructions((prev) => !prev)}
                  className="px-4 py-2 bg-[#12353e] hover:bg-[#194650] text-[#b8ccca] hover:text-[#f6eddb] text-xs font-semibold border border-[#f6eddb]/20 transition-colors"
                >
                  Como desativar o bloqueador
                </button>
              </div>

              {showInstructions && (
                <div className="mt-4 p-3 text-left text-xs bg-[#061216] border border-[#f6eddb]/10 text-[#b8ccca] space-y-1.5">
                  <p>1. Clique no ícone da sua extensão de bloqueador de anúncios (ex: uBlock, AdBlock) no navegador.</p>
                  <p>2. Pause ou desative a proteção apenas para este site.</p>
                  <p>3. Clique no botão <strong>Recarregar player</strong> acima.</p>
                </div>
              )}
            </div>
          ) : watchUrl ? (
            <iframe
              key={`${movie.id}-${reloadKey}`}
              id="ve-iframe"
              src={watchUrl}
              title={`Reprodutor de ${movie.title}`}
              width="100%"
              height="100%"
              allowFullScreen={true}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              frameBorder="0"
              className="w-full h-full border-0"
              onError={() => setHasError(true)}
            />
          ) : (
            <div className="text-center p-8 text-[#b8ccca]">
              <p className="text-sm">Link de reprodução indisponível para este título.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
