import Link from "next/link";
import Logo from "../logo";
import Newsletter from "../forms/newsletter";
import { Facebook, Twitter, Instagram, Copyright } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-theme-black pt-10 pb-1 px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center">
          {/* left side logo */}
          <div className="w-full lg:w-[20%]">
            <Link className="flex justify-center sm:justify-start" href="/">
              <Logo />
            </Link>
          </div>
          <div className="w-full lg:w-[30%] mt-5 lg:mt-0">
            <div className="flex items-center">
              <div className="w-half">
                <div className="space-y-2">
                  {/* <h6 className="text-xs sm:text-sm font-medium text-white capitalize">
                Sitemap
              </h6> */}
                  <ul className="list-none list-inside space-y-2 mt-4">
                    <li>
                      <Link
                        href="/about-us"
                        className="text-xs text-theme-gray hover:text-theme-blue"
                      >
                        About Us
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/contact-us"
                        className="text-xs text-theme-gray hover:text-theme-blue"
                      >
                        Contact Us
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="w-half">
                <div className="space-y-2">
                  {/* <h6 className="text-xs sm:text-sm font-medium text-white capitalize">
                Sitemap
              </h6> */}
                  <ul className="list-none list-inside space-y-2 mt-4">
                    <li>
                      <Link
                        href="/privacy-policy"
                        className="text-xs text-theme-gray hover:text-theme-blue"
                      >
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/terms-conditions"
                        className="text-xs text-theme-gray hover:text-theme-blue"
                      >
                        Terms & Conditions
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* right site newsletter and menue links */}
          <div className="w-full lg:w-[50%] lg:pl-24 mt-5 lg:mt-0">
            {/* newsletter */}
            <div className="">
              <h6 className="text-base md:text-lg font-medium text-white capitalize mb-5">
                Get latest updates and offers
              </h6>
              <Newsletter />
            </div>
          </div>
        </div>
        <div className="mt-10 border-t-[3px] border-t-theme-blue"></div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-0 p-2 rounded mt-5">
          <p className="text-theme-gray flex items-center gap-2 text-xs sm:text-sm justify-center order-last sm:order-first">
            <Copyright width={18} />
            Copyright {currentYear}, All Rights Reserved.
          </p>
          <div className="flex items-center justify-center gap-5 order-first sm:order-last">
            <Link href="" className="text-xs text-theme-gray hover:text-white">
              <Facebook width={16} />
            </Link>
            <Link href="" className="text-xs text-theme-gray hover:text-white">
              <Twitter width={16} />
            </Link>
            <Link href="" className="text-xs text-theme-gray hover:text-white">
              <Instagram width={16} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
