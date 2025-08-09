"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { ActionResponse } from "@/types";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { contactMessageReply } from "@/lib/actions/service";

export default function ReplyEmail({ messageId }: { messageId: string }) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [openDialog, setOpenDialog] = useState(false);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");

  // 2. Define a submit handler.
  async function onSubmit() {
    setLoading(true);

    const response: ActionResponse = await contactMessageReply(
      messageId,
      subject,
      content
    );

    if (response.success) {
      toast.success("Reply has been sent successfully.");
      setSubject("");
      setContent("");
      setOpenDialog(false);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }
  return (
    <>
      <div className="flex items-center justify-center mt-8">
        <Button
          variant="theme-blue"
          size="sm"
          className="px-12"
          onClick={() => setOpenDialog(true)}
        >
          Reply
        </Button>
      </div>

      <Dialog open={openDialog}>
        <DialogContent className="gap-3 max-w-3xl">
          <DialogTitle>
            <p className="text-center text-x capitalize">Reply To Email</p>
          </DialogTitle>
          <div className="space-y-3">
            <div className="grid w-full gap-1.5 mb-5">
              <Label>Subject</Label>
              <Input
                type="text"
                placeholder="Subject of Email"
                className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="grid w-full gap-1.5">
              <Label>Reply Message</Label>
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
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="theme-blue"
                className="h-9 px-16"
                onClick={onSubmit}
              >
                Send
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
