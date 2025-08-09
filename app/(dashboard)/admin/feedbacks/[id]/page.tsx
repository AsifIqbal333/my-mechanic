import BackLink from "@/components/back-link";
import Section from "@/components/website/section";
import { getFeedback } from "@/lib/fetchers";
import { notFound } from "next/navigation";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Book,
  Mail,
  MessageSquare,
  MessageSquareReply,
  Paperclip,
  User,
  UserRound,
} from "lucide-react";
import ShowImage from "@/components/dashboard/show-image";
import ShowVideo from "@/components/dashboard/show-video";
import { QuestionFile } from "@/types";
import { Button } from "@/components/ui/button";
import ReplyEmail from "@/components/dashboard/reply-email";

export default async function Message({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const feedback = await getFeedback(params.id);

  if (!feedback) {
    notFound();
  }
  const files = JSON.parse(feedback.files);
  return (
    <Section className="mt-3">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-2">Feedback Details</h2>
        <BackLink link={`/admin/contact-us-queries`} />
      </div>

      <Card className="w-full mt-5">
        <CardHeader>
          <CardTitle className="">Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row flex-wrap gap-4">
            <div className="flex items-center gap-2 w-full">
              <div className="flex items-center gap-2">
                <User width={16} className="text-gray-400" />
                <span className="font-semibold">Name: </span>
              </div>
              <span>{feedback.user?.name ?? "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <div className="flex items-center gap-2">
                <UserRound width={16} className="text-gray-400" />
                <span className="font-semibold">Phone Number: </span>
              </div>
              <span>{feedback.user?.phone ?? "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <div className="flex items-center gap-2">
                <Mail width={16} className="text-gray-400" />
                <span className="font-semibold">Email Address: </span>
              </div>
              <span>{feedback.user?.email ?? "N/A"}</span>
            </div>
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center gap-2">
                <Book width={16} className="text-gray-400" />
                <span className="font-semibold">Subject: </span>
              </div>
              <span className="pl-6">{feedback.subject ?? "N/A"}</span>
            </div>
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center gap-2">
                <MessageSquare width={16} className="text-gray-400" />
                <span className="font-semibold">Message: </span>
              </div>
              <span className="pl-6">{feedback.message ?? "N/A"}</span>
            </div>
            {files.length > 0 && (
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center gap-2">
                  <Paperclip width={16} className="text-gray-400" />
                  <span className="font-semibold">Files: </span>
                </div>
                <ShowFiles files={files} />
              </div>
            )}
            {/* {feedback.reply.length > 0 && (
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center gap-2">
                  <MessageSquareReply width={16} className="text-gray-400" />
                  <span className="font-semibold">Reply: </span>
                </div>
                <span
                  className="pl-6"
                  dangerouslySetInnerHTML={{
                    __html: message.reply[0].message ?? "N/A",
                  }}
                ></span>
              </div>
            )} */}
          </div>
          {/* {message.reply.length == 0 && <ReplyEmail messageId={message.id} />} */}
        </CardContent>
      </Card>
    </Section>
  );
}

function ShowFiles({ files }: { files: QuestionFile[] }) {
  return (
    <>
      {files.map((file) =>
        file.type === "image" ? (
          <ShowImage key={file.file} src={file.file} />
        ) : (
          <ShowVideo key={file.file} src={file.file} />
        )
      )}
    </>
  );
}
