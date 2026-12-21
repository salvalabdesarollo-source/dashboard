"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

const cache = new Map<string, object>();

export type DentalLottieName =
  | "happy"
  | "clean"
  | "brush"
  | "shine"
  | "teeth"
  | "dental-clean"
  | "line"
  | "tooth"
  | "fairy"
  | "mirror"
  | "chair"
  | "dentist"
  | "germs"
  | "crown";

type LottieLayer = {
  ty?: number;
  nm?: string;
  layers?: LottieLayer[];
};

type LottieAsset = {
  layers?: LottieLayer[];
};

type LottieFile = {
  layers?: LottieLayer[];
  assets?: LottieAsset[];
};

const BACKGROUND_LAYER =
  /fondo|background|\bbg\b|shape layer 20|^ellipse 1$/i;

function isBackgroundLayer(layer: LottieLayer) {
  if (layer.ty === 1 || layer.ty === 5) return true;
  return BACKGROUND_LAYER.test(String(layer.nm ?? ""));
}

function stripBackgroundLayers(layers: LottieLayer[] | undefined) {
  return (layers ?? []).filter((layer) => !isBackgroundLayer(layer));
}

function withoutBackground(payload: object): object {
  const data = payload as LottieFile;
  return {
    ...data,
    layers: stripBackgroundLayers(data.layers),
    assets: (data.assets ?? []).map((asset) => ({
      ...asset,
      layers: asset.layers ? stripBackgroundLayers(asset.layers) : asset.layers,
    })),
  };
}

export function DentalLottie({
  name,
  className = "",
}: {
  name: DentalLottieName;
  className?: string;
}) {
  const [animationData, setAnimationData] = useState<object | null>(
    cache.get(name) ?? null,
  );

  useEffect(() => {
    const cached = cache.get(name);
    if (cached) {
      setAnimationData(cached);
      return;
    }

    let cancelled = false;
    void fetch(`/wrapped/${name}.json`)
      .then((response) => response.json())
      .then((payload: object) => {
        const cleaned = withoutBackground(payload);
        cache.set(name, cleaned);
        if (!cancelled) setAnimationData(cleaned);
      })
      .catch(() => {
        if (!cancelled) setAnimationData(null);
      });

    return () => {
      cancelled = true;
    };
  }, [name]);

  return (
    <div
      aria-hidden
      className={`wrapped-lottie pointer-events-none overflow-visible bg-transparent ${className}`}
    >
      {animationData ? (
        <Lottie
          animationData={animationData}
          loop
          autoplay
          className="h-full w-full bg-transparent"
          rendererSettings={{
            preserveAspectRatio: "xMidYMid meet",
            progressiveLoad: false,
          }}
        />
      ) : null}
    </div>
  );
}
