import React, { useRef, useEffect } from "react";
import Lottie, { LottieRefCurrentProps } from "lottie-react";
import { useInView } from "react-intersection-observer";

interface AnimatedLottieProps {
  animationData: unknown; // ملف الـ JSON الذي ستقوم باستيراده
  trigger?: "autoplay" | "hover" | "scroll"; // نوع تفعيل الحركة
  loop?: boolean; // تكرار الحركة
  className?: string; // كلاسات إضافية للتنسيق
  width?: string | number;
  height?: string | number;
}

export function AnimatedLottie({
  animationData,
  trigger = "autoplay",
  loop = true,
  className = "",
  width,
  height
}: AnimatedLottieProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  
  // تجهيز مستشعر التمرير (Scroll Observer) باستخدام react-intersection-observer
  const { ref: inViewRef, inView } = useInView({
    threshold: 0.2, // يتم التفعيل عندما يظهر 20% من العنصر في الشاشة
    triggerOnce: false // false يعني أن الحركة تتكرر كلما ظهر في الشاشة. اجعلها true لتلعب مرة واحدة فقط.
  });

  // التحكم بالحركة عند التمرير (Scroll)
  useEffect(() => {
    if (trigger === "scroll" && lottieRef.current) {
      if (inView) {
        lottieRef.current.play();
      } else {
        lottieRef.current.pause(); // يمكنك تغييرها إلى stop() إذا أردت أن تبدأ من البداية
      }
    }
  }, [inView, trigger]);

  // إيقاف الحركة التلقائية إذا كان النوع هو hover أو scroll حتى يتفعل بواسطة المستخدم
  useEffect(() => {
    if ((trigger === "hover" || trigger === "scroll") && lottieRef.current) {
      lottieRef.current.pause();
    }
  }, [trigger]);

  // التحكم بالحركة عند مرور الفأرة (Hover)
  const handleMouseEnter = () => {
    if (trigger === "hover" && lottieRef.current) {
      lottieRef.current.play();
    }
  };

  const handleMouseLeave = () => {
    if (trigger === "hover" && lottieRef.current) {
      lottieRef.current.stop(); // يعيد الحركة للبداية عند خروج الفأرة
    }
  };

  return (
    <div 
      ref={trigger === "scroll" ? inViewRef : null}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ width, height, display: "inline-block" }}
    >
      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        loop={loop}
        autoplay={trigger === "autoplay"}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
