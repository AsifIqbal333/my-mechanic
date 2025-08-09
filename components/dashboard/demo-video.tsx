import React from "react";
import UploadImage from "../website/upload-image";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse } from "@/types";
import { upsertSetting } from "@/lib/actions/admin";
import { toast } from "sonner";

export default function DemoVideo({ video }: { video?: string }) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleVideoUpload(videoLink: string) {
    setLoading(true);

    const response: ActionResponse = await upsertSetting(
      "demo-video",
      videoLink
    );

    if (response.success) {
      toast.success("Video uploaded successfully!");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }
  return (
    <UploadImage
      type="video"
      heading=""
      helpText=""
      className="shadow-none"
      oldVideo={video}
      successAction={handleVideoUpload}
    />
  );
}
