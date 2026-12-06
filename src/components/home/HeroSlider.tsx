"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export interface HeroSlide {
  title: string;
  subtitle: string;
  image: string;
  href: string;
  cta: string;
  tone: string;
}

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  return (
    <Swiper
      modules={[Autoplay, Navigation, Pagination]}
      autoplay={{ delay: 5000, disableOnInteraction: false }}
      navigation
      pagination={{ clickable: true }}
      loop
      className="hero-swiper overflow-hidden rounded-2xl"
    >
      {slides.map((slide, i) => (
        <SwiperSlide key={slide.title}>
          <div className={`relative grid min-h-[340px] items-center gap-6 bg-gradient-to-r ${slide.tone} px-8 py-10 text-white md:grid-cols-2 md:px-16`}>
            <div className="relative z-10 max-w-lg space-y-4">
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">FreshCart deals</span>
              <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">{slide.title}</h2>
              <p className="text-white/90 md:text-lg">{slide.subtitle}</p>
              <Link href={slide.href} className="btn inline-flex bg-white text-green-700 hover:bg-green-50">
                {slide.cta}
              </Link>
            </div>
            <div className="relative hidden h-64 md:block">
              <Image src={slide.image} alt="" fill priority={i === 0} sizes="40vw" className="object-contain drop-shadow-2xl" />
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
