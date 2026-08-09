"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileSpreadsheet } from "lucide-react";

const footerLinks = [
  {
    heading: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    heading: "Get started",
    links: [
      { label: "Create an account", href: "/signup" },
      { label: "Log in", href: "/login" },
      { label: "Connect Notion", href: "/workspace/connect" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  const hideFooter =
    pathname?.startsWith("/w/") ||
    pathname?.startsWith("/workspace") ||
    pathname === "/login" ||
    pathname === "/signup";
  if (hideFooter) return null;

  return (
    <footer className="border-t bg-white">
      <div className="container mx-auto px-6 py-14">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-xs space-y-3">
            <Link
              href="/"
              className="text-xl font-bold text-[#133d04] flex items-center gap-2"
            >
              <FileSpreadsheet size={22} />
              WaitlistForm
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              Turn any Notion database into a shareable waitlist form.
              Submissions land straight in your workspace, so there&apos;s
              nothing to export and nothing to build.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            {footerLinks.map((col) => (
              <div key={col.heading} className="space-y-3">
                <div className="text-sm font-semibold text-gray-900">
                  {col.heading}
                </div>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-gray-500 hover:text-gray-900"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse items-center gap-3 border-t pt-6 text-xs text-gray-400 sm:flex-row sm:justify-between">
          <span>&copy; {new Date().getFullYear()} WaitlistForm. Built on the Notion API.</span>
          <span>Free while in beta.</span>
        </div>
      </div>
    </footer>
  );
}
