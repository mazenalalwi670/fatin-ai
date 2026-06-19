import { cn } from "../../lib/utils";
import React from "react";
import { motion } from "motion/react";
import { SpotlightCard } from "./spotlight-card";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.15,
          },
        },
      }}
      className={cn(
        "grid md:auto-rows-[20rem] grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto",
        className
      )}
    >
      {children}
    </motion.div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] } },
      }}
      className={cn("row-span-1 h-full", className)}
    >
      <SpotlightCard
        spotlightColor="rgba(99,102,241,0.09)"
        className="h-full rounded-3xl group/bento transition-all duration-500 p-6 sm:p-8 bg-white border border-slate-200/90 hover:border-slate-300 justify-between flex flex-col space-y-4 hover:shadow-lg hover:shadow-indigo-500/[0.04] hover:-translate-y-1"
      >
        <div className="flex-1 w-full relative z-10 flex overflow-hidden rounded-xl">
          {header}
        </div>
        
        <div className="group-hover/bento:translate-x-1 sm:group-hover/bento:translate-x-2 transition-transform duration-500 flex flex-col justify-end mt-auto z-10 relative">
          <div className="mb-3 transform group-hover/bento:scale-110 group-hover/bento:-rotate-3 transition-transform duration-500 origin-left">
            {icon}
          </div>
          <div className="font-sans font-black text-slate-900 mb-2 text-lg md:text-xl tracking-tight">
            {title}
          </div>
          <div className="font-sans font-medium text-neutral-400 text-sm leading-relaxed max-w-sm">
            {description}
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  );
};

