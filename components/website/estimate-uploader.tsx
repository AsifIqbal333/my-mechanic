"use client";

import { useRef, useState } from "react";
import { Button } from "../ui/button";
import ExampleImages from "./example-images";
import Heading from "./heading";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { loadingState } from "@/atoms/loading";
import { useRecoilState } from "recoil";
import { uploadToR2 } from "@/lib/utils";
import { ActionResponse } from "@/types";

interface PageProps {
  heading: string;
  returnStep: () => void;
  successAction?: (image: string, comment: string) => void;
  oldImage?: string;
  oldComment?: string;
  emails?: string | undefined;
  btnText?: string;
}
export default function EstimateUploader({
  heading,
  returnStep,
  successAction,
  oldImage,
  oldComment,
  emails,
  btnText,
}: PageProps) {
  const [image, setImage] = useState(oldImage ?? "");
  const imageRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [comment, setComment] = useState(oldComment ?? "");

  async function handleImagUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    setLoading(true);

    const base64Url = URL.createObjectURL(file);
    setImage(base64Url);

    // upload image to server
    const response: ActionResponse = await uploadToR2(file, "estimate");

    if (response.success) {
      setImage(response.link!);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  function handleUpload() {
    if (!image) {
      toast.error("Please upload estimate image");
      return;
    }
    // if (!comment) {
    //   toast.error("Please provide additional comments about estimate");
    //   return;
    // }
    successAction && successAction(image, comment);
  }

  function handleCopyEmails() {
    navigator.clipboard
      .writeText(emails!)
      .then(() => {
        toast.success("Email copied to clipboard!");
      })
      .catch((err) => {
        toast.error("Failed to copy text: ", err);
      });
  }

  return (
    <div className="flex flex-col items-center">
      <Heading
        title={heading}
        className="text-black text-base sm:text-base md:text-base lg:text-base"
      />
      <div className="flex items-center flex-wrap justify-center gap-5 mt-5 mb-8">
        <Button
          variant="white"
          className="h-9 px-10"
          onClick={() => imageRef && imageRef?.current?.click()}
        >
          Take a picture
        </Button>

        <Button
          variant="white"
          className="h-9 px-10"
          onClick={() => uploadRef && uploadRef?.current?.click()}
        >
          Upload from phone
        </Button>

        <Button
          variant="white"
          className="h-9 px-10"
          onClick={handleCopyEmails}
        >
          Copy Email
        </Button>
      </div>

      <input
        ref={imageRef}
        type="file"
        id="camera"
        className="hidden"
        accept="image/*,video/*"
        capture="environment"
        onChange={handleImagUpload}
      />
      <input
        ref={uploadRef}
        type="file"
        id="image"
        className="hidden"
        onChange={handleImagUpload}
      />

      {image ? (
        <img
          src={image}
          alt="Default Image"
          className="rounded-md w-full h-44 object-contain"
        />
      ) : (
        <ExampleImages
          images={["/images/services/1b2da3f8feec73478a2ca38c187b7eb1.png"]}
          baseClassName="-mt-2"
        />
      )}

      <div className="grid gap-1.5 mt-5 w-full px-0 md:px-8">
        <Label htmlFor="message">Additional Comments</Label>
        <Textarea
          placeholder="Type your message here."
          id="message"
          defaultValue={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />
      </div>

      <Button
        variant="theme-blue"
        className="h-9 px-10 mt-5"
        onClick={handleUpload}
      >
        {btnText ?? "Continue"}
      </Button>
    </div>
  );
}
