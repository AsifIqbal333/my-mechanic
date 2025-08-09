"use client";
import React, { useRef, useState } from "react";
import { Button } from "../ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ActionResponse,
  EstimateAnswerWithQuestion,
  EstimateRequestWithRelation,
  AnswerQueryData,
  RequestEstimateQuery,
} from "@/types";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { loadingState } from "@/atoms/loading";
import { useRecoilState } from "recoil";
import {
  createCustomAnswerQuery,
  createRequestEstimateQuery,
} from "@/lib/actions/service";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { answerTypes } from "@/data";
import { CirclePlus, CircleX } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { uploadToR2 } from "@/lib/utils";

export default function QueryRequest({
  estiamteRequest,
  mechanicId,
}: {
  estiamteRequest: EstimateRequestWithRelation;
  mechanicId: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [data, setData] = useState<RequestEstimateQuery>({
    mechanicId,
    estimateRequestId: "",
    estimateRequestAnswerId: "",
    answerType: "",
    query: "",
  });
  const [type, setType] = useState<"question" | "custom">();
  const [question, setQuestion] = useState<AnswerQueryData>({
    mechanicId,
    estimateRequestId: "",
    heading: "",
    text: "",
    answerType: "",
    examples: [],
    options: [],
    label: "",
    placeholder: "",
    allowFile: false,
    query: "",
  });

  const fileRef = useRef<HTMLInputElement>(null);
  const [includeFile, setIncludeFile] = useState(false);

  const handleQuestionSelect = (id: string) => {
    if (id === "custom") {
      setType("custom");
    } else {
      setType("question");
      const answer: EstimateAnswerWithQuestion =
        estiamteRequest.estimateRequestAnswers.find(
          (item: EstimateAnswerWithQuestion) => item.id === id
        );

      setData({
        ...data,
        estimateRequestId: answer.estimateRequestId,
        estimateRequestAnswerId: id,
        answerType: answer.question.answerType,
      });
    }
  };

  // upload file to server
  async function handleUploadFile(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const type = file.type.split("/")[0];

    setLoading(true);

    // upload file to server
    const response: ActionResponse = await uploadToR2(file, "query");

    if (response.success) {
      setQuestion({
        ...question,
        examples: [
          ...question.examples,
          {
            type,
            file: response.link!,
          },
        ],
      });
    } else {
      toast.error(response.message);
    }

    // @ts-ignore
    fileRef.current.value = "";
    setLoading(false);
  }

  // delete file from example files list
  function deleteExampleFile(index: number) {
    setQuestion({
      ...question,
      examples: question.examples.filter((_, i) => i !== index),
    });
  }

  const handleQueryRequestSubmit = async () => {
    if (
      type === "question" &&
      (data.query === "" || data.estimateRequestAnswerId === "")
    ) {
      toast.error("Please select question and provide query.");
      return;
    }

    setLoading(true);

    if (type === "question") {
      const resposne: ActionResponse = await createRequestEstimateQuery(data);
      if (resposne.success) {
        toast.success(
          "Request to provide aditional information regarding the request is sent to the customer."
        );
        resetStates();
      } else {
        toast.error(resposne.message);
      }
    } else {
      // create answer query for custom question
      const resposne: ActionResponse = await createCustomAnswerQuery({
        ...question,
        estimateRequestId: estiamteRequest.id,
        heading: estiamteRequest.service.name,
      });
      if (resposne.success) {
        toast.success(
          "Request to provide aditional information regarding the request is sent to the customer."
        );
        resetStates();
      } else {
        toast.error(resposne.message);
      }
    }

    setLoading(false);
  };

  function resetStates() {
    setData({
      mechanicId,
      estimateRequestId: "",
      estimateRequestAnswerId: "",
      answerType: "",
      query: "",
    });
    setQuestion({
      mechanicId,
      estimateRequestId: "",
      heading: "",
      text: "",
      answerType: "",
      examples: [],
      options: [],
      label: "",
      placeholder: "",
      allowFile: false,
      query: "",
    });

    setType("question");
    setOpen(false);
  }

  return (
    <>
      <Button
        variant="theme-blue"
        size="xs"
        className="text-xs"
        onClick={() => setOpen(true)}
      >
        Request more info
      </Button>

      <AlertDialog open={open}>
        <AlertDialogContent className="max-w-3xl overflow-scroll max-h-[96vh]">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Request for additional information
            </AlertDialogTitle>
            <AlertDialogDescription>
              Please select question you want to request for change. Also
              provide a description why you want to answer change. This will be
              shown in email containing the link for change answer also will be
              shown when user will open the link for change the answer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Select onValueChange={handleQuestionSelect}>
            <Label>Select Question</Label>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Please select question" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Questions</SelectLabel>
                {estiamteRequest.estimateRequestAnswers.map(
                  (item: EstimateAnswerWithQuestion) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.question.text}
                    </SelectItem>
                  )
                )}
                <SelectItem value="custom">Custom Question</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {type === "custom" && (
            <div className="space-y-2">
              {/* question text */}
              <div className="w-full">
                <Label htmlFor="text">Question Text</Label>
                <Input
                  id="text"
                  type="text"
                  value={question.text}
                  onChange={(e) =>
                    setQuestion({ ...question, text: e.target.value })
                  }
                />
              </div>

              {/* show examle */}
              <div className="w-full flex items-center gap-5">
                <Label htmlFor="">Show Examples</Label>
                <RadioGroup
                  className="flex items-center gap-3"
                  onValueChange={(value) => {
                    setIncludeFile(value === "yes");
                  }}
                  defaultValue={includeFile ? "yes" : "no"}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id={`include-file-no`} />
                    <Label htmlFor={`include-file-no`}>No</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id={`include-file-yes`} />
                    <Label htmlFor={`include-file-yes`}>Yes</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* answer type */}
              <div className="w-full">
                <Label htmlFor="">Answer Type</Label>
                <Select
                  value={question.answerType}
                  onValueChange={(value) =>
                    setQuestion({ ...question, answerType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Answer Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {answerTypes.map((answerType) => (
                      <SelectItem key={answerType.key} value={answerType.key}>
                        {answerType.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* question options */}
              {(question.answerType === "multiple" ||
                question.answerType === "choose-one" ||
                question.answerType === "supplementary-services") && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-base">
                      Question Options
                    </h3>
                    <CirclePlus
                      width={18}
                      className="text-blue-400 cursor-pointer"
                      onClick={() => {
                        setQuestion({
                          ...question,
                          options: [
                            ...question.options,
                            {
                              id: (Math.random() + 1).toString(36).substring(2),
                              label: "",
                              value: "",
                              explanation: "",
                            },
                          ],
                        });
                      }}
                    />
                  </div>

                  {question.options.map((option, index) => (
                    <div className="w-full border-b pb-3" key={index}>
                      <Label htmlFor={`option-${index}`}>
                        Option {index + 1}
                      </Label>
                      <div className="flex items-center gap-3">
                        <Input
                          id={`option-${index}`}
                          type="text"
                          value={option.value}
                          onChange={(e) =>
                            setQuestion({
                              ...question,
                              options: question.options.map((item, i) =>
                                i === index
                                  ? { ...item, value: e.target.value }
                                  : item
                              ),
                            })
                          }
                        />
                        <CircleX
                          width={18}
                          className="text-red-400 cursor-pointer"
                          onClick={() => {
                            setQuestion({
                              ...question,
                              options: question.options.filter(
                                (_, i) => i !== index
                              ),
                            });
                          }}
                        />
                      </div>
                      {question.answerType === "multiple" && (
                        <div className="flex items-center space-x-2 mt-2">
                          <Checkbox
                            id={`allow-files-${index}`}
                            checked={option.allowFile}
                            onCheckedChange={() => {
                              setQuestion({
                                ...question,
                                options: question.options.map((item, i) =>
                                  i === index
                                    ? { ...item, allowFile: !item.allowFile }
                                    : item
                                ),
                              });
                            }}
                          />
                          <label
                            htmlFor={`allow-files-${index}`}
                            className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            Allow files to upload
                          </label>
                        </div>
                      )}

                      {question.answerType === "supplementary-services" && (
                        <div className="w-full mt-2">
                          <Label htmlFor={`explanation-${index}`}>
                            Explanation
                          </Label>
                          <Input
                            id={`explanation-${index}`}
                            type="text"
                            value={option.explanation}
                            onChange={(e) =>
                              setQuestion({
                                ...question,
                                options: question.options.map((item, i) =>
                                  i === index
                                    ? { ...item, explanation: e.target.value }
                                    : item
                                ),
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}

              {(question.answerType === "image" ||
                question.answerType === "video" ||
                includeFile) && (
                <>
                  <h3 className="font-semibold text-base capitalize">
                    Example {includeFile ? "image" : question.answerType + "s"}
                  </h3>
                  <Input
                    type="file"
                    ref={fileRef}
                    onChange={handleUploadFile}
                  />
                  {question.examples.map((example, index) => (
                    <div className="flex items-center gap-3 mt-2" key={index}>
                      <a
                        href={example.file}
                        className="flex-1 text-blue-400 text-sm"
                        target="_blank"
                      >
                        {example.file}
                      </a>
                      <CircleX
                        width={18}
                        className="text-red-400 cursor-pointer"
                        onClick={() => deleteExampleFile(index)}
                      />
                    </div>
                  ))}
                </>
              )}

              {(question.answerType === "input-number" ||
                question.answerType === "input-text" ||
                question.answerType === "textarea") && (
                <>
                  <div className="w-full">
                    <Label htmlFor="heading">Label Text</Label>
                    <Input
                      id="heading"
                      type="text"
                      value={question.label}
                      onChange={(e) =>
                        setQuestion({ ...question, label: e.target.value })
                      }
                    />
                  </div>
                  <div className="w-full">
                    <Label htmlFor="heading">PlaceHolder Text</Label>
                    <Input
                      id="heading"
                      type="text"
                      value={question.placeholder}
                      onChange={(e) =>
                        setQuestion({
                          ...question,
                          placeholder: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <Checkbox
                      id={`allow-files-question`}
                      checked={question.allowFile}
                      onCheckedChange={() => {
                        setQuestion({
                          ...question,
                          allowFile: !question.allowFile,
                        });
                      }}
                    />
                    <label
                      htmlFor={`allow-files-question`}
                      className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Allow files to upload
                    </label>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="grid w-full gap-1.5 mt-2">
            <Label htmlFor="message" className="mb-2">
              Your message
            </Label>
            <Textarea
              placeholder="Please explain to customer why you need for this question."
              id="message"
              value={data.query}
              onChange={(e) => {
                setData({ ...data, query: e.target.value });
                setQuestion({ ...question, query: e.target.value });
              }}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={resetStates}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleQueryRequestSubmit}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
