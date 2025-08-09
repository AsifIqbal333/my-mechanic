import FindYourSize from "@/components/find-your-size";
import { fetchMakes, getSettingByKey, getShadeSizes } from "@/lib/fetchers";
import { Make, ShadeSize } from "@/prisma/client";
import { A1ShadeContent, KeyValueLabel } from "@/types";
import React from "react";

export default async function Page() {
  // const data: ShadeSize[] = [];
  const data: ShadeSize[] = await getShadeSizes();

  const makes: Make[] = await fetchMakes();

  const shadeFound = await getSettingByKey("shade-found");
  const dSizeDescription = await getSettingByKey("d-series-description");
  const cSizeDescription = await getSettingByKey("c-series-description");
  const sizeDescription = await getSettingByKey("size-description");
  const shippingText = await getSettingByKey("shipping-text");
  const verifyVehicle = await getSettingByKey("verify-vehicle");

  const content: A1ShadeContent = {
    shadeFound: shadeFound
      ? shadeFound.value
      : "Compatible A1 windshield sunshades",
    cSizeDescription: cSizeDescription
      ? cSizeDescription.value
      : "some description goes here",
    dSizeDescription: dSizeDescription
      ? dSizeDescription.value
      : "some description goes here",
    sizeDescription: sizeDescription
      ? sizeDescription.value
      : "some description goes here",
    shippingText: shippingText ? shippingText.value : "Free Shipping",
    verifyVehicle: verifyVehicle
      ? verifyVehicle.value
      : "Verify vehicle informations",
  };

  return <FindYourSize makes={makes} shadeSizes={data} content={content} />;
}
