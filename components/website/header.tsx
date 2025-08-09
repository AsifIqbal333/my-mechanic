"use client";

import { Phone, Mail, Clock, Facebook, Twitter, Instagram } from "lucide-react";
import HeadingContentCard from "./head-contact-card";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Logo from "../logo";
import Navigation from "./navigation";
import AuthButton from "./auth-btn";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header>
      <div className="hidden md:block bg-theme-light-blue">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            {/* left contact infos */}
            <div className="flex items-center">
              {/* <HeadingContentCard>
                <Phone width={14} />
                <a href="tel:+1234567890">+1 234 567 890</a>
              </HeadingContentCard> */}
              {/* <HeadingContentCard className="border-l-0">
                <Mail width={14} />
                <span>carservice@mail.com</span>
              </HeadingContentCard> */}
              {/* <HeadingContentCard className="border-r border-r-gray-200">
                <Clock width={14} />
                <span>Mon - Fri: 7:30am - 6:30pm</span>
              </HeadingContentCard> */}
              <HeadingContentCard className="border-l-0">
                <Link href="/contact-us" className="flex items-center gap-2">
                  <Mail width={14} />
                  <span>Contact Us</span>
                </Link>
              </HeadingContentCard>
            </div>

            {/* right social links */}
            <div className="flex items-center">
              <HeadingContentCard>
                <Facebook width={14} />
              </HeadingContentCard>

              <HeadingContentCard>
                <Twitter width={14} />
              </HeadingContentCard>
              <HeadingContentCard className="border-r border-r-gray-200">
                <Instagram width={14} />
              </HeadingContentCard>
            </div>
          </div>
        </div>
      </div>

      {/* navbar */}
      <nav className="flex flex-wrap md:justify-start md:flex-nowrap z-50 w-full text-sm p-4 dark:bg-gray-800">
        <div className="max-w-7xl w-full mx-auto md:flex md:items-center md:justify-between">
          <div className="flex items-center justify-between">
            <Link className="flex-none" href="/">
              <Logo />
            </Link>
            <div className="flex items-center gap-2 md:hidden">
              {/* <Link href="/login">
                <Button variant="theme-blue" size="sm" className="px-8">
                  <span>Login</span>
                </Button>
              </Link> */}
              <AuthButton size="sm" />
              <button
                type="button"
                className="hs-collapse-toggle p-2 inline-flex justify-center items-center gap-x-2 rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none dark:bg-transparent dark:border-gray-700 dark:text-white dark:hover:bg-white/10 dark:focus:outline-none dark:focus:ring-1 dark:focus:ring-gray-600"
                onClick={() => setMobileMenuOpen((state) => !state)}
              >
                {!mobileMenuOpen ? (
                  <svg
                    className="hs-collapse-open:hidden flex-shrink-0 w-4 h-4"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="3" x2="21" y1="6" y2="6" />
                    <line x1="3" x2="21" y1="12" y2="12" />
                    <line x1="3" x2="21" y1="18" y2="18" />
                  </svg>
                ) : (
                  <svg
                    className="hs-collapse-open:block flex-shrink-0 w-4 h-4"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div
            className={cn(
              "hs-collapse hidden overflow-hidden transition-all duration-300 md:block",
              mobileMenuOpen ? "block" : "hidden"
            )}
          >
            <div className="flex flex-col gap-5 mt-5 md:flex-row md:items-center md:justify-end md:mt-0 md:ps-5">
              <Navigation />
              <div className="flex flex-col ml-3 md:hidden">
                {/* <Link href="/login">
                  <Button variant="theme-blue" className="px-8">
                    <span>Login</span>
                  </Button>
                </Link> */}
                <AuthButton />
              </div>
            </div>
          </div>

          {/* Auth button */}
          <div className="hidden md:block md:space-x-3">
            {/* <Link href="/login">
              <Button variant="theme-blue" className="px-8">
                <span>Login</span>
              </Button>
            </Link> */}
            <AuthButton />
          </div>
        </div>
      </nav>
    </header>
  );
}
