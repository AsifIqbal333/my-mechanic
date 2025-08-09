"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse, JoiningLinks as TypeJoiningLinks } from "@/types";
import { upsertJoiningLinks } from "@/lib/actions/admin";
import { toast } from "sonner";
import { joiningLinksList } from "@/lib/utils";

// Define the shape for each link field in the form
interface LinkField {
  key: keyof TypeJoiningLinks; // restricts to keys defined in Links
  value: string;
}

// Define the shape for the type grouping (e.g., Local, Nationwide)
interface TypeGroup {
  title: string;
  links: LinkField[];
}

// Define the shape for each field section
interface Field {
  title: string;
  type: TypeGroup[];
}

const fields: Field[] = [
  {
    title: "Mechanics & Automotive Technicians",
    type: [
      {
        title: "Local (Lower Bucks / NE Philly)",
        links: [
          {
            key: "mechanicLocalWA",
            value: "Whats App Group Link",
          },
          {
            key: "mechanicLocalTelegram",
            value: "Telegram Group Link",
          },
          {
            key: "mechanicLocalInsta",
            value: "Instagram Link",
          },
          {
            key: "mechanicLocalFB",
            value: "Facebook Link",
          },
        ],
      },
      {
        title: "Nationwide (U.S.)",
        links: [
          {
            key: "mechanicNationalWA",
            value: "Whats App Group Link",
          },
          {
            key: "mechanicNationalTelegram",
            value: "Telegram Group Link",
          },
          {
            key: "mechanicNationalInsta",
            value: "Instagram Link",
          },
          {
            key: "mechanicNationalFB",
            value: "Facebook Link",
          },
        ],
      },
    ],
  },
  {
    title: "Car Owners",
    type: [
      {
        title: "Local (Testing & Direct Access)",
        links: [
          {
            key: "carOwnerLocalWA",
            value: "Whats App Group Link",
          },
          {
            key: "carOwnerLocalTelegram",
            value: "Telegram Group Link",
          },
          {
            key: "carOwnerLocalInsta",
            value: "Instagram Link",
          },
          {
            key: "carOwnerLocalFB",
            value: "Facebook Link",
          },
        ],
      },
      {
        title: "Nationwide (U.S.)",
        links: [
          {
            key: "carOwnerNationalWA",
            value: "Whats App Group Link",
          },
          {
            key: "carOwnerNationalTelegram",
            value: "Telegram Group Link",
          },
          {
            key: "carOwnerNationalInsta",
            value: "Instagram Link",
          },
          {
            key: "carOwnerNationalFB",
            value: "Facebook Link",
          },
        ],
      },
    ],
  },
];

export default function JoiningLinks({
  initialLinks,
}: {
  initialLinks: TypeJoiningLinks;
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [links, setLinks] = useState<TypeJoiningLinks>(() => {
    const joiningLinks: TypeJoiningLinks = joiningLinksList().reduce(
      (acc, key) => {
        // @ts-ignore
        acc[key] = initialLinks[key];
        return acc;
      },
      {} as TypeJoiningLinks
    );

    return joiningLinks;
  });

  //handle input changes based on the key
  const handleInputChange =
    (key: keyof TypeJoiningLinks) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setLinks((prevLinks) => ({
        ...prevLinks,
        [key]: e.target.value,
      }));
    };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);

    const response: ActionResponse = await upsertJoiningLinks(links);

    if (response.success) {
      toast.success("Links successfully saved.");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map((field, idx: number) => (
          <div key={idx}>
            <h4 className="text-base font-medium mb-4 text-theme-blue">
              {field.title}
            </h4>
            {field.type.map((item) => (
              <div
                key={item.title.toLowerCase().replaceAll(" ", "-")}
                className="mt-4"
              >
                <h5 className="text-sm font-medium mb-4 text-blue-400">
                  {item.title}
                </h5>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {item.links.map((link) => (
                    <div className="grid w-full gap-1.5" key={link.key}>
                      <Label htmlFor={link.key}>{link.value}</Label>
                      <Input
                        type="text"
                        id={link.key}
                        placeholder={link.value}
                        value={links[link.key]}
                        onChange={handleInputChange(link.key)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}

        <div className="text-center">
          <Button type="submit" variant="theme-blue" className="h-9 px-10">
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
