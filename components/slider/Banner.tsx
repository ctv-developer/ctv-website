"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  // {
  //   desktop: "/bannernew.png",      
  //   mobile: "/mobile.png",  
  // },
    {
    desktop: "/banner-aniversary.png",      
    mobile: "/banner-ani-mobile.png",  
  },
  // {
  //   desktop: "/ctv1.jpg",
  //   mobile: "/ctv1-mobile.jpg",
  // },
];

export default function Banner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative mt-[80px] h-[calc(100dvh-80px)] lg:mt-0 lg:h-screen w-full overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === current ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
         
          <div className="absolute inset-0 hidden landscape:block bg-gray-50">
            <Image
              src={slide.desktop}
              alt="CTV Banner Desktop"
              fill
              priority={index === 0}
              className="object-cover"
            />
          </div>

          <div className="absolute inset-0 block portrait:block landscape:hidden bg-gray-50">
            <Image
              src={slide.mobile}
              alt="CTV Banner Mobile"
              fill
              priority={index === 0}
              className="object-contain"
            />
          </div>
        </div>
      ))}

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4 z-20">
        {/* Nút bấm hoặc chữ nếu có */}
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-3 h-3 rounded-full transition ${
                i === current ? "bg-white" : "bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}