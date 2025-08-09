"use client";

import { SidebarItems } from "@/types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import Logout from "./logout";
import CircleImage from "../circle-image-icon";
import { CircleGauge } from "lucide-react";

interface SidebarDesktopProps {
  sidebarItems: SidebarItems;
}

export function SidebarDesktop(props: SidebarDesktopProps) {
  const pathname = usePathname();

  return (
    <aside className="w-[270px] max-w-xs h-screen overflow-scroll scrollbar-hide fixed left-0 top-0 z-40  bg-theme-light-blue">
      <div className="h-full">
        <Link href="/" className="flex items-center justify-center mt-3 mb-5">
          <Image
            src="/images/websitelogo.png"
            alt="My Mechanic"
            width={150}
            height={150}
            className="object-contain"
          />
        </Link>

        <div className="mt-2 w-full pb-5">
          <div className="flex flex-col gap-2">
            {props.sidebarItems.links.map((link, index) => (
              <div className="w-full" key={index}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 p-2 !pl-12 rounded-r",
                    pathname.includes(link.href) && "bg-theme-blue/40"
                  )}
                >
                  <CircleImage
                    path={link.icon}
                    alt={link.label}
                    width={16}
                    height={16}
                  />

                  {/* <CircleGauge width={14} /> */}
                  <span className={cn("text-theme-black text-sm font-medium")}>
                    {link.label}
                  </span>
                </Link>
              </div>
            ))}
            <div className="w-full">
              <Logout />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
