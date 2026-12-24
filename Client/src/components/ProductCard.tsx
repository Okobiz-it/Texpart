"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const imgSrc = (product as any).frontImage || product.image || "";
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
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
            src={imgSrc}
            alt={product.name}
            fill
            className={`object-cover transition-all duration-300 group-hover:scale-105 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 180px"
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
