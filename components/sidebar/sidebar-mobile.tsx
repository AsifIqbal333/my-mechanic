"use client";

import { SidebarItems } from "@/types";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import Navar from "./navbar";
import Logout from "./logout";
import CircleImage from "../circle-image-icon";
import { useState } from "react";

interface SidebarMobileProps {
  sidebarItems: SidebarItems;
}

export function SidebarMobile(props: SidebarMobileProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={() => setOpen((state) => !state)}>
      <SheetTrigger asChild className="">
        <header className="flex items-center justify-between">
          <div className="">
            {/* fixed top-3 left-3 */}
            <Button size="icon" variant="ghost" className="pl-3 pt-3">
              <Menu size={20} />
            </Button>
          </div>

          <Navar />
        </header>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="px-3 py-4 overflow-scroll scrollbar-hide"
      >
        <SheetHeader className="flex flex-row justify-between items-center space-y-0">
          <Link href="/">
            <Image
              src="/images/websitelogo.png"
              alt="Tiger Flex"
              width={100}
              height={10}
              className="object-contain"
            />
          </Link>
          <SheetClose className="" />
        </SheetHeader>
        <div className="h-full">
          <div className="flex flex-col gap-2 mt-5">
            {props.sidebarItems.links.map((link, index) => (
              <div className="w-full" key={index}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 p-2 !pl-5 rounded",
                    // pathname === link.href && "bg-theme-blue/40"
                    pathname.includes(link.href) && "bg-theme-blue/40"
                  )}
                  onClick={() => setOpen(false)}
                >
                  <CircleImage path={link.icon} alt={link.label} />
                  <span className="text-theme-black text-sm font-medium">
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
      </SheetContent>
    </Sheet>
  );
}
