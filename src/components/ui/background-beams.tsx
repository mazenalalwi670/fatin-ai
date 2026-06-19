import { cn } from "../../lib/utils";

export const BackgroundBeams = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        "absolute inset-0 z-0 flex items-center justify-center overflow-hidden [mask-image:radial-gradient(100%_50%_at_50%_0%,black_0%,transparent_100%)]",
        className
      )}
    >
      <div className="absolute inset-0 h-full w-full opacity-30 [background-image:repeating-linear-gradient(100deg,transparent_0%,transparent_7%,rgba(99,102,241,0.1)_7%,rgba(99,102,241,0.1)_7.5%,transparent_7.5%,transparent_14%,rgba(99,102,241,0.05)_14%,rgba(99,102,241,0.05)_14.5%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(255,255,255,0.8)_100%)]"></div>
    </div>
  );
};
