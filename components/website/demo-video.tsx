"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { PlayCircle } from "lucide-react";

export default function DemoVideo({ videoUrl }: { videoUrl: string }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <section className="mt-5 md:mt-16 mb-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-center gap-4 mt-8 mb-5">
        <Button
          variant={"theme-blue"}
          className="h-9 sm:px-10"
          onClick={() => router.push("/user/referrals?tab=code")}
        >
          Upto $200 in reward for each Referral!
        </Button>
        <PlayCircle
          size={28}
          className="text-theme-blue cursor-pointer"
          onClick={() => videoRef.current?.play()}
        />
      </div>

      <div className="mt-5 md:mt-8">
        <video
          className="w-full h-40 md:h-96 rounded-md shadow"
          controls
          src={videoUrl}
          ref={videoRef}
        />
      </div>
    </section>
  );
}
