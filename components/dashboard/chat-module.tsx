"use client";
import { useRef, useState } from "react";
import { Button } from "../ui/button";
import { ActionResponse, ChatProps, MessageData } from "@/types";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { addMessage } from "@/lib/actions/service";
import { toast } from "sonner";
import { Message as MessageProp } from "@/prisma/client";
import { cn, fileSize, uploadToR2 } from "@/lib/utils";

export default function ChatModule(props: ChatProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [message, setMessage] = useState<MessageData>({
    estimateRequestId: props.estimateRequestId,
    uploadEstimateId: props.uploadEstimateId,
    senderId: props.senderId,
    receiverId: props.receiverId,
    name: props.name,
    message: "",
    file: "",
    fileName: "",
    fileSize: "",
    mimeType: "",
  });

  const handleSendMessage = async () => {
    if (!message.message) {
      return;
    }

    setLoading(true);

    await sendMessage(message);

    setLoading(false);
  };

  async function handleFileUpload(event: any) {
    setLoading(true);
    const file: File | null | undefined = event.target.files[0];

    if (file) {
      // upload file to server
      const response: ActionResponse = await uploadToR2(file, "chat");

      if (response.success) {
        await sendMessage({
          ...message,
          file: response.link!,
          fileName: file.name,
          fileSize: String((file.size / 1024).toFixed(2)),
          mimeType: file.type,
        });
      } else {
        toast.error(response.message);
      }
    }

    setLoading(false);
  }

  async function sendMessage(data: MessageData) {
    const response: ActionResponse = await addMessage(data, props.sender);
    if (response.success) {
      setMessage({
        ...message,
        message: "",
        file: "",
        fileName: "",
        mimeType: "",
      });
    } else {
      toast.error(response.message);
    }
  }

  return (
    <div className="flex flex-col flex-auto h-full relative">
      <div className="flex flex-col flex-auto flex-shrink-0 rounded-2xl bg-gray-100 h-full p-4">
        <div className="flex flex-col h-full overflow-x-auto mb-4 ">
          {!props.isAdmin && (
            <div className="flex flex-row items-center h-16 rounded-xl bg-white w-full px-4">
              <div className="">
                <label
                  htmlFor="file"
                  className="flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                    ></path>
                  </svg>
                </label>
                <input
                  id="file"
                  type="file"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
              <div className="flex-grow ml-4">
                <div className="relative w-full">
                  <input
                    type="text"
                    className="flex w-full border rounded-xl focus:outline-none focus:border-indigo-300 pl-4 h-10"
                    value={message.message!}
                    onChange={(e) =>
                      setMessage((state) => ({
                        ...state,
                        message: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSendMessage();
                      }
                    }}
                  />
                </div>
              </div>

              <div className="ml-4">
                <Button
                  variant="theme-blue"
                  className="h-9 flex items-center justify-center rounded-xl text-white flex-shrink-0"
                  onClick={handleSendMessage}
                >
                  <span>Send</span>
                  <span className="ml-2">
                    <svg
                      className="w-4 h-4 transform rotate-45 -mt-px"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      ></path>
                    </svg>
                  </span>
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-col h-full mt-3">
            <div className="grid grid-cols-12 gap-y-4 md:gap-y-2">
              {props.messages.map((item: MessageProp) => (
                <Message key={item.id} message={item} userId={props.userId} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Message({
  message,
  userId,
}: {
  message: MessageProp;
  userId: string;
}) {
  return message.senderId != userId ? (
    <div className="col-start-1 col-end-13 md:col-end-8 p-0 md:p-3 rounded-lg w-full">
      {/* <div className="flex flex-col gap-1 md:gap-0 md:flex-row md:items-center"> */}
      <div className="flex flex-row items-center">
        <div className="hidden md:flex items-center justify-center h-8 w-8 md:h-10 md:w-10 rounded-full bg-indigo-200 flex-shrink-0 text-sm">
          {message.name
            .split(" ")
            .map((item) => item[0])
            .join("")}
        </div>
        <ShowMessage message={message} className="ml-0 md:ml-3 bg-indigo-100" />
      </div>
    </div>
  ) : (
    <div className="col-start-1 md:col-start-5 col-end-13 p-0 md:p-3 rounded-lg">
      {/* <div className="flex flex-col items-end md:items-center md:justify-start md:flex-row-reverse gap-1 md:gap-0"> */}
      <div className="flex items-center justify-start flex-row-reverse">
        <div className="hidden md:flex items-center justify-center h-8 w-8 md:h-10 md:w-10 rounded-full bg-[#b3e2ab] flex-shrink-0 text-sm">
          {message.name
            .split(" ")
            .map((item) => item[0])
            .join("")}
        </div>
        <ShowMessage message={message} className="ml-0 md:mr-3 bg-[#d9fdd3]" />
      </div>
    </div>
  );
}

function ShowMessage({
  message,
  className,
}: {
  message: MessageProp;
  className?: string;
}) {
  const downloadFile = (fileUrl: string, name: string) => {
    // Create a temporary <a> element
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = name;

    // Append the <a> to the body (required for Firefox)
    document.body.appendChild(link);

    // Trigger the click event on the <a> to start the download
    link.click();

    // Remove the <a> from the DOM
    document.body.removeChild(link);
  };

  return (
    <div
      className={cn("relative text-sm py-2 px-4 shadow rounded-xl", className)}
    >
      {message.message == "" ? (
        <div className="flex flex-wrap items-start bg-gray-50 dark:bg-gray-600 p-2 rounded-xl">
          <div className="me-2 space-y-1">
            <span>{message.fileName}</span>
            <span className="flex text-xs font-normal text-gray-500 dark:text-gray-400 gap-2">
              {fileSize(message.fileSize!)}
              {/* <svg
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="self-center"
                width="3"
                height="4"
                viewBox="0 0 3 4"
                fill="none"
              >
                <circle cx="1.5" cy="2" r="1.5" fill="#6B7280" />
              </svg>
              PDF */}
            </span>
          </div>
          <div className="inline-flex self-center items-center">
            <button
              className="inline-flex self-center items-center p-2 text-sm font-medium text-center text-gray-900 bg-gray-50 rounded-lg hover:bg-gray-100 focus:ring-4 focus:outline-none dark:text-white focus:ring-gray-50 dark:bg-gray-600 dark:hover:bg-gray-500 dark:focus:ring-gray-600"
              type="button"
              onClick={() => downloadFile(message.file!, message.fileName!)}
            >
              <svg
                className="w-4 h-4 text-gray-900 dark:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M14.707 7.793a1 1 0 0 0-1.414 0L11 10.086V1.5a1 1 0 0 0-2 0v8.586L6.707 7.793a1 1 0 1 0-1.414 1.414l4 4a1 1 0 0 0 1.416 0l4-4a1 1 0 0 0-.002-1.414Z" />
                <path d="M18 12h-2.55l-2.975 2.975a3.5 3.5 0 0 1-4.95 0L4.55 12H2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Zm-3 5a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <p>{message.message}</p>
      )}
      <small className="text-[11px] text-[#7e937b] flex items-center justify-end">
        {new Date(message.createdAt).toLocaleString("en-US", {
          year: "numeric",
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </small>
    </div>
  );
}
