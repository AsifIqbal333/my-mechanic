"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { toast } from "sonner";
import Refer from "./refer";
import ContentCard from "../content-card";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { Transaction, User, Wallet } from "@/prisma/client";
import ReferTeam from "./refer-team";
import UserWallet from "./user-wallet";
import DownloadVCard from "./download-vcard";

interface PageProps {
  referralLink: string;
  wallet: Wallet;
  transactions: Transaction[];
  referrals: User[];
  hasPhoneNumber: boolean;
  tab?: string;
}

const menus = [
  {
    key: "wallet",
    value: "Wallet",
  },
  {
    key: "code",
    value: "Referral Code",
  },
  {
    key: "refferals",
    value: "Refferals",
  },
  // {
  //   key: "vCard",
  //   value: "VCard",
  // },
];
export default function Referral(props: PageProps) {
  const [type, setType] = useState(() => {
    if (props.tab && menus.find((item) => item.key === props.tab)) {
      return props.tab;
    }

    return "wallet";
  });
  return (
    <div className="flex flex-col lg:flex-row gap-4 mb-16">
      <div className="space-y-4 w-full md:w-[40%]">
        {menus.map((item) => (
          <ContentCard
            key={item.key}
            className={cn(
              "cursor-pointer",
              type === item.key && "bg-theme-blue text-white"
            )}
            onClick={() => setType(item.key)}
          >
            <div className="flex items-center justify-between">
              <h3
                className={cn(
                  "text-theme-black text-md font-medium",
                  type === item.key && "text-theme-white"
                )}
              >
                {item.value}
              </h3>
              <ChevronRight
                width={30}
                height={30}
                className={cn(
                  "text-theme-green",
                  type === item.key && "text-white"
                )}
              />
            </div>
          </ContentCard>
        ))}
      </div>
      <div className="w-full">
        {type === "wallet" && (
          <UserWallet
            type="user"
            wallet={props.wallet}
            transactions={props.transactions}
          />
        )}
        {type === "code" && (
          <Refer
            referralLink={props.referralLink}
            hasPhoneNumber={props.hasPhoneNumber}
          />
        )}
        {type === "refferals" && <ReferTeam data={props.referrals} />}
        {type === "vCard" && (
          <DownloadVCard hasPhoneNumber={props.hasPhoneNumber} />
        )}
      </div>
    </div>
  );
}
