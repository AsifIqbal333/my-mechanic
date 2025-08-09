"use client";

import Image from "next/image";
import { signOut } from "next-auth/react";

function Logout() {
  return (
    <button
      className="flex items-center gap-2 p-2 !pl-5 md:!pl-12 rounded-r"
      onClick={() => signOut()}
    >
      <div className="relative w-4 h-4">
        <Image
          src="/images/icons/logout.png"
          alt="Logout"
          // width={14}
          // height={14}
          priority={true}
          fill={true}
          className="object-contain"
        />
      </div>
      <span className="text-theme-black text-sm font-medium">Logout</span>
    </button>
  );
}

export default Logout;
