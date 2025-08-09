"use client";

import React, { useState } from "react";
import ContentCard from "@/components/content-card";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import CopyEmailForm from "@/components/forms/copy-emails";
import { Setting } from "@/prisma/client";
import JoiningLinks from "./joining-links";
import { JoiningLinks as TypeJoiningLinks } from "@/types";
import DemoVideo from "./demo-video";

interface Menu {
  label: string;
  value: string;
}
interface PageProps {
  copyEmail: Setting | null;
  initialLinks: TypeJoiningLinks;
  demoVideo: Setting | null;
}

export default function Settings(props: PageProps) {
  const [type, setType] = useState("copy-email");

  const menus: Menu[] = [
    {
      label: "Copy Email",
      value: "copy-email",
    },
    {
      label: "Joining Links",
      value: "links",
    },
    {
      label: "Demo Video",
      value: "demo-video",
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
        {type === "copy-email" && (
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Copy Emails</CardTitle>
              <CardDescription>
                List all your emails you want to copy when customer click on{" "}
                {"Copy Email"} button. If there are multiple emails then
                separate them by comma {"(,)"} separator.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CopyEmailForm
                defaultValue={props.copyEmail ? props.copyEmail.value : ""}
              />
            </CardContent>
          </Card>
        )}
        {type === "links" && (
          <Card className="max-w-3xl">
            <CardHeader>
              <CardTitle>Joining Links</CardTitle>
              <CardDescription>
                List all joining links will be shown on {"team"} page.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <JoiningLinks initialLinks={props.initialLinks} />
            </CardContent>
          </Card>
        )}
        {type === "demo-video" && (
          <Card className="max-w-3xl">
            <CardHeader>
              <CardTitle>Demo Video</CardTitle>
              <CardDescription>
                This video will be shown on the home page.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DemoVideo video={props.demoVideo?.value} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
