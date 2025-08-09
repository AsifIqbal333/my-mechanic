"use client";

import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { Setting } from "@/prisma/client";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Heading,
  Bold,
  Essentials,
  Italic,
  Mention,
  Paragraph,
  Undo,
  Link,
  BlockQuote,
  Table,
  // MediaEmbed,
} from "ckeditor5";

import "ckeditor5/ckeditor5.css";
import { ActionResponse } from "@/types";
import { upsertSetting } from "@/lib/actions/admin";

const editorConfiguration = {
  toolbar: [
    "heading",
    "|",
    "bold",
    "italic",
    "link",
    "bulletedList",
    "numberedList",
    "|",
    "outdent",
    "indent",
    "|",
    "imageUpload",
    "blockQuote",
    "insertTable",
    "mediaEmbed",
    "undo",
    "redo",
  ],
};

interface PageProps {
  open: boolean;
  onClose: () => void;
  page: Setting;
}

export default function PageDialog({ open, onClose, page }: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [content, setContent] = useState(page.value);

  // 2. Define a submit handler.
  async function onSubmit() {
    setLoading(true);

    const response: ActionResponse = await upsertSetting(page.key, content);

    if (response.success) {
      toast.success("Page content update successfully!");
    } else {
      toast.error(response.message);
    }

    setLoading(false);

    onClose();
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3 max-w-3xl">
        <DialogTitle>
          <p className="text-center text-x capitalize">
            {page.key.replaceAll("-", " ")}
          </p>
        </DialogTitle>
        <div className="space-y-3">
          <div className="grid w-full gap-1.5">
            <Label>Page Content</Label>
            <CKEditor
              editor={ClassicEditor}
              config={{
                toolbar: {
                  items: [
                    "heading",
                    "bold",
                    "italic",
                    "|",
                    "bulletedList",
                    "numberedList",
                    "insertTable",
                    "link",
                    "blockQuote",
                    "undo",
                    "redo",
                  ],
                },
                plugins: [
                  Heading,
                  Bold,
                  Essentials,
                  Italic,
                  Mention,
                  Paragraph,
                  Undo,
                  Link,
                  BlockQuote,
                  Table,
                ],
                // initialData: content,
              }}
              data={content}
              onChange={(event, editor) => {
                const data = editor.getData();
                setContent(data);
              }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
            <Button
              type="button"
              variant="white"
              className="h-9 px-16 text-black bg-white shadow-md"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="theme-blue"
              className="h-9 px-16"
              onClick={onSubmit}
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
