"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-4">
      <div className="card relative aspect-square overflow-hidden bg-gray-50">
        <Image src={images[active]} alt={title} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain p-6" />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-gray-50 transition ${
                i === active ? "border-green-600" : "border-transparent hover:border-gray-300"
              }`}
              aria-label={`Show image ${i + 1}`}
            >
              <Image src={img} alt="" fill sizes="10vw" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
