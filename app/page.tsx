"use client";

import Link from "next/link";
import { ChevronRight, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="min-h-screen bg-white font-sans text-slate-900">
      {/* Navbar */}
      {/* Modern Navbar */}
      <header className="fixed top-0 inset-x-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <img src="/logo.jpeg" alt="Logo" className="w-7 h-7 sm:w-8 sm:h-8 rounded-md object-cover border border-slate-200" />
            <span className="font-[family-name:var(--font-varela-round)] font-bold text-lg sm:text-xl text-blue-900 tracking-tight truncate max-w-[120px] sm:max-w-none">
              Polling Station
            </span>
          </Link>
          {/* Desktop Links */}
          <div className="hidden sm:flex items-center gap-6 shrink-0">
            <Link href="/login" className="text-sm font-bold text-slate-600 hover:text-blue-900 transition-colors">
              Log in
            </Link>
            <Link href="/register" className="bg-blue-900 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg">
              Get Started
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="sm:hidden flex items-center">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-600 hover:text-blue-900 transition-colors p-2"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden absolute top-full left-0 w-full bg-white border-b border-slate-100 shadow-lg py-4 px-4 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-200">
            <Link 
              href="/login" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-bold text-slate-600 hover:text-blue-900 transition-colors block px-2 py-3 border-b border-slate-50"
            >
              Log in
            </Link>
            <Link 
              href="/register" 
              onClick={() => setMobileMenuOpen(false)}
              className="bg-blue-900 text-white px-6 py-3 rounded-xl font-bold text-base text-center hover:bg-opacity-90 transition-all shadow-md block mt-2"
            >
              Get Started
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative w-full bg-gradient-to-br from-blue-50 via-white to-slate-50 overflow-hidden pt-32 pb-12 lg:pt-40 lg:pb-24">
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-slate-500/5 rounded-full blur-[100px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            
            {/* Left Content */}
            <div className="lg:w-1/2 space-y-6 text-center lg:text-left">
              <h1 className="text-4xl lg:text-6xl font-[family-name:var(--font-varela-round)] font-bold leading-tight text-slate-900">
                We help you cover <br />
                <span className="text-blue-900">your elections with ease.</span>
              </h1>
              <p className="text-lg lg:text-xl text-slate-500 max-w-xl mx-auto lg:mx-0">
                Transform your organization's voting process. From setup to real-time results, we make every step effortless and secure.
              </p>
              
              <div className="flex justify-center lg:justify-start pt-4 w-full">
                <Link
                  href="/register"
                  className="w-full sm:w-auto justify-center bg-blue-900 text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-opacity-90 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 inline-flex items-center gap-2"
                >
                  Create Free Account
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Right Content - Image */}
            <div className="w-full lg:w-1/2 relative mt-12 lg:mt-0">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -z-10 hidden sm:block"></div>
              <img
                src="/landing_hero2.png"
                alt="Electoral Commissioner"
                className="rounded-2xl shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 border-4 border-white object-cover w-full max-h-[500px]"
              />
            </div>
            
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-white border-t border-slate-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-400">
          &copy; {new Date().getFullYear()} Polling Station. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
