"use client";
import { useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
const navlinks = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];
const Navbar = () => {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notionReady, setNotionReady] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let mounted = true;
    async function loadUser() {
      try {
        const { data } = await supabase.auth.getUser();
        if (!mounted) return;
        setUser(data?.user ?? null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadUser();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  useEffect(() => {
    if (!user) {
      setNotionReady(null);
      return;
    }
    let mounted = true;
    async function checkNotion() {
      setNotionReady(null);
      try {
        const res = await fetch("/api/notion/database");
        if (!mounted) return;
        setNotionReady(res.ok);
      } catch {
        if (mounted) setNotionReady(false);
      }
    }
    checkNotion();
    return () => {
      mounted = false;
    };
  }, [user]);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    router.push("/");
  }

  const avatarUrl =
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    user?.user_metadata?.avatarUrl ||
    user?.user_metadata?.image ||
    null;

  const accountName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email ||
    "Account";

  const accountInitial = (accountName?.charAt(0) || "U").toUpperCase();
  const shouldHideNavbar = pathname?.startsWith("/w/");
  if (shouldHideNavbar) return null;

  return (
    <header>
      <nav className="container mx-auto p-3 flex items-center w-full">
        <div className=" w-full flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="text-3xl font-bold glow-text text-[#133d04] cursor-pointer flex gap-3 items-center px-5"
          >
            <FileSpreadsheet size={28} />{" "}
            <span className="hidden lg:block">WaitlistForm</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center">
            {navlinks.map((link, index) => (
              <Link
                href={link.href}
                key={index}
                className="text-gray-500 px-6 text-sm font-medium hover:text-gray-800 cursor-pointer"
              >
                {link.label}
              </Link>
            ))}
            {!loading && user && notionReady === true && (
              <Link
                href="/workspace"
                className="text-gray-500 px-6 hover:text-gray-800 font-medium"
              >
                Create form
              </Link>
            )}
            {!loading && user && notionReady === false && (
              <Link
                href="/workspace/connect"
                className="text-gray-500 px-6 hover:text-gray-800 font-medium"
              >
                Connect Notion
              </Link>
            )}
          </div>

          <div className="flex px-1 gap-3">
            {!loading && !user && (
              <>
                <Link href={"/login"}>
                  <button className="btn btn-ghost rounded-2xl">Log In</button>
                </Link>

                <Link href={"/signup"}>
                  <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white ">
                    Sign up
                  </button>
                </Link>
              </>
            )}

            {!loading && user && (
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold">
                    {accountInitial}
                  </div>
                )}
                <span className="text-sm font-medium text-gray-700 max-w-[140px] truncate">
                  {accountName}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-500 hover:text-gray-800 underline-offset-4 hover:underline"
                  type="button"
                >
                  Logout
                </button>
              </div>
            )}

            {/* Menu Icon */}
            <button
              className="md:hidden px-3 cursor-pointer"
              onClick={() => setIsNavOpen((prev) => !prev)}
            >
              {isNavOpen ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>
      </nav>
      {/* Mobile Nav */}
      {isNavOpen && (
        <div className="md:hidden animate-fade-in">
          <div className="container mx-auto px-6 py-6 flex flex-col gap-4 text-center">
            {navlinks.map((link, index) => (
              <Link
                href={link.href}
                key={index}
                onClick={() => setIsNavOpen(false)}
                className="text-gray-500 px-10 text-lg hover:text-gray-800 cursor-pointer"
              >
                {link.label}
              </Link>
            ))}
            {user && notionReady === true && (
              <Link
                href="/workspace"
                onClick={() => setIsNavOpen(false)}
                className="text-gray-500 px-10 text-lg hover:text-gray-800 font-medium"
              >
                Create form
              </Link>
            )}
            {user && notionReady === false && (
              <Link
                href="/workspace/connect"
                onClick={() => setIsNavOpen(false)}
                className="text-gray-500 px-10 text-lg hover:text-gray-800 font-medium"
              >
                Connect Notion
              </Link>
            )}
          </div>
        </div>
      )}

      <hr></hr>
    </header>
  );
};

export default Navbar;
