"use client";

import ContentCard from "@/components/content-card";
import { AccountForm } from "@/components/forms/account-form";
import { cn, isOwnerMechanic } from "@/lib/utils";
import { Wallet, User } from "@/prisma/client";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { ChangePasswordForm } from "@/components/forms/change-password";
import DeleteAccount from "./dashboard/delete-account";

interface Menu {
  label: string;
  value: string;
}
export default function Account({ user }: { user: User }) {
  const [type, setType] = useState("profile");
  const menus: Menu[] = [
    {
      label: "Profile",
      value: "profile",
    },
    {
      label: "Change Password",
      value: "password",
    },
    {
      label: "Delete Account",
      value: "deleteAccount",
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 mb-16">
      <div className="space-y-4 w-full md:w-[40%]">
        {menus.map((menu: Menu) => (
          <ContentCard
            key={menu.value}
            className={cn(
              "cursor-pointer",
              type === menu.value && "bg-theme-blue text-white"
            )}
            onClick={() => setType(menu.value)}
          >
            <div className="flex items-center justify-between">
              <h3
                className={cn(
                  "text-theme-black text-md font-medium",
                  type === menu.value && "text-theme-white"
                )}
              >
                {menu.label}
              </h3>
              <ChevronRight
                width={30}
                height={30}
                className={cn(
                  "text-theme-green",
                  type === menu.value && "text-white"
                )}
              />
            </div>
          </ContentCard>
        ))}
      </div>

      <div className="w-full">
        {type === "profile" && <AccountForm user={user} />}
        {type === "password" && <ChangePasswordForm user={user} />}
        {type === "deleteAccount" && <DeleteAccount user={user} />}
      </div>
    </div>
  );
}
