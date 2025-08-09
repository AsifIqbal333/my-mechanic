import { getSettingByKey } from "@/lib/fetchers";
import React from "react";
import { JoiningLinks as TypeJoiningLinks } from "@/types";
import { joiningLinksList } from "@/lib/utils";
import Link from "next/link";
import TeamPage from "@/components/website/pages/team";

export default async function Team({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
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

  const links = {
    mechanicLocal: [
      {
        key: "mechanicLocalWA",
        value: "Join WhatsApp Group",
      },
      {
        key: "mechanicLocalTelegram",
        value: "Join Telegram Group",
      },
      {
        key: "mechanicLocalInsta",
        value: "Join Instagram",
      },
      {
        key: "mechanicLocalFB",
        value: "Join Facebook Group",
      },
    ],
    mechanicNational: [
      {
        key: "mechanicNationalWA",
        value: "Join WhatsApp Group",
      },
      {
        key: "mechanicNationalTelegram",
        value: "Join Telegram Group",
      },
      {
        key: "mechanicNationalInsta",
        value: "Join Instagram",
      },
      {
        key: "mechanicNationalFB",
        value: "Join Facebook Group",
      },
    ],
    carOwnerLocal: [
      {
        key: "carOwnerLocalWA",
        value: "Join WhatsApp Group",
      },
      {
        key: "carOwnerLocalTelegram",
        value: "Join Telegram Group",
      },
      {
        key: "carOwnerLocalInsta",
        value: "Join Instagram",
      },
      {
        key: "carOwnerLocalFB",
        value: "Join Facebook Group",
      },
    ],
    carOwnerNational: [
      {
        key: "carOwnerNationalWA",
        value: "Join WhatsApp Group",
      },
      {
        key: "carOwnerNationalTelegram",
        value: "Join Telegram Group",
      },
      {
        key: "carOwnerNationalInsta",
        value: "Join Instagram",
      },
      {
        key: "carOwnerNationalFB",
        value: "Join Facebook Group",
      },
    ],
  };

  return (
    <TeamPage
      links={links}
      initialLinks={initialLinks}
      tab={searchParams?.tab as string}
    />
  );
}
