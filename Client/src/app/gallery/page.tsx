"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/lib/cloudinaryUrl";
import { useQuote } from "@/context/QuoteContext";
import {
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  X,
  ImageIcon,
  Info,
  Play,
  Pause,
  ArrowRight,
} from "lucide-react";

interface GalleryPhoto {
  id: string;
  title: string;
  category?: string;
  categoryLabel?: string;
  image: string;
  description?: string;
  location?: string;
  meta?: string;
}

const ITEMS_PER_PAGE = 20;

export default function GalleryPage() {
  const { openGeneralQuote } = useQuote();
  const [items, setItems] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);

  // Lightbox state
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);

  const loadGallery = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) setIsLoading(true);
      const res = await fetch("/api/gallery", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setItems(data.data);
      }
    } catch (err) {
      console.error("Failed to load gallery items", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery(true);
    const onFocus = () => loadGallery(false);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadGallery]);

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedItems = items.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const markImageLoaded = useCallback((key: string) => {
    setLoadedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    setIsFullscreen(false);
    setIsPlaying(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (typeof document !== "undefined") {
      try {
        if (next && lightboxRef.current && lightboxRef.current.requestFullscreen) {
          await lightboxRef.current.requestFullscreen();
        } else if (!next && document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Fallback to CSS viewport fullscreen seamlessly
      }
    }
  }, [isFullscreen]);

  // Sync CSS state when user exits native fullscreen with Esc
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const handlePrev = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (items.length === 0) return;
      setActiveIndex((prev) => (prev !== null ? (prev - 1 + items.length) % items.length : null));
    },
    [items.length]
  );

  const handleNext = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (items.length === 0) return;
      setActiveIndex((prev) => (prev !== null ? (prev + 1) % items.length : null));
    },
    [items.length]
  );

  // Slideshow auto-advance controller
  useEffect(() => {
    if (activeIndex === null || !isPlaying || items.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev !== null ? (prev + 1) % items.length : null));
    }, 4000);
    return () => clearInterval(timer);
  }, [activeIndex, isPlaying, items.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFullscreen) {
          toggleFullscreen();
        } else {
          closeLightbox();
        }
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if (e.key === "i" || e.key === "I") {
        setShowInfo((prev) => !prev);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, isFullscreen, closeLightbox, toggleFullscreen, handlePrev, handleNext]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="bg-slate-50 text-[#0A2540]">
      {/* 1. Hero Banner (Consistent with all Client pages) */}
      <section className="pt-32 sm:pt-36 pb-14 sm:pb-16 bg-gradient-to-r from-[#061730] via-[#0A2540] to-[#003B73] text-white overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-2.5">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-black uppercase tracking-tight text-white leading-tight">
              Manufacturing &amp; Sourcing <br className="hidden sm:inline" />
              <span className="text-blue-400">Gallery Archive</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
              Explore authentic photography from our garment assembly lines, precision loom workshops, Heidelberg offset printing presses, and luxury packaging ateliers in Bangladesh.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Gallery Grid (20 images per page, image + caption) */}
      <section id="gallery-grid" className="py-10 sm:py-12 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Summary Bar */}
          {!isLoading && items.length > 0 && (
            <div className="flex items-center justify-between gap-4 mb-6 pb-3 border-b border-slate-200 text-xs text-slate-500">
              <span>
                Showing{" "}
                <strong className="text-[#0A2540]">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}&ndash;
                  {Math.min(currentPage * ITEMS_PER_PAGE, items.length)}
                </strong>{" "}
                of <strong className="text-[#0A2540]">{items.length}</strong> photos
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          )}

          {isLoading ? (
            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
              aria-label="Loading gallery photos"
              role="status"
            >
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-[4px] border border-slate-200 overflow-hidden animate-pulse"
                >
                  <div className="w-full aspect-[4/3] bg-slate-200/80" />
                  <div className="p-2.5 border-t border-slate-100">
                    <div className="h-3 w-3/4 rounded bg-slate-200/80 mx-auto" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center max-w-lg mx-auto my-6 shadow-xs space-y-3">
              <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-100 text-[#0066CC] mx-auto flex items-center justify-center">
                <ImageIcon className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-heading font-bold text-[#0A2540]">
                No Gallery Photos Yet
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Photos uploaded from the Admin Gallery Archive will appear here automatically.
              </p>
              <button
                type="button"
                onClick={openGeneralQuote}
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-[#0066CC] hover:bg-[#0052CC] text-white text-xs font-heading font-bold uppercase tracking-wider rounded-[4px] transition-colors cursor-pointer"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {paginatedItems.map((item, index) => {
                const globalIndex = (currentPage - 1) * ITEMS_PER_PAGE + index;
                const imgKey = `${item.id}-${item.image}`;
                const isLoaded = Boolean(loadedImages[imgKey]);

                return (
                  <button
                    key={item.id || globalIndex}
                    type="button"
                    onClick={() => {
                      setActiveIndex(globalIndex);
                      setShowInfo(true);
                    }}
                    className="group text-left bg-white rounded-[4px] border border-slate-200 hover:border-[#0066CC] overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0066CC]/40"
                  >
                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-slate-100">
                      {!isLoaded && (
                        <div className="absolute inset-0 bg-slate-200/80 animate-pulse" />
                      )}
                      {item.image && (
                        <Image
                          src={optimizeCloudinaryUrl(item.image, 600)}
                          alt={item.title || "Gallery photo"}
                          fill
                          unoptimized={isCloudinaryUrl(item.image)}
                          loading="lazy"
                          decoding="async"
                          className={`object-cover transition-all duration-300 group-hover:scale-105 ${
                            isLoaded ? "opacity-100" : "opacity-0"
                          }`}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 280px"
                          onLoad={() => markImageLoaded(imgKey)}
                          onError={() => markImageLoaded(imgKey)}
                        />
                      )}

                      {/* Hover Expand Overlay */}
                      <div className="absolute inset-0 bg-[#061730]/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                        <div className="w-9 h-9 rounded-[4px] bg-white text-[#0066CC] flex items-center justify-center shadow-lg">
                          <Maximize2 className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    {/* Caption Bar */}
                    <div className="p-2.5 border-t border-slate-100 flex-grow flex items-center justify-center text-center bg-white">
                      <span
                        className="text-xs font-heading font-semibold text-[#0A2540] group-hover:text-[#0066CC] transition-colors line-clamp-2 leading-snug"
                        title={item.title}
                      >
                        {item.title || "Gallery Photo"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Pagination Controls (20 per page) */}
          {!isLoading && totalPages > 1 && (
            <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-500 font-medium">
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} &ndash;{" "}
                {Math.min(currentPage * ITEMS_PER_PAGE, items.length)} of{" "}
                {items.length} Archive Photos
              </span>

              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((prev) => Math.max(1, prev - 1));
                    document.getElementById("gallery-grid")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-[4px] text-xs font-heading font-bold border border-slate-200 bg-white text-[#0A2540] hover:border-[#0066CC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }).map((_, pIdx) => {
                  const pageNum = pIdx + 1;
                  const isActive = pageNum === currentPage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setCurrentPage(pageNum);
                        document.getElementById("gallery-grid")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`w-8 h-8 rounded-[4px] text-xs font-heading font-bold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#0066CC] text-white shadow-sm"
                          : "bg-white text-slate-600 border border-slate-200 hover:border-[#0066CC]"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
                    document.getElementById("gallery-grid")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-[4px] text-xs font-heading font-bold border border-slate-200 bg-white text-[#0A2540] hover:border-[#0066CC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Fullscreen Lightbox Viewer with Image Controller, Slideshow & Description */}
      {activeIndex !== null && activeItem && (
        <div
          ref={lightboxRef}
          className="fixed inset-0 z-[9999] overflow-hidden flex flex-col justify-between transition-colors duration-300 backdrop-blur-md"
          style={{
            backgroundColor: isFullscreen ? "#000000" : "rgba(5, 15, 30, 0.96)",
          }}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title || "Gallery viewer"}
        >
          {/* Backdrop Click Area */}
          <div className="fixed inset-0" onClick={closeLightbox} aria-hidden="true" />

          {/* Top Controller Bar */}
          <div
            className="relative z-[10000] flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-b from-black/80 to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2.5 py-1 rounded-[4px] bg-white/10 border border-white/20 text-xs font-mono font-bold text-blue-300 shrink-0">
                {activeIndex + 1} / {items.length}
              </span>
              {activeItem.title && (
                <span className="text-xs sm:text-sm font-heading font-semibold text-white truncate">
                  {activeItem.title}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Slideshow Play/Pause */}
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="px-2.5 py-2 rounded-[4px] bg-black/70 hover:bg-[#0066CC] text-white flex items-center gap-1.5 transition-all border border-white/25 text-xs font-heading font-bold cursor-pointer"
                  title={isPlaying ? "Pause Slideshow (Space)" : "Play Slideshow (Space)"}
                  aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span className="hidden md:inline">{isPlaying ? "Pause" : "Play"}</span>
                </button>
              )}

              {/* Info / Description Toggle */}
              <button
                type="button"
                onClick={() => setShowInfo((prev) => !prev)}
                className={`px-2.5 py-2 rounded-[4px] text-white flex items-center gap-1.5 transition-all border text-xs font-heading font-bold cursor-pointer ${
                  showInfo
                    ? "bg-[#0066CC] border-[#0066CC]"
                    : "bg-black/70 border-white/25 hover:bg-white/15"
                }`}
                title="Toggle Caption & Description (I)"
                aria-label="Toggle caption and description"
              >
                <Info className="w-4 h-4" />
                <span className="hidden md:inline">Info</span>
              </button>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="px-2.5 py-2 rounded-[4px] bg-black/70 hover:bg-[#0066CC] text-white flex items-center gap-1.5 transition-all border border-white/25 text-xs font-heading font-bold cursor-pointer"
                title={isFullscreen ? "Exit Fullscreen (F / Esc)" : "Fullscreen (F)"}
                aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-4 h-4" />
                    <span className="hidden md:inline">Exit</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-4 h-4" />
                    <span className="hidden md:inline">Fullscreen</span>
                  </>
                )}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={closeLightbox}
                className="w-9 h-9 rounded-[4px] bg-black/70 hover:bg-red-600 text-white flex items-center justify-center transition-all border border-white/25 cursor-pointer"
                title="Close (Esc)"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Image Stage with Prev / Next Controllers */}
          <div className="relative z-[9999] flex-grow flex items-center justify-center px-3 sm:px-16 min-h-0">
            {items.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-[10000] w-10 h-10 sm:w-12 sm:h-12 rounded-[4px] bg-black/75 hover:bg-[#0066CC] text-white flex items-center justify-center transition-all shadow-2xl border border-white/25 hover:scale-105 cursor-pointer"
                aria-label="Previous image"
                title="Previous (Arrow Left)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div
              className="relative w-full h-full max-w-6xl mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-in-out ${
                    activeIndex === idx
                      ? "opacity-100 z-10 pointer-events-auto"
                      : "opacity-0 z-0 pointer-events-none"
                  }`}
                >
                  {item.image && Math.abs(activeIndex - idx) <= 1 && (
                    <Image
                      src={optimizeCloudinaryUrl(item.image, 1600)}
                      alt={item.title || "Gallery photo"}
                      fill
                      unoptimized={isCloudinaryUrl(item.image)}
                      className="object-contain select-none"
                      priority={activeIndex === idx}
                      sizes="100vw"
                    />
                  )}
                </div>
              ))}
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-[10000] w-10 h-10 sm:w-12 sm:h-12 rounded-[4px] bg-black/75 hover:bg-[#0066CC] text-white flex items-center justify-center transition-all shadow-2xl border border-white/25 hover:scale-105 cursor-pointer"
                aria-label="Next image"
                title="Next (Arrow Right)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption, Description & Thumbnail Strip */}
          <div
            className="relative z-[10000] px-4 sm:px-6 pt-3 pb-4 bg-gradient-to-t from-black/95 via-black/80 to-transparent space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Caption & Description Panel */}
            {showInfo && (
              <div className="max-w-3xl mx-auto text-center px-4 py-2.5 rounded-[6px] bg-black/65 border border-white/15 backdrop-blur-md shadow-xl">
                <h3 className="text-sm sm:text-base font-heading font-bold text-white">
                  {activeItem.title || "Gallery Photo"}
                </h3>
                {activeItem.description && activeItem.description.trim().length > 0 && (
                  <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed mt-1">
                    {activeItem.description}
                  </p>
                )}
              </div>
            )}

            {/* Thumbnail Strip Controller */}
            {items.length > 1 && !isFullscreen && (
              <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-1 max-w-4xl mx-auto">
                {items.map((thumb, idx) => (
                  <button
                    key={thumb.id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative w-12 h-9 sm:w-14 sm:h-10 rounded-[3px] overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      activeIndex === idx
                        ? "border-[#0066CC] scale-105 opacity-100"
                        : "border-white/20 opacity-50 hover:opacity-90"
                    }`}
                    aria-label={`View image ${idx + 1}`}
                  >
                    {thumb.image && (
                      <Image
                        src={optimizeCloudinaryUrl(thumb.image, 200)}
                        alt={thumb.title || `Thumb ${idx + 1}`}
                        fill
                        unoptimized={isCloudinaryUrl(thumb.image)}
                        loading="lazy"
                        className="object-cover"
                        sizes="64px"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
