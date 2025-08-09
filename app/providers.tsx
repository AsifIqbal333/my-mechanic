"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { RecoilRoot } from "recoil";
import Loading from "@/components/loading";
import GTMPageView from "@/components/GTMPageView";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {/* top-left, top-center, top-right, bottom-left, bottom-center, bottom-right */}
      {/* position="" */}
      <Toaster className="dark:hidden" richColors />
      <Toaster theme="dark" className="hidden dark:block" richColors />

      <RecoilRoot>
        <Loading />
        <GTMPageView />
        {children}
      </RecoilRoot>
    </SessionProvider>
  );
}
