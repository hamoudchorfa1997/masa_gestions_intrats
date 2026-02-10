import Image from "next/image";
import { useRouter } from "next/router";

export default function AppLoader() {
  const { locale } = useRouter();
  return (
    <div className="flex-col gap-6 w-full flex items-center justify-center min-h-screen animate-fade-in -translate-y-32">
      {/* Main loader container with slow spin */}
      <div className="relative">
        {/* Outer spinning ring with shadow */}
        <div className="w-56 h-56 border-8 border-primary/20 border-t-primary rounded-full animate-spin-slow shadow-2xl shadow-primary/20"></div>

        {/* Inner content with logo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* Pulsing background effect */}
            <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping-slow"></div>

            {/* Logo with pulse animation */}
            <Image
              src="/images/logo.png"
              alt="Loading"
              width={120}
              height={120}
              className="relative z-10 animate-pulse-slow drop-shadow-lg"
              priority
            />
          </div>
        </div>
      </div>

      {/* Loading text with pulse animation */}
      <div className="flex flex-col items-center gap-3">
        <p className="text-lg font-medium text-primary animate-pulse-slow">
          {locale == "ar"
            ? "جاري التحميل..."
            : locale == "fr"
            ? "Chargement en cours..."
            : "Loading..."}
        </p>

        {/* Animated dots */}
        <div className="flex gap-2">
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-2 h-2 bg-primary rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  );
}
