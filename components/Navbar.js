"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useScroll, motion } from "framer-motion";


export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();


  // Handle scroll detection
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Products", href: "/products" },
    { name: "Clients", href: "/clients" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
          scrolled
            ? "glass-nav py-2.5"
            : "bg-white/95 backdrop-blur-md border-b border-neutral-100 py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/brm-power-logo.jpg"
              alt="BRM Power — Quality Work | Reliable Service"
              className="h-11 sm:h-12 w-auto object-contain group-hover:scale-[1.02] transition-transform"
            />
            <div className="hidden sm:flex flex-col border-l border-neutral-200 pl-3">
              <span className="text-sm font-extrabold tracking-tight leading-none">
                <span className="text-brand-500">BR</span>
                <span className="text-leaf-500">M</span>{" "}
                <span className="text-neutral-800">POWER</span>
              </span>
              <span className="text-[10px] font-semibold text-neutral-500 tracking-wide mt-0.5">
                Quality Work | Reliable Service
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`relative text-sm font-semibold tracking-wide transition-colors py-1 ${
                      isActive
                        ? "text-brand-500"
                        : "text-neutral-700 hover:text-brand-500"
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-brand-500 to-leaf-500 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </div>

            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-full text-sm font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-sm shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Get Quote
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-neutral-600 hover:text-brand-500 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Scroll Progress Indicator */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-brand-500 via-brand-400 to-leaf-500 origin-left z-50"
          style={{ scaleX: scrollYProgress }}
        />
      </nav>

      {/* Overlay (outside nav so backdrop-filter does not trap fixed positioning) */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-full max-w-xs bg-white border-l border-neutral-200 z-50 p-8 shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="flex items-center gap-2.5" onClick={() => setIsOpen(false)}>
              <img
                src="/brm-power-logo.jpg"
                alt="BRM Power"
                className="h-10 w-auto object-contain"
              />
              <span className="text-base font-extrabold tracking-tight text-neutral-900">
                <span className="text-brand-500">BR</span>
                <span className="text-leaf-500">M</span> Power
              </span>
            </Link>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 text-neutral-600 hover:text-brand-500 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-col gap-5">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`text-base font-semibold transition-colors ${
                    isActive
                      ? "text-brand-500 pl-2 border-l-2 border-brand-500"
                      : "text-neutral-700 hover:text-brand-500"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4 mt-auto">
          <Link
            href="/contact"
            onClick={() => setIsOpen(false)}
            className="w-full text-center py-3 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-md transition-all"
          >
            Get Quote
          </Link>
          <div className="text-center text-xs text-neutral-500">
            &copy; {new Date().getFullYear()} BRM Power. All rights reserved.
          </div>
        </div>
      </div>
    </>
  );
}
