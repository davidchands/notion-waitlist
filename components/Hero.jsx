"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Link2,
  Database,
  Palette,
  Share2,
  ShieldCheck,
  Sparkles,
  Zap,
  RefreshCcw,
  ChevronDown,
  Rocket,
  Users,
  Mail,
} from "lucide-react";

const steps = [
  {
    icon: Link2,
    title: "Connect Notion",
    description:
      "Sign in with your Notion account and authorize access in one click. Nothing to install.",
  },
  {
    icon: Database,
    title: "Pick a database",
    description:
      "Choose which database should receive submissions. We read its columns automatically.",
  },
  {
    icon: Palette,
    title: "Customize your form",
    description:
      "Add your logo, product name and headline. Fields match your database schema by default.",
  },
  {
    icon: Share2,
    title: "Share the link",
    description:
      "Publish and get a public URL instantly. Every submission appears as a new row in Notion.",
  },
];

const features = [
  {
    icon: RefreshCcw,
    title: "Live schema sync",
    description:
      "Add or rename a property in Notion and your public form updates automatically. You never have to republish it.",
  },
  {
    icon: ShieldCheck,
    title: "Secure, official OAuth",
    description:
      "We connect through Notion's own OAuth flow. Your access token is encrypted and never shown to visitors.",
  },
  {
    icon: Palette,
    title: "Forms that match your brand",
    description:
      "Drop in your logo, headline and call to action so the form feels like part of your product, not a generic tool.",
  },
  {
    icon: Zap,
    title: "No code, no exports",
    description:
      "No CSVs, no Zapier steps, no custom backend. Submissions write directly into your database as pages.",
  },
  {
    icon: Sparkles,
    title: "Field types that just work",
    description:
      "Title, email, phone, number, URL and rich text properties are detected and rendered as the right input.",
  },
  {
    icon: Share2,
    title: "One shareable link",
    description:
      "Every publish generates a clean, unique URL you can drop in a bio, launch post or landing page.",
  },
];

const audiences = [
  {
    icon: Rocket,
    title: "Indie hackers",
    description:
      "Validate an idea and start collecting signups before you've written a line of backend code.",
  },
  {
    icon: Users,
    title: "Early access teams",
    description:
      "Run a private beta and manage invites, notes and status all inside the Notion workspace you already use.",
  },
  {
    icon: Mail,
    title: "Creators & newsletters",
    description:
      "Capture new subscribers from a link in your bio and keep the list exactly where you already work.",
  },
];

const faqs = [
  {
    q: "Do I need to know how to code?",
    a: "No. Connect your Notion account, pick a database, customize the copy and logo, then publish. You just click through the steps.",
  },
  {
    q: "Is my Notion data safe?",
    a: "We authenticate through Notion's official OAuth flow. Your access token is stored securely on our server and is only ever used to read your database schema and create new rows. Visitors to your public form never see it.",
  },
  {
    q: "What Notion field types are supported?",
    a: "Title, Email, Phone number, Number, URL and Rich text properties are automatically detected and rendered as matching form fields. Support for more property types is on the way.",
  },
  {
    q: "What happens when someone submits the form?",
    a: "A new page is created in your connected Notion database right away, with each form field mapped to the matching property. It's the same as adding a row by hand.",
  },
  {
    q: "Can I change my database or reconnect later?",
    a: "Yes. You can reconnect Notion or pick a different database from your workspace at any time, and your form's public link stays the same.",
  },
  {
    q: "What does it cost?",
    a: "WaitlistForm is completely free while it's in beta. There's no credit card required to get started.",
  },
];

