import { ArrowRight } from "lucide-react";
import Link from "next/link";
export default function Hero() {
    return (
      <div className="relative min-h-screen grid-background text-black flex flex-col items-center">
  
        {/* HERO */}
        <section className="max-w-3xl text-center mt-32 px-6">

            <div className="absolute hidden lg:block w-110 h-13 bg-[#a5fa87] blur-3xl top-14 left-2"></div>
            <div className="absolute hidden lg:block w-120 h-14 bg-[#a4ec8a] blur-3xl top-2 right-2"></div>
            <div className="absolute lg:hidden w-120 h-14 bg-[#a4ec8a] blur-3xl top-2 right-2"></div>
            <div className="absolute hidden lg:block w-40 h-45 bg-[#cefabe] blur-3xl bottom-120 right-9"></div>
            <div className="absolute w-40 h-45 bg-[#cefabe] blur-3xl bottom-150 left-9"></div>
            <div className="absolute lg:hidden w-50 h-27 bg-[#cefabe] blur-3xl bottom-220 left-3"></div>
            <div className="absolute hidden lg:block w-110 h-18 bg-[#cefabe] blur-3xl bottom-20 left-9"></div>
            <div className="absolute lg:hidden w-70 h-18 bg-[#cefabe] blur-3xl bottom-10 left-9"></div>
            <div className="absolute hidden lg:block w-110 h-18 bg-[#cefabe] blur-3xl bottom-20 right-9"></div>

          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            Turn your <span className="green-text-gradient">Notion Database</span> into a waitlist form
          </h1>
  
          <p className="mt-6 text-lg opacity-70">
          Generate a waitlist form easily from your Notion database and store every response automatically.
          </p>
  
          <div className="mt-8">
            <Link href={"/signup"}>
              <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white">
                Create your form <ArrowRight size={20}/>
              </button>
            </Link>
          </div>
  
          <p className="text-sm opacity-60 mt-3">
            It&apos;s completely free for now!
          </p>
        </section>
  
  
        {/* HOW IT WORKS */}
        <section className="mt-24 max-w-5xl w-full px-6">
          <h2 className="text-3xl font-semibold text-center">How it works</h2>
  
          <div className="grid md:grid-cols-2 gap-9 mt-10">
  
            <div className="card glass-emerald border shadow-md rounded-2xl">
              <div className="card-body">
                <h3 className="font-semibold text-lg">1. Connect Notion</h3>
                <p className="opacity-70 mt-2">
                  Authorize access to your Notion workspace in one click.
                </p>
              </div>
            </div>
  
            <div className="card glass-emerald shadow-sm rounded-2xl">
              <div className="card-body">
                <h3 className="font-semibold text-lg">2. Select Database</h3>
                <p className="opacity-70 mt-2">
                  Choose the database where your waitlist entries will be stored.
                </p>
              </div>
            </div>

            <div className="card glass-emerald shadow-sm rounded-2xl">
              <div className="card-body">
                <h3 className="font-semibold text-lg">3. Customize Your Form</h3>
                <p className="opacity-70 mt-2">
                    Input your logo, headline and CTA (Call To Action).
                </p>
              </div>
            </div>

            <div className="card glass-emerald shadow-sm rounded-2xl">
              <div className="card-body">
                <h3 className="font-semibold text-lg">4. Share Your Form</h3>
                <p className="opacity-70 mt-2">
                  Your form is generated instantly and ready to collect emails.
                </p>
              </div>
            </div>
  
          </div>
        </section>
  
  
        {/* CTA */}
        <section className="mt-24 mb-24 text-center px-6">
          <h2 className="text-3xl font-semibold">
            Start creating your waitlist form in seconds
          </h2>
  
          <div className="mt-6">
            
            <Link href={"/signup"}>
              <button className="btn hover:bg-primary bg-primary border-none rounded-2xl text-white w-50">
                Get Started
              </button>
            </Link>
          </div>
        </section>
  
      </div>
    );
  }