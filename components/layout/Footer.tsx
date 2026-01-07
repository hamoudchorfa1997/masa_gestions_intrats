import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

export default function Footer({
  isDashboardPage,
}: {
  isDashboardPage?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <footer className=" relative">
      {!isDashboardPage && (
        <>
          <div className="bg-white py-4 flex flex-col items-center">
            {/* Social Icons - Circular dark backgrounds */}
            <div className="flex gap-4 mb-10">
              {[Facebook, Instagram, Twitter, Linkedin].map((Icon, idx) => (
                <a
                  key={idx}
                  href="#"
                  className="w-10 h-10 rounded-full bg-[#1a2342] text-white flex items-center justify-center hover:bg-[#4fd1c5] transition-all transform hover:-translate-y-1">
                  <Icon size={18} />
                </a>
              ))}
            </div>

            {/* Partners Logos - MERIT and GIZ */}
            <div className="flex flex-wrap justify-center items-center gap-12 mb-12">
              <Image
                src="/images/logo-merit.png"
                alt="MREITI"
                width={140}
                height={60}
                className="object-contain"
              />
              <Image
                src="/images/giz.png"
                alt="GIZ"
                width={180}
                height={60}
                className="object-contain"
              />
            </div>
          </div>
        </>
      )}

      <p className="bg-white text-center p-6 border-t border-gray-200">
        {t("copyright")} &copy; {new Date().getFullYear()} {t("mrieti")}.
      </p>
    </footer>
  );
}
