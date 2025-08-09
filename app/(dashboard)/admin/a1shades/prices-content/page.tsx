import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import BackLink from "@/components/back-link";
import { getSettingByKey, getShadeSizePrice } from "@/lib/fetchers";
import { KeyValueLabel, ShadeSizePrice } from "@/types";
import ShadeSizePrices from "@/components/dashboard/shade-size-prices";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: ShadeSizePrice = await getShadeSizePrice();
  const shadeFound = await getSettingByKey("shade-found");
  const cSizeDescription = await getSettingByKey("c-series-description");
  const dSizeDescription = await getSettingByKey("d-series-description");
  const sizeDescription = await getSettingByKey("size-description");
  const shippingText = await getSettingByKey("shipping-text");
  const verifyVehicle = await getSettingByKey("verify-vehicle");

  const content: KeyValueLabel[] = [
    {
      key: "shade-found",
      label: "Shade Found Text",
      value: shadeFound
        ? shadeFound.value
        : "Compatible A1 windshield sunshades",
    },
    {
      key: "d-series-description",
      label: "D-Series Description",
      value: dSizeDescription
        ? dSizeDescription.value
        : "some description goes here",
    },
    {
      key: "c-series-description",
      label: "C-Series Description",
      value: cSizeDescription
        ? cSizeDescription.value
        : "some description goes here",
    },
    {
      key: "size-description",
      label: "Size Description",
      value: sizeDescription
        ? sizeDescription.value
        : "some description goes here",
    },
    {
      key: "shipping-text",
      label: "Shipping Text",
      value: shippingText ? shippingText.value : "Free Shipping",
    },
    {
      key: "verify-vehicle",
      label: "Verify Vehicle Text",
      value: verifyVehicle
        ? verifyVehicle.value
        : "Verify vehicle informations",
    },
  ];

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl text-theme-blue mb-5">Shade Size Prices</h2>
        <BackLink link={`/admin/a1shades`} />
      </div>

      <ShadeSizePrices data={data} content={content} />
    </Section>
  );
}
