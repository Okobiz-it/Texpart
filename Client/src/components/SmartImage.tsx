"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import {
  isCloudinaryUrl,
  optimizeCloudinaryUrl,
  shouldBypassNextImageOptimizer,
} from "@/lib/cloudinaryUrl";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  /** Target Cloudinary width (used only for res.cloudinary.com URLs). */
  cdnWidth?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  showSkeleton?: boolean;
  skeletonClassName?: string;
  /** Reveal image immediately on first paint (recommended for SSR LCP hero). */
  instantReveal?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

function appendRetryParam(url: string, attempt: number): string {
  if (!url || url.startsWith("blob:") || url.startsWith("data:")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}_r=${attempt}`;
}

export default function SmartImage({
  src,
  alt,
  cdnWidth = 800,
  className = "object-cover",
  sizes,
  priority = false,
  loading,
  fetchPriority,
  showSkeleton = true,
  skeletonClassName = "bg-slate-200/80 animate-pulse",
  instantReveal = false,
  onLoad,
  onError,
}: SmartImageProps) {
  const rawSrc = (src || "").trim();
  const isCloud = isCloudinaryUrl(rawSrc);
  const optimizedSrc = isCloud ? optimizeCloudinaryUrl(rawSrc, cdnWidth) : rawSrc;

  const [attempt, setAttempt] = useState(0);
  const [isLoaded, setIsLoaded] = useState(instantReveal);
  const [failed, setFailed] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onLoadRef = useRef(onLoad);
  onLoadRef.current = onLoad;

  const activeSrc =
    attempt === 0
      ? optimizedSrc
      : attempt === 1
        ? appendRetryParam(optimizedSrc, 1)
        : appendRetryParam(rawSrc, 2);

  const unoptimized = shouldBypassNextImageOptimizer(activeSrc);

  // Reset state if source URL changes
  useEffect(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setAttempt(0);
    setFailed(false);
    setIsLoaded(instantReveal || !rawSrc);
  }, [rawSrc, instantReveal]);

  // Cleanup pending retry timers on unmount
  useEffect(() => {
    return () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, []);

  // Immediately reveal cached images whose load fired before React attached listeners
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setIsLoaded(true);
      setFailed(false);
      onLoadRef.current?.();
    }
  }, [activeSrc]);

  const handleLoad = () => {
    setIsLoaded(true);
    setFailed(false);
    onLoad?.();
  };

  const handleError = () => {
    if (!rawSrc || rawSrc.startsWith("blob:") || rawSrc.startsWith("data:")) {
      setIsLoaded(true);
      setFailed(true);
      onError?.();
      return;
    }
    if (attempt < 2) {
      const nextAttempt = attempt + 1;
      const delay = nextAttempt === 1 ? 400 : 1200;
      retryTimerRef.current = setTimeout(() => {
        setAttempt(nextAttempt);
      }, delay);
      return;
    }
    setIsLoaded(true);
    setFailed(true);
    onError?.();
  };

  if (!rawSrc || failed) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-300"
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-5 h-5" />
      </div>
    );
  }

  return (
    <>
      {showSkeleton && !isLoaded && (
        <div
          className={`absolute inset-0 pointer-events-none ${skeletonClassName}`}
          aria-hidden="true"
        />
      )}
      <Image
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        fill
        unoptimized={unoptimized}
        priority={priority}
        loading={priority ? "eager" : loading ?? "lazy"}
        decoding="async"
        fetchPriority={fetchPriority ?? (priority ? "high" : "auto")}
        sizes={sizes}
        onLoad={handleLoad}
        onError={handleError}
        className={`${className} transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}
