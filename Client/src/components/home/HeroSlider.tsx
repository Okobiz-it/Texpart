"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { optimizeCloudinaryUrl } from "@/lib/cloudinaryUrl";

export interface HeroBannerItem {
  id: string | number;
  src?: string;
  imageUrl?: string;
  alt?: string;
  title?: string;
}

interface HeroSliderProps {
  initialBanners?: HeroBannerItem[];
}

export default function HeroSlider({ initialBanners }: HeroSliderProps) {
  const hasInitial = Array.isArray(initialBanners) && initialBanners.length > 0;
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [heroBanners, setHeroBanners] = useState<HeroBannerItem[]>(
    hasInitial ? initialBanners : []
  );
  const [isFetching, setIsFetching] = useState(!hasInitial);
  const [loadedSlides, setLoadedSlides] = useState<Record<string, boolean>>({});

  // Only fetch client-side if SSR didn't supply initial banners
  useEffect(() => {
    if (hasInitial) return;
    let isMounted = true;
    async function loadBanners() {
      try {
        const res = await fetch("/api/hero-banners", { cache: "no-store" });
        const data = await res.json();
        if (isMounted && data.success && Array.isArray(data.data) && data.data.length > 0) {
          setHeroBanners(data.data);
          setCurrentSlide(0);
        }
      } catch (err) {
        console.error("Failed to load hero banners", err);
      } finally {
        if (isMounted) setIsFetching(false);
      }
    }
    loadBanners();
    return () => {
      isMounted = false;
    };
  }, [hasInitial]);

  const markSlideLoaded = useCallback((key: string) => {
    setLoadedSlides((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const activeBanner = heroBanners[currentSlide];
  const activeKey = activeBanner
    ? `${activeBanner.id ?? currentSlide}-${activeBanner.src || activeBanner.imageUrl || ""}`
    : "";
  const isActiveSlideLoaded = Boolean(activeKey && loadedSlides[activeKey]);

  useEffect(() => {
    if (isPaused || isFetching || heroBanners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroBanners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, isFetching, heroBanners.length]);

  const prevSlide = () => {
    if (heroBanners.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + heroBanners.length) % heroBanners.length);
  };

  const nextSlide = () => {
    if (heroBanners.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % heroBanners.length);
  };

  // Never hide SSR-rendered first slide behind a skeleton opacity=0 wall (hurts LCP)
  const showSkeleton = isFetching || (heroBanners.length > 0 && !hasInitial && !isActiveSlideLoaded);

  return (
    <section
      className="relative pt-[60px] sm:pt-[68px] lg:pt-[72px] bg-white border-b border-slate-200 overflow-hidden group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative w-full aspect-[3584/1184] overflow-hidden bg-slate-100 shadow-sm">
        {showSkeleton && (
          <div
            className="absolute inset-0 z-10 bg-gradient-to-r from-slate-200/80 via-slate-100 to-slate-200/80 animate-pulse"
            aria-label="Loading banner"
            role="status"
          />
        )}

        {heroBanners.length > 0 && (
          <div
            className="flex h-full w-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {heroBanners.map((banner, idx) => {
              const rawSrc = banner.src || banner.imageUrl || "";
              const isCloudinary = rawSrc.includes("res.cloudinary.com");
              const imgSrc = optimizeCloudinaryUrl(rawSrc, 1920);
              const slideKey = `${banner.id ?? idx}-${rawSrc}`;
              const isLoaded = Boolean(loadedSlides[slideKey]);
              const isFirstSsr = hasInitial && idx === 0;
              if (!imgSrc) return null;

              return (
                <div key={slideKey} className="w-full h-full flex-shrink-0 relative">
                  <Image
                    src={imgSrc}
                    alt={banner.alt || banner.title || "Texpart Banner"}
                    fill
                    unoptimized={isCloudinary}
                    className={`object-contain sm:object-cover transition-opacity duration-500 ${
                      isFirstSsr || isLoaded ? "opacity-100" : "opacity-0"
                    }`}
                    priority={idx === 0}
                    loading={idx === 0 ? "eager" : "lazy"}
                    fetchPriority={idx === 0 ? "high" : "low"}
                    sizes="100vw"
                    onLoad={() => markSlideLoaded(slideKey)}
                    onError={() => markSlideLoaded(slideKey)}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Navigation Controls */}
        {!isFetching && heroBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-[4px] bg-black/40 hover:bg-[#0066CC] text-white flex items-center justify-center transition-all shadow-md backdrop-blur-sm opacity-80 group-hover:opacity-100 cursor-pointer"
              aria-label="Previous Banner"
            >
              <ChevronLeft className="w-3.5 sm:w-5 h-3.5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-[4px] bg-black/40 hover:bg-[#0066CC] text-white flex items-center justify-center transition-all shadow-md backdrop-blur-sm opacity-80 group-hover:opacity-100 cursor-pointer"
              aria-label="Next Banner"
            >
              <ChevronRight className="w-3.5 sm:w-5 h-3.5 sm:h-5" />
            </button>

            <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center bg-black/30 backdrop-blur-sm px-1.5 sm:px-2 rounded-[4px]">
              {heroBanners.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className="p-2 flex items-center justify-center cursor-pointer"
                  aria-label={`Go to slide ${idx + 1}`}
                >
                  <span
                    className={`block h-1.5 sm:h-2 rounded-[4px] transition-all duration-300 ${
                      currentSlide === idx
                        ? "w-4 sm:w-6 bg-[#0066CC]"
                        : "w-1.5 sm:w-2 bg-white/70 hover:bg-white"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
