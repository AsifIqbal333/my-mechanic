import Settings from "@/components/dashboard/settings";
import Section from "@/components/website/section";
import { getSettingByKey } from "@/lib/fetchers";
import React from "react";
import { JoiningLinks as TypeJoiningLinks } from "@/types";
import { joiningLinksList } from "@/lib/utils";

export default async function Page() {
  const copyEmail = await getSettingByKey("copy-email");
  const lists = joiningLinksList();
  const initialLinks: TypeJoiningLinks = lists.reduce((acc, key) => {
    // @ts-ignore
    acc[key] = "";
    return acc;
  }, {} as TypeJoiningLinks);

  for (const key of lists) {
    const response = await getSettingByKey(key);
    // @ts-ignore
    initialLinks[key] = response ? response.value : "";
  }

  const demoVideo = await getSettingByKey("demo-video");

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">General Settings</h2>

      <Settings
        copyEmail={copyEmail}
        initialLinks={initialLinks}
        demoVideo={demoVideo}
      />
    </Section>
  );
}
