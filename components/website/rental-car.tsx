import React, { useRef, useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import Heading from "./heading";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse } from "@/types";
import { uploadToR2 } from "@/lib/utils";
import { toast } from "sonner";
import ExampleImages from "./example-images";

export default function RentalCar() {
  const [step, setStep] = useState("upload");
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useRecoilState(loadingState);
  const imageRef = useRef<HTMLInputElement>(null);

  async function handleImagUpload(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);

    // const base64Url = URL.createObjectURL(file);
    // setImage(base64Url);

    // upload image to server
    const response: ActionResponse = await uploadToR2(file, "rental");

    if (response.success) {
      setImages([...images, response.link!]);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  async function handleRentalCar() {
    // Add rental car to server
    // setLoading(true);
    // const response: ActionResponse = await addRentalCar();
    // if (response.success) {
    //   toast.success("Rental Car added successfully");
    //   setStep("success");
    // } else {
    //   toast.error(response.message);
    // }
    // setLoading(false);

    setStep("finalize");
  }

  return (
    <>
      {step === "upload" ? (
        <>
          <Heading title="Upload Date Insurance" className="text-theme-blue" />
          <div className="flex items-center justify-center flex-wrap gap-4 mt-10">
            <Button
              variant="theme-blue"
              size="sm"
              onClick={() => imageRef && imageRef?.current?.click()}
              disabled={loading}
            >
              Upload Pictures
            </Button>
            <Button variant="white" size="sm">
              Take a picture
            </Button>
          </div>
          {images.length == 0 ? (
            <div className="border rounded border-theme-blue w-full h-72 flex items-center justify-center mt-8 md:mt-10">
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-16 h-20">
                  <Image
                    src="/images/upload-file.png"
                    alt="Upload File"
                    priority={true}
                    fill={true}
                    className="object-contain"
                  />
                </div>
                <span className="text-center text-theme-blue">
                  Upload Pictures
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              {images.map((item: string) => (
                <div key={item} className="relative w-60 h-52">
                  <Image
                    src={item}
                    alt="Default Image"
                    priority={true}
                    fill={true}
                    className="rounded-md "
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mt-16 text-center">
            <Button variant="theme-blue" size="sm" onClick={handleRentalCar}>
              Continue
            </Button>
          </div>

          <input
            ref={imageRef}
            type="file"
            id="image"
            className="hidden"
            onChange={handleImagUpload}
          />
        </>
      ) : (
        <>
          <div className="flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 py-8">
            <h5 className="text-lg font-semibold text-center text-theme-blue">
              We will check the details and reply back with a confirmation.
            </h5>

            <div className="flex flex-col gap-5 mt-5">
              <Button
                variant="theme-blue"
                className="h-9 sm:px-10 shadow"
                onClick={() => setStep("upload")}
              >
                Check
              </Button>

              <Button variant="white" className="h-9 sm:px-10 shadow">
                Back to home page
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
