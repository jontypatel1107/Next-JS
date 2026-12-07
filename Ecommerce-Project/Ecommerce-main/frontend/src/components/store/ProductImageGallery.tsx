"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProductImageGallery({
  images,
  name,
  stock,
}: {
  images: string[];
  name: string;
  stock: number;
}) {
  const gallery = images.length > 0 ? images : ["/images/logo.svg"];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null);

  const safeIdx = activeIdx < gallery.length ? activeIdx : 0;

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  }

  return (
    <div className="space-y-3">
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => setZoomOrigin(null)}
        className="relative aspect-[3/4] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--secondary)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={gallery[safeIdx]}
          alt={name}
          style={
            zoomOrigin
              ? {
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: "scale(1.85)",
                }
              : undefined
          }
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />

        <span
          className={cn(
            "absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-semibold shadow-sm",
            stock > 0
              ? "bg-white/95 text-[var(--foreground)]"
              : "bg-[#fdeceb] text-[#690c12]"
          )}
        >
          {stock > 0 ? `${stock} Available` : "Out of Stock"}
        </span>

        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)] shadow-sm">
          <ZoomIn size={13} className="text-[var(--primary)]" /> Hover to zoom
        </span>
      </div>

      {gallery.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          {gallery.map((img, idx) => (
            <button
              key={img + idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                "aspect-[3/4] overflow-hidden rounded-md border bg-[var(--secondary)] transition-all",
                safeIdx === idx
                  ? "border-[var(--primary)] ring-1 ring-[var(--primary)]"
                  : "border-[var(--border)] opacity-75 hover:opacity-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`${name} view ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
