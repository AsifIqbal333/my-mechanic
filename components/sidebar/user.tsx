import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { useSession } from "next-auth/react";

export default function User() {
  const [open, setOpen] = useState(false);

  const { data: session } = useSession();

  // @ts-ignore
  const role = session?.user?.role;

  const dropdownItems = [
    {
      label: "My Account",
      href: `/${role}/my-account`,
      icon: "my-account",
    },
  ];

  return (
    <DropdownMenu open={open} onOpenChange={() => setOpen((state) => !state)}>
      <DropdownMenuTrigger asChild>
        <Avatar className="cursor-pointer h-8 w-8">
          <AvatarImage src="/images/favicon.png" />
          {/* @ts-ignore */}
          <AvatarFallback>{session?.user?.fallbackName ?? "MM"}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36">
        {dropdownItems.map((link, index) => (
          <DropdownMenuItem className="w-full" key={index}>
            <Link
              href={link.href}
              className="flex items-center gap-2 p-1"
              onClick={() => setOpen((state) => !state)}
            >
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                <Image
                  src={`/images/icons/${link.icon}.png`}
                  alt={link.label}
                  width={14}
                  height={14}
                />
              </div>
              <span className="text-theme-black text-xs font-medium">
                {link.label}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem className="w-full">
          <button
            className="flex items-center gap-2 p-1"
            onClick={() => {
              setOpen((state) => !state);
              signOut();
            }}
          >
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
              <Image
                src="/images/icons/logout.png"
                alt="Logout"
                width={14}
                height={14}
              />
            </div>
            <span className="text-theme-black text-xs font-medium">Logout</span>
          </button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