function FaqItem({ q, a, open, onToggle }) {
  return (
    <div className="border-b last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
      >
        <span className="font-medium text-gray-900">{q}</span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-gray-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden text-sm leading-relaxed text-gray-500">
          {a}
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="relative w-full text-black flex flex-col items-center overflow-x-hidden">
      {/* HERO */}
      <section className="relative w-full grid-background flex flex-col items-center">
        <div className="absolute hidden lg:block w-110 h-13 bg-[#a5fa87] blur-3xl top-14 left-2"></div>
        <div className="absolute hidden lg:block w-120 h-14 bg-[#a4ec8a] blur-3xl top-2 right-2"></div>
        <div className="absolute lg:hidden w-120 h-14 bg-[#a4ec8a] blur-3xl top-2 right-2"></div>
        <div className="absolute hidden lg:block w-40 h-45 bg-[#cefabe] blur-3xl bottom-120 right-9"></div>
        <div className="absolute w-40 h-45 bg-[#cefabe] blur-3xl bottom-150 left-9"></div>
        <div className="absolute lg:hidden w-50 h-27 bg-[#cefabe] blur-3xl bottom-220 left-3"></div>

        <div className="relative max-w-3xl text-center mt-24 md:mt-32 px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-medium text-[#205e17]">
            <Sparkles size={14} /> Free while in beta, no credit card needed
          </span>

          <h1 className="mt-6 text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
            Turn any <span className="green-text-gradient">Notion database</span>{" "}
            into a live waitlist form
          </h1>

          <p className="mt-6 text-lg text-gray-600 max-w-xl mx-auto">
            Connect your Notion workspace, pick a database, and get a
            shareable form in minutes. Every submission lands as a new row,
            so you never touch a spreadsheet, an export or a line of code.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href={"/signup"}>
              <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white px-6">
                Create your form <ArrowRight size={20} />
              </button>
            </Link>
            <Link href={"#how-it-works"}>
              <button className="btn btn-ghost border border-gray-200 rounded-2xl px-6">
                See how it works
              </button>
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-gray-500">
            <span>✓ Set up in under 2 minutes</span>
            <span>✓ Data stays in your Notion</span>
            <span>✓ No developer needed</span>
          </div>
        </div>

        {/* Product mockup */}
        <div className="relative w-full max-w-5xl px-4 md:px-6 mt-16 mb-8">
          <div className="rounded-2xl border bg-white shadow-2xl shadow-black/5 overflow-hidden">
            <div className="flex items-center gap-1.5 border-b bg-gray-50 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
              <span className="ml-3 text-xs text-gray-400">
                waitlistform.app/w/your-product
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-0">
              {/* Notion database mock */}
              <div className="p-5 border-b md:border-b-0 md:border-r">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  <Database size={14} /> Your Notion database
                </div>
                <div className="rounded-lg border overflow-hidden text-xs">
                  <div className="grid grid-cols-3 bg-gray-50 font-medium text-gray-500 px-3 py-2">
                    <span>Name</span>
                    <span>Email</span>
                    <span>Company</span>
                  </div>
                  {[
                    ["Alex Rivera", "alex@usewave.io", "Wave"],
                    ["Priya Nair", "priya@hexa.dev", "Hexa"],
                    ["Sam Osei", "sam@loopy.co", "Loopy"],
                  ].map((row) => (
                    <div
                      key={row[1]}
                      className="grid grid-cols-3 border-t px-3 py-2 text-gray-600"
                    >
                      {row.map((cell) => (
                        <span key={cell} className="truncate">
                          {cell}
                        </span>
                      ))}
                    </div>
                  ))}
                  <div className="grid grid-cols-3 border-t px-3 py-2 text-primary font-medium">
                    <span>+ New row</span>
                    <span />
                    <span />
                  </div>
                </div>
              </div>

              {/* Generated form mock */}
              <div className="p-5 bg-gray-50/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  <Share2 size={14} /> Your public waitlist form
                </div>
                <div className="rounded-lg border bg-white p-4 space-y-3">
                  <div className="text-center text-sm font-semibold text-gray-800">
                    Join the Wave waitlist
                  </div>
                  <div className="h-8 rounded-md bg-gray-100 border" />
                  <div className="h-8 rounded-md bg-gray-100 border" />
                  <div className="h-9 rounded-md bg-primary/90 flex items-center justify-center text-white text-xs font-semibold">
                    Join the waitlist
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -top-4 right-6 md:right-10 hidden sm:flex items-center gap-1.5 rounded-full bg-white border shadow-md px-3 py-1.5 text-xs font-medium text-gray-600">
            <RefreshCcw size={12} className="text-primary" /> Synced live
          </div>
          <div className="absolute -bottom-4 left-6 md:left-10 hidden sm:flex items-center gap-1.5 rounded-full bg-white border shadow-md px-3 py-1.5 text-xs font-medium text-gray-600">
            <ShieldCheck size={12} className="text-primary" /> Secured with OAuth
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="mt-28 max-w-5xl w-full px-6 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            How it works
          </span>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold">
            From Notion database to live form in 4 steps
          </h2>
          <p className="mt-3 text-gray-600">
            There&apos;s nothing to configure or maintain. Everything runs
            through the Notion workspace you already have.
          </p>
        </div>

        <div className="relative grid md:grid-cols-4 gap-8 mt-14">
          <div className="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          {steps.map((step, index) => (
            <div key={step.title} className="relative flex flex-col items-center text-center">
              <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white font-semibold shadow-md">
                {index + 1}
              </div>
              <step.icon className="mt-4 text-primary" size={22} />
              <h3 className="font-semibold text-lg mt-2">{step.title}</h3>
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mt-28 max-w-6xl w-full px-6 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            Features
          </span>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold">
            Everything you need, nothing you don&apos;t
          </h2>
          <p className="mt-3 text-gray-600">
            Built specifically around Notion, so your form always reflects
            what&apos;s actually in your workspace.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-14">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border bg-white p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <feature.icon size={20} />
              </div>
              <h3 className="font-semibold text-lg mt-4">{feature.title}</h3>
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="mt-28 max-w-5xl w-full px-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            Who it&apos;s for
          </span>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold">
            Built for anyone collecting signups
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-14">
          {audiences.map((item) => (
            <div key={item.title} className="card glass-emerald rounded-2xl">
              <div className="card-body">
                <item.icon className="text-[#133d04]" size={24} />
                <h3 className="font-semibold text-lg mt-2">{item.title}</h3>
                <p className="opacity-80 mt-2 text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mt-28 max-w-3xl w-full px-6 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            Pricing
          </span>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold">
            Simple pricing, free for now
          </h2>
          <p className="mt-3 text-gray-600">
            WaitlistForm is in early beta. Every feature is free while we
            build out the product with real users.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border-2 border-primary/20 bg-white p-8 text-center shadow-lg shadow-primary/5">
          <div className="text-sm font-semibold text-primary uppercase tracking-wide">
            Beta
          </div>
          <div className="mt-2 text-5xl font-extrabold">
            $0<span className="text-lg font-medium text-gray-400">/mo</span>
          </div>
          <ul className="mt-6 space-y-3 text-sm text-gray-600 text-left max-w-xs mx-auto">
            {[
              "Unlimited published forms",
              "Unlimited submissions",
              "Live Notion schema sync",
              "Custom logo, name & headline",
              "Secure Notion OAuth connection",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <Link href={"/signup"}>
            <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white w-full mt-8">
              Get started free
            </button>
          </Link>
          <p className="text-xs text-gray-400 mt-3">
            We&apos;ll add more plans as we grow, but early users keep this
            pricing for good.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mt-28 max-w-3xl w-full px-6 scroll-mt-24">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            FAQ
          </span>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-10 rounded-2xl border bg-white px-6">
          {faqs.map((item, index) => (
            <FaqItem
              key={item.q}
              q={item.q}
              a={item.a}
              open={openFaq === index}
              onToggle={() => setOpenFaq(openFaq === index ? -1 : index)}
            />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-28 mb-24 text-center px-6 max-w-2xl">
        <h2 className="text-3xl md:text-4xl font-bold">
          Start collecting signups in your Notion workspace today
        </h2>
        <p className="mt-4 text-gray-600">
          Connect Notion, publish a form, and share the link. It really is
          that simple.
        </p>

        <div className="mt-8">
          <Link href={"/signup"}>
            <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white px-8">
              Create your form <ArrowRight size={20} />
            </button>
          </Link>
        </div>
        <p className="text-sm opacity-60 mt-3">
          Free while in beta. No credit card required.
        </p>
      </section>
    </div>
  );
}
