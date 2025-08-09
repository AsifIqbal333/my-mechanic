"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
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

export default function PageContent({
  pageKey,
  pageContent,
}: {
  pageKey: string;
  pageContent: string | undefined;
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [content, setContent] = useState(pageContent);

  async function onSubmit() {
    setLoading(true);
    if (!content) {
      toast.error("Content is required");
      return;
    }

    const response: ActionResponse = await upsertSetting(pageKey, content);

    if (response.success) {
      toast.success("Page content update successfully!");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }
  return (
    <div className="space-y-3">
      <div className="grid w-full gap-1.5">
        <Label>Privacy Policy Content</Label>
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
          type="submit"
          variant="theme-blue"
          className="h-9 px-16"
          onClick={onSubmit}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
