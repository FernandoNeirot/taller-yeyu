import Link from "next/link";
import { categoryPageHref } from "@/features/products/lib/category-pages";
import {
  buildWhatsAppLink,
  getWhatsAppPhoneNumber,
} from "@/lib/whatsapp";
import { catalogCategories } from "@/types/product";
import { Logo } from "./logo";

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/taller.yeyu/",
  },
  {
    label: "WhatsApp +54 11 3900 9696",
    href: buildWhatsAppLink({ phoneNumber: getWhatsAppPhoneNumber() }),
  },
];

export function Footer() {
  return (
    <footer className="w-full py-xl px-container-margin bg-surface-container-lowest dark:bg-surface-container-lowest border-t border-outline-variant pb-32 md:pb-xl">
      <div className="flex flex-col md:flex-row justify-between items-center gap-md max-w-7xl mx-auto">
        <div className="h-14">
          <Logo alt="" loading="lazy" className="h-full w-auto object-contain" />
        </div>
        <nav aria-label="Redes sociales" className="flex gap-lg">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors hover:opacity-80"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="font-body-md text-body-md text-on-surface-variant text-sm text-center md:text-right">
          © 2026 Taller Yeyu. Carpintería de Corazón.
        </div>
      </div>
      <nav
        aria-label="Categorías"
        className="max-w-7xl mx-auto mt-lg flex flex-wrap justify-center gap-x-lg gap-y-2 border-t border-outline-variant pt-md"
      >
        {catalogCategories.map((category) => (
          <Link
            key={category.id}
            href={categoryPageHref(category.id)}
            className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors"
          >
            {category.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
