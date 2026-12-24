"use client";

import { useState, useEffect, useCallback } from "react";
import {
  OUR_WORK_VERTICALS,
  WorkVertical,
  DropdownItem,
  getCategorySlug,
} from "@/data/siteNavigation";

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  division: string;
  order?: number;
}

const DIVISION_TO_VERTICAL_ID: Record<string, string> = {
  "commercial-printing": "commercial-printing",
  "garments-accessories": "garments-accessories",
  "packaging-solutions": "packaging",
  packaging: "packaging",
  "promotional-products": "promotional-products",
};

const EMPTY_VERTICALS: WorkVertical[] = OUR_WORK_VERTICALS.map((v) => ({
  ...v,
  badge: "",
  items: [],
}));

export function useSyncedVerticals(): WorkVertical[] {
  const [verticals, setVerticals] = useState<WorkVertical[]>(EMPTY_VERTICALS);

  const syncCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.success || !Array.isArray(data.categories)) return;

      const grouped: Record<string, DropdownItem[]> = {};
      for (const cat of data.categories as ApiCategory[]) {
        const verticalId = DIVISION_TO_VERTICAL_ID[cat.division];
        if (!verticalId || !cat.name) continue;
        if (!grouped[verticalId]) grouped[verticalId] = [];
        grouped[verticalId].push({
          name: cat.name,
          slug: cat.slug || getCategorySlug(cat.name),
        });
      }

      setVerticals(
        OUR_WORK_VERTICALS.map((v) => {
          const syncedItems = grouped[v.id] || [];
          return {
            ...v,
            badge: syncedItems.length > 0 ? `${syncedItems.length} Categories` : "",
            items: syncedItems,
          };
        })
      );
    } catch {
      // Do not fall back to hardcoded subcategories
    }
  }, []);

  useEffect(() => {
    syncCategories();
    window.addEventListener("focus", syncCategories);
    return () => window.removeEventListener("focus", syncCategories);
  }, [syncCategories]);

  return verticals;
}
