"use client";

import { useState } from "react";
import { Sparkles, ImageOff } from "lucide-react";

interface PoseVisualProps {
  imageUrl?: string | null;
  svgSketch?: string | null;
  title: string;
  className?: string;
  aspectClass?: string;
  onClick?: () => void;
}

export function PoseVisual({
  imageUrl,
  svgSketch,
  title,
  className = "",
  aspectClass = "aspect-[4/5]",
  onClick,
}: PoseVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const showImage = Boolean(imageUrl && !imgFailed);

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden select-none ${
        showImage ? "bg-white" : "bg-[#F5F0E8]"
      } ${aspectClass} ${onClick ? "cursor-zoom-in" : ""} ${className}`}
    >
      {showImage ? (
        <>
          {/* Underlying sketch shown while remote free AI photo streams in */}
          {!imgLoaded && svgSketch && (
            <div
              className="absolute inset-0 w-full h-full [&>svg]:w-full [&>svg]:h-full [&>svg]:object-cover opacity-85"
              dangerouslySetInnerHTML={{ __html: svgSketch }}
            />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl!}
            alt={title}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
          {!imgLoaded && (
            <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/85 backdrop-blur px-2.5 py-1 text-[10px] font-medium text-[#6E655E] border border-[#E6DFD6]">
              <Sparkles className="w-3 h-3 animate-pulse text-[#B65F43]" />
              Rendering...
            </div>
          )}
        </>
      ) : svgSketch ? (
        <div
          className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
          dangerouslySetInnerHTML={{ __html: svgSketch }}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-[#9E948B] gap-2 p-4">
          <ImageOff className="w-6 h-6 stroke-[1.5]" />
          <span className="text-xs tracking-wide uppercase">No preview</span>
        </div>
      )}
    </div>
  );
}
