"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { cn, redirectPathIfLogin } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function AuthButton({
  theme,
  size,
  className,
}: {
  theme?:
    | "link"
    | "default"
    | "theme-blue"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "white"
    | null
    | undefined;
  size?: "sm" | "default" | "lg" | "icon" | null | undefined;
  className?: string;
}) {
  const { data: session } = useSession();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [redirectPath, setRedirectPath] = useState("");

  useEffect(() => {
    if (session?.user) {
      // @ts-ignore
      const redirect = redirectPathIfLogin(session?.user?.role);
      setRedirectPath(redirect);
      setIsLoggedIn(true);
    }
  }, [session?.user]);

  return (
    <>
      {isLoggedIn ? (
        <Link href={redirectPath}>
          <Button
            variant={theme ?? "theme-blue"}
            size={size ?? "default"}
            className={cn("px-8", className)}
          >
            <span>{session?.user?.name}</span>
          </Button>
        </Link>
      ) : (
        <Link href="/login">
          <Button
            variant={theme ?? "theme-blue"}
            size={size ?? "default"}
            className={cn("px-8", className)}
          >
            <span>Login</span>
          </Button>
        </Link>
      )}
    </>
  );
}
