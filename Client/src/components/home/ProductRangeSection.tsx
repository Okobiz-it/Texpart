"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/lib/cloudinaryUrl";

export default function ProductRangeSection() {
  const [featuredList, setFeaturedList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;
    async function loadFeatured() {
      try {
        const res = await fetch("/api/featured-products", { cache: "no-store" });
        const data = await res.json();
        if (isMounted && data.success) {
          if (Array.isArray(data.featuredProducts) && data.featuredProducts.length > 0) {
            setFeaturedList(data.featuredProducts.slice(0, 10));
          } else {
            const combined = [
              ...(Array.isArray(data.privateFeatured) ? data.privateFeatured : []),
              ...(Array.isArray(data.commercialFeatured) ? data.commercialFeatured : []),
            ];
            setFeaturedList(combined.slice(0, 10));
          }
        }
      } catch (err) {
        console.error("Failed to load featured products", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  const markLoaded = (key: string) => {
    setLoadedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  return (
    <section id="product-range" className="py-10 sm:py-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Section Header with Blue Accent Bars */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-[#0066CC] flex items-center gap-3">
              <span className="w-8 sm:w-12 h-[2px] bg-[#0066CC] inline-block shrink-0" />
              <span>Our Product Range</span>
              <span className="w-8 sm:w-12 h-[2px] bg-[#0066CC] inline-block shrink-0" />
            </h2>
            <p className="text-xs text-slate-500 font-normal">
              Authentic apparel accessories and precision commercial print solutions manufactured for export.
            </p>
          </div>

          <Link
            href="/work"
            className="text-xs font-heading font-bold text-[#0066CC] hover:underline inline-flex items-center gap-1.5 shrink-0"
          >
            <span>View All Products</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 10 Featured Cards Grid with Skeleton Loading */}
        {isLoading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4"
            aria-label="Loading featured products"
            role="status"
          >
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-[4px] border border-slate-200 overflow-hidden flex flex-col animate-pulse"
              >
                <div className="w-full aspect-square bg-slate-200/80" />
                <div className="p-2.5 border-t border-slate-100 flex items-center justify-center">
                  <div className="h-3 w-3/4 rounded bg-slate-200/80" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredList.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400 bg-slate-50 rounded-[4px]">
            No featured products to show.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {featuredList.slice(0, 10).map((item, idx) => {
              const rawSrc = item.frontImage || item.image || item.logoUrl || "";
              const isCloudinary = isCloudinaryUrl(rawSrc);
              const imgSrc = optimizeCloudinaryUrl(rawSrc, 600);
              const key = `${item._id || item.id || idx}-${rawSrc}`;
              const isLoaded = Boolean(loadedImages[key]);
              return (
                <Link
                  key={item._id || item.id || idx}
                  href={item.href || `/products/${item.slug || item.id || item._id}`}
                  className="group bg-white rounded-[4px] border border-slate-200 hover:border-[#0066CC] overflow-hidden flex flex-col transition-all duration-200 hover:shadow-sm"
                >
                  <div className="relative w-full aspect-square overflow-hidden bg-slate-100">
                    {!isLoaded && (
                      <div className="absolute inset-0 bg-slate-200/80 animate-pulse" />
                    )}
                    {imgSrc && (
                      <Image
                        src={imgSrc}
                        alt={item.name}
                        fill
                        unoptimized={isCloudinary}
                        loading="lazy"
                        decoding="async"
                        className={`object-cover transition-all duration-300 group-hover:scale-105 ${
                          isLoaded ? "opacity-100" : "opacity-0"
                        }`}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
                        onLoad={() => markLoaded(key)}
                        onError={() => markLoaded(key)}
                      />
                    )}
                  </div>
                  <div className="p-2 sm:p-2.5 text-center bg-white border-t border-slate-100 flex-grow flex items-center justify-center">
                    <h4 className="text-xs font-heading font-bold text-[#0A2540] group-hover:text-[#0066CC] transition-colors leading-tight">
                      {item.name}
                    </h4>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
