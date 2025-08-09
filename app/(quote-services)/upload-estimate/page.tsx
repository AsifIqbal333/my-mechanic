import UploadEstimate from "@/components/website/pages/upload-estimate";
import { getSettingByKey } from "@/lib/fetchers";
import React from "react";

export default async function Page() {
  const copyEmail = await getSettingByKey("copy-email");

  return <UploadEstimate emails={copyEmail?.value} />;
}
