"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { useSelectedLayoutSegments } from "next/navigation";

interface LinkType {
  title: string;
  href: string;
}

const links: LinkType[] = [
  // {
  //   title: "Home",
  //   href: "/",
  // },
  {
    title: "Onsite Services",
    href: "on-site-services",
  },
  {
    title: "Get An Estimate",
    href: "get-estimate",
  },
  {
    title: "Upload Estimate",
    href: "upload-estimate",
  },
  {
    title: "Rental Cars",
    href: "rental-cars",
  },
  {
    title: "Garages",
    href: "garages",
  },
  {
    title: "Team",
    href: "team",
  },
  {
    title: "About Us",
    href: "about-us",
  },
  {
    title: "Contact Us",
    href: "contact-us",
  },
];

function Navigation() {
  const segments = useSelectedLayoutSegments();

  return (
    <NavigationMenu className="">
      <NavigationMenuList className="flex flex-col sm:flex-row sm:items-center sm:justify-end sm:mt-0 sm:ps-5">
        {links.map((link: LinkType) => (
          <NavigationMenuItem key={link.title}>
            <Link href={`/${link.href}`} legacyBehavior passHref>
              <NavigationMenuLink
                className={cn(
                  navigationMenuTriggerStyle(),
                  (segments[0] ?? "/") === link.href && "text-theme-blue"
                )}
              >
                {link.title}
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export default Navigation;
