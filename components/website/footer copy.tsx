import Link from "next/link";
import Logo from "../logo";
import Newsletter from "../forms/newsletter";
import {
  MapPin,
  Mail,
  PhoneCall,
  Globe,
  Facebook,
  Twitter,
  Instagram,
} from "lucide-react";

export default function Footer() {
  const menus = [
    {
      title: "Our Services",
      links: [
        {
          title: "Repair",
          href: "/",
        },
        {
          title: "Maintenance",
          href: "/",
        },
        {
          title: "Dignostics",
          href: "/",
        },
        {
          title: "Oil Change",
          href: "/",
        },
        {
          title: "Brake Repair ",
          href: "/",
        },
      ],
    },
    {
      title: "About Us",
      links: [
        {
          title: "About Company",
          href: "/",
        },
        {
          title: "Our Gallery",
          href: "/",
        },
        {
          title: "From Blog",
          href: "/",
        },
        {
          title: "FAQs",
          href: "/",
        },
        {
          title: "Contact",
          href: "/",
        },
      ],
    },
    {
      title: "Quick Links",
      links: [
        {
          title: "Partners",
          href: "/",
        },
        {
          title: "Careers",
          href: "/",
        },
        {
          title: "Customer Feedback",
          href: "/",
        },
        {
          title: "Privacy Policy",
          href: "/",
        },
      ],
    },
  ];
  return (
    <footer className="bg-theme-black pt-12 pb-5 px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row">
          {/* left side logo */}
          <div className="w-full lg:w-[30%]">
            <Link className="flex-none" href="/">
              <Logo />
            </Link>
            <p className="text-theme-gray text-sm mt-3">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sapiente
              perspiciatis quod inventore, velit natus nobis explicabo debitis
              tempore.
            </p>

            <div className="mt-8 space-y-2">
              <Schedule day="Monday" timing="08:00 AM – 7:00 PM" />
              <Schedule day="Tuesday" timing="08:00 AM – 7:00 PM" />
              <Schedule day="Wednesday" timing="08:00 AM – 7:00 PM" />
              <Schedule day="Thursday" timing="08:00 AM – 7:00 PM" />
              <Schedule day="Friday" timing="08:00 AM – 7:00 PM" />
              <Schedule day="Sunday" timing="We are close" isHoliday={true} />
            </div>
          </div>
          {/* right site newsletter and menue links */}
          <div className="w-full lg:w-[70%] lg:pl-24 mt-5 lg:mt-0">
            {/* newsletter */}
            <div className="pb-10 mb-10 border-b-[3px] border-b-theme-blue">
              <h6 className="text-base md:text-lg font-medium text-white capitalize mb-5">
                Get latest updates and offers
              </h6>
              <Newsletter />
            </div>

            {/* menus */}
            <div className="grid grid-cols-3 gap-5 sm:gap-0">
              {menus.map((menu) => (
                <div className="" key={menu.title}>
                  <h6 className="text-xs sm:text-sm font-medium text-white capitalize">
                    {menu.title}
                  </h6>
                  <ul className="list-none list-inside space-y-2 mt-4">
                    {menu.links.map((link) => (
                      <li key={link.title}>
                        <Link
                          href={link.href}
                          className="text-xs text-theme-gray hover:text-theme-blue"
                        >
                          {link.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          <AddressCard Icon={MapPin}>
            <span className="text-xs text-theme-gray ">
              2972 Westheimer Rd. Santa Ana, Illinois
            </span>
          </AddressCard>
          <AddressCard Icon={Mail}>
            <p className="flex flex-col gap-1">
              <span className="text-white text-xs">Email us:</span>
              <a
                href="mailto:support@example.com"
                className="text-xs text-theme-gray"
              >
                support@example.com
              </a>
            </p>
          </AddressCard>
          <AddressCard Icon={PhoneCall}>
            <p className="flex flex-col gap-1">
              <span className="text-white text-xs">Call for support:</span>
              <a
                href="tel:+ (406) 555-0120"
                className="text-xs text-theme-gray"
              >
                + (406) 555-0120
              </a>
            </p>
          </AddressCard>
          <AddressCard Icon={Globe}>
            <p className="flex flex-col gap-1">
              <span className="text-white text-xs">Follow us:</span>
              <span className="flex items-center gap-3">
                <a href="#" className="text-xs text-theme-gray">
                  <Facebook width={14} />
                </a>
                <a href="#" className="text-xs text-theme-gray">
                  <Twitter width={14} />
                </a>
                <a href="#" className="text-xs text-theme-gray">
                  <Instagram width={14} />
                </a>
              </span>
            </p>
          </AddressCard>
        </div>
      </div>
    </footer>
  );
}

function Schedule({
  day,
  timing,
  isHoliday,
}: {
  day: string;
  timing: string;
  isHoliday?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-theme-gray-light">{day}</span>
      <span className={isHoliday ? "text-theme-blue" : "text-theme-gray"}>
        {timing}
      </span>
    </div>
  );
}

function AddressCard({
  Icon,
  children,
}: {
  Icon: any;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-black/30 shadow flex items-center p-3 rounded-[1px]">
      <div className="flex items-center gap-4">
        <div className="text-blue-500 bg-theme-gray-light rounded-[2px] px-2">
          <Icon width={14} />
        </div>
        {children}
      </div>
    </div>
  );
}
