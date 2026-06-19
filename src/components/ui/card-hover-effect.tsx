import { cn } from "../../lib/utils";
import { AnimatePresence, motion } from "motion/react";
import React, { useState } from "react";

export const HoverEffect = ({
  items,
  className,
}: {
  items: {
    title: string;
    description: React.ReactNode;
    icon?: React.ReactNode;
    link?: string;
  }[];
  className?: string;
}) => {
  let [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-10",
        className
      )}
    >
      {items.map((item, idx) => (
        <div
          key={item?.link || idx}
          className="relative group block p-2 h-full w-full"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-[#10b981]/20 block rounded-3xl"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 0.15 },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.15, delay: 0.2 },
                }}
              />
            )}
          </AnimatePresence>
          <div className="rounded-2xl h-full w-full p-4 overflow-hidden bg-black border border-slate-200 group-hover:border-slate-700 relative z-20">
            <div className="relative z-50">
              {item.icon && <div className="mb-4">{item.icon}</div>}
              <h4 className="text-slate-900 font-bold tracking-wide mt-4">
                {item.title}
              </h4>
              <div className="mt-4 text-zinc-400 tracking-wide leading-relaxed text-sm">
                {item.description}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
