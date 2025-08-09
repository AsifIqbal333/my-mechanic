"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { getServiceName } from "@/lib/utils";
import { Question, Service, Option, Prisma } from "@/prisma/client";
import { CircleHelp, CircleX, FilePenLine } from "lucide-react";
import { Button } from "../ui/button";
import { useState } from "react";
import ServiceQuestionDialog from "../website/service-question-dialog";
import { ActionResponse } from "@/types";
import { toast } from "sonner";
import { deleteServiceQuestion } from "@/lib/actions/admin";

type pageProps = Prisma.ServiceGetPayload<{
  include: {
    questions: {
      include: {
        options: true;
      };
    };
  };
}>;

export default function ServiceQuestions({ service }: { service: pageProps }) {
  const [openDialoge, setOpenDialoge] = useState(false);
  const [questionId, setQuestionId] = useState<string | null>(null);

  async function handleDeleteService(questionId: string) {
    //  confirm from user
    if (
      window.confirm(
        `Are you sure you want to delete the question? This action cannot be undone.`
      )
    ) {
      const response: ActionResponse = await deleteServiceQuestion(
        questionId,
        service.id
      );
      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    }
  }

  return (
    <div className="mt-5">
      <div className="flex justify-end mb-4">
        <Button
          variant="theme-blue"
          size="sm"
          className="h-8 flex items-center gap-0.5 md:gap-2"
          onClick={() => setOpenDialoge(true)}
        >
          <span>Add New</span>
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-semibold text-black">Type</TableHead>
              <TableHead className="font-semibold text-black">
                Question
              </TableHead>
              {/* <TableHead className="font-semibold text-black">Order</TableHead> */}
              <TableHead className="font-semibold text-black">
                Can Skip
              </TableHead>
              <TableHead className="font-semibold text-black">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {service.questions.length > 0 ? (
              service.questions.map((question) => (
                <TableRow key={question.id}>
                  <TableCell className="font-medium">
                    {question.answerType}
                  </TableCell>
                  <TableCell className="font-medium">{question.text}</TableCell>
                  <TableCell className="font-medium">
                    {question.required ? "No" : "Yes"}
                  </TableCell>
                  {/* <TableCell>
                  {/* <TableCell className="font-medium">
                    {question.order}
                  </TableCell> */}
                  {/* <TableCell>
                <Switch
                    checked={service.active}
                    onCheckedChange={(value) =>
                      handleStatusChange(service, value)
                    }
                  />
                </TableCell> */}
                  <TableCell className="flex items-center gap-3">
                    <FilePenLine
                      width={18}
                      className="text-blue-400 cursor-pointer"
                      onClick={() => {
                        setQuestionId(question.id);
                        setOpenDialoge(true);
                      }}
                    />
                    <CircleX
                      width={18}
                      className="text-red-400 cursor-pointer"
                      onClick={() => handleDeleteService(question.id)}
                    />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No question
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {openDialoge && (
        <ServiceQuestionDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
            setQuestionId(null);
          }}
          service={service}
          questionId={questionId}
        />
      )}
    </div>
  );
}
