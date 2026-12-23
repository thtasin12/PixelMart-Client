import Link from "next/link";
import { Command, Mail } from "lucide-react";
import { FaGithub, FaInstagram, FaXTwitter } from "react-icons/fa6";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e4e9e1] bg-[#f1f4ee]">
      <div className="pm-shell grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#171a19] text-[#c7f36b]">
              <Command className="h-4 w-4" />
            </span>

            <span className="text-lg font-bold tracking-[-.06em]">
              pixelmart.
            </span>
          </Link>

          <p className="mt-4 text-sm leading-7 text-[#7c877d]">
            A considered marketplace for digital products made by independent
            creators.
          </p>

          <div className="mt-5 flex gap-2">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#dfe5dc] bg-white text-[#657067]"
            >
              <FaGithub />
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#dfe5dc] bg-white text-[#657067]"
            >
              <FaInstagram />
            </a>

            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#dfe5dc] bg-white text-[#657067]"
            >
              <FaXTwitter />
            </a>

            <Link
              href="/contact"
              aria-label="Contact PixelMart"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#dfe5dc] bg-white text-[#657067]"
            >
              <Mail className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[.16em]">
            Marketplace
          </h2>

          <div className="mt-4 grid gap-3 text-sm text-[#788278]">
            <Link href="/explore">Explore products</Link>
            <Link href="/become-a-seller">Become a seller</Link>
            <Link href="/about">About PixelMart</Link>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[.16em]">
            Support
          </h2>

          <div className="mt-4 grid gap-3 text-sm text-[#788278]">
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms & conditions</Link>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[.16em]">
            For creators
          </h2>

          <p className="mt-4 text-sm leading-6 text-[#788278]">
            Have something useful to share? Bring your work to PixelMart.
          </p>

          <Link
            href="/become-a-seller"
            className="mt-3 inline-flex text-sm font-semibold text-[#52684a]"
          >
            Start selling ↗
          </Link>
        </div>
      </div>

      <div className="border-t border-[#e0e6dc]">
        <div className="pm-shell flex flex-col justify-between gap-2 py-5 text-xs text-[#8a948b] sm:flex-row">
          <span>
            © {new Date().getFullYear()} PixelMart. All rights reserved.
          </span>

          <span>Made for people who make things.</span>
        </div>
      </div>
    </footer>
  );
}