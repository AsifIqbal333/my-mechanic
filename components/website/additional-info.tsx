"use client";
import {
  ActionResponse,
  QuestionOption,
  QuestionFile,
  QuestionWithOption,
} from "@/types";
import React, { useState } from "react";
import Heading from "./heading";
import Question from "./question";
import TwoOptions from "./two-options";
import EstimateUploader from "./estimate-uploader";
import QuestionAnswer from "./question-answer";
import UploadImage from "./upload-image";
import InputElement from "../forms/input-element";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { updateAdditionalInfoQuery } from "@/lib/actions/mechanic";
import { toast } from "sonner";

interface CustomQuestion {
  heading: string;
  text: string;
  answerType: string;
  options: QuestionOption[];
  examples: QuestionFile[] | [];
  label: string;
  placeholder: string;
  allowFile: boolean;
}
export default function AdditionalInfo({
  query,
  emails,
  searchParams,
}: {
  query: any;
  emails: string;
  searchParams: "question" | "custom";
}) {
  const [currentQuestion, setCurrentQuestion] = useState<
    QuestionWithOption | CustomQuestion
  >(() => {
    if (searchParams === "question") {
      return query.estimateRequestAnswer.question as QuestionWithOption;
    } else {
      const options = JSON.parse(query.options).map((option: any) => {
        return {
          id: option.id,
          label: option.label,
          value: option.value,
          explanation: option.explanation,
          allowFile: option.allowFile,
        };
      });

      return {
        heading: query.heading,
        text: query.text,
        answerType: query.answerType,
        options: options,
        examples: query.examples,
        label: query.label,
        placeholder: query.placeholder,
        allowFile: query.allowFile,
      };
    }
  });

  // console.log(currentQuestion);

  const [isAnswer, setIsAnswer] = useState(() => {
    if (query.answer || query.answers) {
      return true;
    }

    return false;
  });
  const [loading, setLoading] = useRecoilState(loadingState);

  const route = useRouter();

  // Handle answer submission and move to the next question
  const handleAnswer = async (item: any) => {
    setLoading(true);

    const data = {
      id: query.id,
      estimateRequestId:
        searchParams === "question"
          ? query.estimateRequestAnswer.estimateRequestId
          : query.estimateRequestId,
      answer: typeof item.answer === "string" ? item.answer : "",
      answers: Array.isArray(item.answer)
        ? JSON.stringify(item.answer)
        : JSON.stringify([]),
      files: JSON.stringify(item.files),
      comment: item.comment,
    };

    const response: ActionResponse = await updateAdditionalInfoQuery(data);
    if (response.success) {
      toast.success(
        "Thank you for providing additional information for query."
      );
      setIsAnswer(true);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  return !isAnswer ? (
    <div className="flex flex-col items-center px-3 pb-5 mt-5">
      <Heading
        title={currentQuestion.heading!}
        className="text-theme-blue md:text-2xl lg:text-2xl"
      />
      {currentQuestion.answerType === "multiple" && (
        <Question
          key={currentQuestion.id}
          question={currentQuestion.text}
          options={
            currentQuestion.options.length > 0 ? currentQuestion.options : []
          }
          action={(values: any) => {
            handleAnswer({
              answer: values,
              files: [],
            });
          }}
          defaultValues={{ answer: [], files: [], comment: "" }}
          btnText="Submit"
        />
      )}

      {currentQuestion.answerType === "choose-one" && (
        <TwoOptions
          key={currentQuestion.id}
          title={currentQuestion.text}
          firstOption={currentQuestion.options[0].value}
          secondOption={currentQuestion.options[1].value}
          value=""
          action={(value: string) => {
            handleAnswer({
              answer: value,
              files: [],
            });
          }}
        />
      )}

      {currentQuestion.answerType === "upload-estimate" && (
        <EstimateUploader
          key={currentQuestion.id}
          heading={currentQuestion.text}
          returnStep={() => {}}
          successAction={(image: string, comment: string) => {
            handleAnswer({
              answer: image,
              comment,
              files: [],
            });
          }}
          oldImage={""}
          oldComment={""}
          emails={emails}
          btnText="Submit"
        />
      )}

      {currentQuestion.answerType === "supplementary-services" && (
        <QuestionAnswer
          key={currentQuestion.id}
          question={currentQuestion.text}
          options={
            currentQuestion.options.length > 0 ? currentQuestion.options : []
          }
          answerRequired={true}
          defaultValues={{ answer: [], files: [], comment: "" }}
          action={(values: string[]) => {
            handleAnswer({
              answer: values,
              files: [],
            });
          }}
          btnText="Submit"
          className="max-w-xl"
        />
      )}

      {currentQuestion.answerType === "image" && (
        <UploadImage
          key={currentQuestion.id}
          heading={currentQuestion.text}
          helpText={currentQuestion.description!}
          defaultImages={
            currentQuestion.examples
              ? JSON.parse(currentQuestion.examples)?.map(
                  (item: QuestionFile) => {
                    if (item.type === "image") {
                      return item.file;
                    }
                  }
                )
              : []
          }
          successAction={(image: string) => {
            handleAnswer({
              answer: image,
              files: [],
            });
          }}
          oldImage={""}
          className="shadow-none"
        />
      )}

      {currentQuestion.answerType === "video" && (
        <UploadImage
          key={currentQuestion.id}
          heading={currentQuestion.text}
          helpText={currentQuestion.description!}
          successAction={(video: string) => {
            handleAnswer({
              answer: video,
              files: [],
            });
          }}
          type="video"
          oldVideo={""}
          className="shadow-none"
        />
      )}

      {(currentQuestion.answerType === "input-text" ||
        currentQuestion.answerType === "input-number" ||
        currentQuestion.answerType === "textarea") && (
        <>
          <InputElement
            key={currentQuestion.id}
            defaultValues={{ answer: [], files: [], comment: "" }}
            successAction={(value: string, files: QuestionFile[]) => {
              handleAnswer({
                answer: value,
                files,
              });
            }}
            type={
              currentQuestion.answerType === "input-text"
                ? "text"
                : currentQuestion.answerType === "input-number"
                ? "number"
                : "textarea"
            }
            label={currentQuestion.label}
            placeholder={currentQuestion.placeholder!}
            className="mt-5 max-w-xl"
            allowFile={currentQuestion.allowFile}
            btnText="Submit"
          />
        </>
      )}
    </div>
  ) : (
    <div className="flex flex-col items-center pt-5 pb-8 max-w-5xl mx-auto">
      <p className="mb-5 text-lg">Answer submitted successfully.</p>
      <Button variant="theme-blue" onClick={() => route.push("/")}>
        Return to Homepage
      </Button>
    </div>
  );
}
