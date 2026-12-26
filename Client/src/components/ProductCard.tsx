"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { isCloudinaryUrl, optimizeCloudinaryUrl } from "@/lib/cloudinaryUrl";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const rawSrc = (product as any).frontImage || product.image || "";
  const isCloudinary = isCloudinaryUrl(rawSrc);
  // Request a crisp 2x Retina-ready width directly from Cloudinary CDN
  const imgSrc = optimizeCloudinaryUrl(rawSrc, 600);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Immediately reveal already-cached images (prevents stuck skeleton flash on reload/back-nav)
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setIsLoaded(true);
    } else if (!imgSrc) {
      setIsLoaded(true);
    }
  }, [imgSrc]);

  return (
    <Link
      href={`/products/${product.id}`}
      className="group bg-white rounded-[4px] border border-slate-200 hover:border-[#0066CC] overflow-hidden flex flex-col transition-all duration-200 hover:shadow-sm"
    >
      {/* Upper Area: Image completely fills the square box with skeleton while loading */}
      <div className="relative w-full aspect-square overflow-hidden bg-slate-100">
        {!isLoaded && (
          <div className="absolute inset-0 bg-slate-200/80 animate-pulse" />
        )}
        {imgSrc && (
          <Image
            ref={imgRef}
            src={imgSrc}
            alt={product.name}
            fill
            unoptimized={isCloudinary}
            loading="lazy"
            decoding="async"
            className={`object-cover transition-all duration-300 group-hover:scale-105 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            onLoad={() => setIsLoaded(true)}
            onError={() => setIsLoaded(true)}
          />
        )}
      </div>

      {/* Bottom Area: Title bar strictly matching Home Page scale, padding and font size */}
      <div className="p-2 sm:p-2.5 text-center bg-white border-t border-slate-100 flex-grow flex items-center justify-center">
        <h4 className="text-xs font-heading font-bold text-[#0A2540] group-hover:text-[#0066CC] transition-colors leading-tight">
          {product.name}
        </h4>
      </div>
    </Link>
  );
}
