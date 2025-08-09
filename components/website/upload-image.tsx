"use client";

import { cn, uploadToR2 } from "@/lib/utils";
import { Button } from "../ui/button";
import { Camera, FileUp, Slash, Video } from "lucide-react";
import { useRef, useState } from "react";
import ExampleImages from "./example-images";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { ActionResponse } from "@/types";

interface UploadImageProps {
  className?: string;
  heading?: string;
  helpText: string;
  defaultImages?: string[];
  extraBtnText?: string;
  backBtnText?: string;
  extraBtnAction?: () => void;
  backBtnAction?: () => void;
  successAction?: (image: string) => void;
  type?: "image" | "video";
  oldImage?: string;
  oldVideo?: string;
}

export default function UploadImage({
  className,
  heading,
  helpText,
  defaultImages,
  extraBtnText,
  extraBtnAction,
  backBtnText,
  backBtnAction,
  successAction,
  type = "image",
  oldImage,
  oldVideo,
}: UploadImageProps) {
  const [image, setImage] = useState(oldImage ?? "");
  const [loading, setLoading] = useRecoilState(loadingState);
  const imageRef = useRef<HTMLInputElement>(null);

  async function handleImagUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);

    const base64Url = URL.createObjectURL(file);
    setImage(base64Url);

    // upload image to server
    const response: ActionResponse = await uploadToR2(file, "image");

    if (response.success) {
      setImage(response.link!);
      successAction && successAction(response.link!);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 pb-6",
        className
      )}
    >
      {heading && (
        <h3 className="text-lg md:text-xl lg:text-2xl text-theme-blue font-semibold text-center">
          {heading}
        </h3>
      )}

      {helpText !== "" && (
        <p className="text-theme-black text-sm font-semibold text-center">
          {helpText}
        </p>
      )}

      {type === "image" ? (
        <ImageViewer image={image} />
      ) : (
        <VideoPlayer video={oldVideo} />
      )}
      {/* {oldVideo ? (
        <div className="w-60 sm:w-72 h-44 bg-theme-gray-lighter flex items-center justify-center rounded">
          <Camera width={25} />
        </div>
      ) : image ? (
        <img
          src={image}
          alt="Default Image"
          className="rounded-md w-full h-44 object-contain"
        />
      ) : (
        <div className="w-60 sm:w-72 h-44 bg-theme-gray-lighter flex items-center justify-center rounded">
          <Camera width={25} />
        </div>
      )} */}

      <Button
        variant="theme-blue"
        className="px-16 h-9 mt-5"
        onClick={() => imageRef && imageRef?.current?.click()}
        disabled={loading}
      >
        <div className="flex items-center">
          <span className="md:hidden">
            <Camera width={18} />
          </span>
          <span className="md:hidden">
            <Slash width={14} className="-rotate-[25deg]" />
          </span>
          <span>
            <FileUp width={18} />
          </span>
        </div>
      </Button>

      {extraBtnText && (
        <Button
          variant="theme-blue"
          className="h-9 mt-5 text-xs"
          onClick={extraBtnAction}
          disabled={loading}
        >
          {extraBtnText}
        </Button>
      )}

      <input
        ref={imageRef}
        type="file"
        id="image"
        className="hidden"
        onChange={handleImagUpload}
      />

      {defaultImages && defaultImages?.length > 0 && (
        <ExampleImages heading="Example" images={defaultImages} />
      )}

      {backBtnText && (
        <Button
          variant="theme-blue"
          className="h-7 mt-5 text-xs"
          onClick={backBtnAction}
          disabled={loading}
        >
          {backBtnText}
        </Button>
      )}
    </div>
  );
}

function ImageViewer({ image }: { image: string }) {
  return image !== "" ? (
    <img
      src={image}
      alt="Default Image"
      className="rounded-md w-full h-44 object-contain"
    />
  ) : (
    <div className="w-60 sm:w-72 h-44 bg-theme-gray-lighter flex items-center justify-center rounded">
      <Camera width={25} />
    </div>
  );
}

function VideoPlayer({ video }: { video?: string }) {
  return video ? (
    <video
      className="w-full h-40 md:h-56 rounded-md object-cover"
      controls
      src={video}
    />
  ) : (
    <div className="w-60 sm:w-72 h-44 bg-theme-gray-lighter flex items-center justify-center rounded">
      <Video width={25} />
    </div>
  );
}
