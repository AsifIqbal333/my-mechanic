"use client";

import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ActionResponse } from "@/types";
import { createUserEstimate } from "@/lib/actions/mechanic";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import BackButton from "../back-button";
import { AppsToShare } from "@/prisma/client";
import AppCustomizer from "./app-customizer-dialog";

interface User {
  email: any;
  phone: any;
}
interface PageProps {
  link: string;
  estimateId: string;
  user: User;
  setUser: Dispatch<SetStateAction<User>>;
  isSend: boolean;
  setIsSend: Dispatch<SetStateAction<boolean>>;
  mechanicId: string;
}

export default function SendLink({
  link,
  estimateId,
  user,
  setUser,
  isSend,
  setIsSend,
  mechanicId,
}: PageProps) {
  const router = useRouter();
  const [loading, setLoading] = useRecoilState(loadingState);
  const [appsToShare, setAppsToShare] = useState<AppsToShare[]>([]);
  const [openCustomizer, setOpenCustomizer] = useState(false);

  useEffect(() => {
    const fetchAppsToShare = async () => {
      fetch(`/api/apps-to-share?mechanicId=${mechanicId}`)
        .then((res) => res.json())
        .then((data) => setAppsToShare(data))
        .catch((err) => {
          console.error("Error fetching apps to share", err);
        });
    };

    fetchAppsToShare();
  }, [mechanicId]);

  const handleCopyLink = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(link);
        toast.success("Link successfully copied.");
      } catch (error) {
        console.error("Copy failed", error);
        toast.error("Failed to copy text.");
      }
    } else {
      toast.error("Clipboard API not available.");
    }
  };

  const handleOpenApp = async (type: string) => {
    let openLink = "";

    switch (type) {
      case "message":
        openLink = `sms:?body=${encodeURIComponent(link)}`;
        break;

      case "whatsapp":
        openLink = `https://wa.me/?text=${encodeURIComponent(link)}`;
        break;

      case "telegram":
        openLink = `tg://msg?text=${encodeURIComponent(link)}`;
        break;

      case "messenger":
        openLink = `http://m.me/?text=${encodeURIComponent(link)}`;
        break;

      case "mail":
        openLink = `mailto:?subject=${encodeURIComponent(
          "Estimate Link"
        )}&body=${encodeURIComponent(link)}`;
        break;

      default:
        openLink = `#`;
        break;
    }

    window.open(openLink);

    // return openLink;
  };

  const shareLink = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Your Vehicle Repair Estimate is Ready",
          text: "I have created a repair estimate for your vehicle. Click the link to review the details and respond with your acceptance or any questions.",
          url: link,
        });
      } catch (error) {
        console.error("Error sharing content", error);
        toast.error("Failed to sharing content.");
      }
    } else {
      toast.error("Sharing not supported on this device.");
    }
  };

  const handleSendEmail = async () => {
    if (!user.email) {
      toast.error("Please fill in user email address.");
      return;
    }

    setLoading(true);

    // create estimate
    const response: ActionResponse = await createUserEstimate({
      estimateId: estimateId,
      email: user.email,
    });

    if (response.success) {
      toast.success("Estimate has been send to user successfully.");
      router.push(`/mechanic/direct-estimates/${estimateId}`);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  return (
    <>
      <div className="">
        <h3 className="text-sm md:text-lg font-medium text-theme-blue">
          Estimate link
        </h3>
        <div className="flex flex-col gap-5 mt-5">
          <div className="flex items-center gap-3">
            <span>1:</span>
            <Button
              size="xs"
              variant="theme-blue"
              className="px-10"
              onClick={handleCopyLink}
            >
              Copy Link
            </Button>
          </div>
          <div className="">
            <p className="mb-2 flex items-center justify-between">
              <span>2: Share using</span>
              {appsToShare.length > 0 && (
                <span
                  className="text-yellow-500 cursor-pointer"
                  onClick={() => setOpenCustomizer(true)}
                >
                  Customize
                </span>
              )}
            </p>
            <div className="flex items gap-3 flex-wrap">
              {appsToShare
                .filter((item) => item.status)
                .map((item) => (
                  <div
                    className="flex flex-col items-center gap-2 rounded cursor-pointer"
                    key={item.appName}
                    onClick={() => handleOpenApp(item.appName.toLowerCase())}
                  >
                    <Image
                      src={`/images/share/${item.appName.toLowerCase()}.png`}
                      width={100}
                      height={100}
                      className="w-10 md:w-16 object-contain mt-auto"
                      alt={item.appName}
                    />
                    <p className="text-center mt-auto text-xs sm:text-sm md:text-base">
                      {item.appName}
                    </p>
                  </div>
                ))}
              <div
                className="flex flex-col items-center gap-2 rounded cursor-pointer"
                onClick={shareLink}
              >
                <Image
                  src={`/images/share/more.png`}
                  width={100}
                  height={100}
                  className="w-10 md:w-16 object-contain mt-auto"
                  alt="More"
                />
                <p className="text-center mt-auto text-xs sm:text-sm md:text-base">
                  More
                </p>
              </div>
            </div>
          </div>
          <div className="">
            <div className="flex items-center gap-3">
              <span>3:</span>
              <Input
                type="email"
                id="email"
                placeholder="User Email Address"
                value={user.email}
                onChange={(e) => setUser({ ...user, email: e.target.value })}
              />
            </div>
            <div className="flex justify-center mt-5">
              <Button
                size="sm"
                variant="theme-blue"
                className="px-10"
                onClick={handleSendEmail}
              >
                Send Email
              </Button>
            </div>
          </div>
          <div className="flex justify-center mt-5">
            <BackButton className="px-10" onClick={() => setIsSend(false)} />
          </div>
        </div>
      </div>

      {openCustomizer && (
        <AppCustomizer
          openCustomizer={openCustomizer}
          setOpenCustomizer={setOpenCustomizer}
          appsToShare={appsToShare}
          setAppsToShare={setAppsToShare}
          setLoading={setLoading}
        />
      )}
    </>
  );
}
