"use client";

import { loadingState } from "@/atoms/loading";
import { uploadToR2 } from "@/lib/utils";
import { ActionResponse, QuestionFile } from "@/types";
import React, { useRef, useState } from "react";
import { useRecoilState } from "recoil";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { CircleX } from "lucide-react";
import { Label } from "../ui/label";

export default function UploadFiles({
  defaultValues,
  successCallback,
  folder,
}: {
  defaultValues: QuestionFile[];
  successCallback: (files: QuestionFile[]) => void;
  folder: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [files, setFiles] = useState<QuestionFile[]>(defaultValues);

  // upload file to server
  async function handleUploadFile(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const type = file.type.split("/")[0];

    setLoading(true);

    // upload file to server
    const response: ActionResponse = await uploadToR2(file, folder);

    if (response.success) {
      const updatedFiles = [
        ...files,
        {
          type,
          file: response.link!,
        },
      ];
      setFiles(updatedFiles);
      successCallback(updatedFiles);
    } else {
      toast.error(response.message);
    }

    // @ts-ignore
    fileRef.current.value = "";
    setLoading(false);
  }

  // delete file from example files list
  function deleteFile(index: number) {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    successCallback(updatedFiles);
  }

  return (
    <>
      <div className="w-full">
        <Label htmlFor="files">Upload Files</Label>
        <Input
          id="files"
          type="file"
          ref={fileRef}
          onChange={handleUploadFile}
          className="mt-1"
        />
      </div>
      {files.map((example, index) => (
        <div className="flex items-center gap-1 space-y-3" key={index}>
          <a
            href={example.file}
            className="flex-1 text-blue-400 text-xs"
            target="_blank"
          >
            {example.file}
          </a>
          <CircleX
            width={18}
            className="text-red-400 cursor-pointer"
            onClick={() => deleteFile(index)}
          />
        </div>
      ))}
    </>
  );
}
