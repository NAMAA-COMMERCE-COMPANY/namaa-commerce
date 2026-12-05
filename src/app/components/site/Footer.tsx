import { siteConfig } from "@/lib/site-config";

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center text-sm">
        <p className="font-bold">{siteConfig.nameAr}</p>
        <p className="mt-1 text-mint">{siteConfig.slogan}</p>
        <p className="mt-4 text-white/60">
          © {new Date().getFullYear()} {siteConfig.nameEn}
        </p>
      </div>
    </footer>
  );
}
