"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import type { Category } from "@/types";

export default function CategorySlider({ categories, basePath = "/categories" }: { categories: Category[]; basePath?: string }) {
  return (
    <Swiper
      modules={[Autoplay, Navigation]}
      autoplay={{ delay: 3000, disableOnInteraction: false }}
      navigation
      spaceBetween={16}
      slidesPerView={2}
      breakpoints={{ 640: { slidesPerView: 3 }, 768: { slidesPerView: 4 }, 1024: { slidesPerView: 6 } }}
    >
      {categories.map((c) => (
        <SwiperSlide key={c._id}>
          <Link href={`${basePath}/${c._id}`} className="group block text-center">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-50">
              <Image src={c.image} alt={c.name} fill sizes="(max-width: 768px) 50vw, 16vw" className="object-cover transition duration-300 group-hover:scale-105" />
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-800 group-hover:text-green-700">{c.name}</p>
          </Link>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
