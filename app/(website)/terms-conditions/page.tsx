import Section from "@/components/website/section";
import { getSettingByKey } from "@/lib/fetchers";
import React from "react";

export default async function TermsCondition() {
  const page = await getSettingByKey("terms-conditions");

  return (
    <Section>
      <div className="pt-5 pb-10">
        <h1 className="text-lg md:text-xl text-theme-blue font-semibold md:leading-normal">
          Terms & Conditions
        </h1>
        {page && (
          <>
            <h4 className="text-sm md:text-base font-semibold md:leading-normal mt-3">
              Last Update On:{" "}
              {new Date(page.updatedAt).toLocaleString("en-US", {
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </h4>
            <div
              className="mt-5"
              dangerouslySetInnerHTML={{ __html: page.value }}
            ></div>
          </>
        )}
      </div>
    </Section>
  );
}
