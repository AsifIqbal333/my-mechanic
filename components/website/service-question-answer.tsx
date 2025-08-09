"use client";

import { useEffect, useState } from "react";
import Heading from "./heading";
import Question from "./question";
import EstimateUploader from "./estimate-uploader";
import { Button } from "@/components/ui/button";
import TwoOptions from "./two-options";
import InputElement from "../forms/input-element";
import Finalize from "./finalize";
import { useRecoilState } from "recoil";
import { serviceState } from "@/atoms/service";
import BackButton from "@/components/back-button";
import NextButton from "@/components/next-button";
import VehicleInformation from "./vehicle-information";
import { vehicleState } from "@/atoms/vehicle";
import QuestionAnswer from "./question-answer";
import ServiceSiteInfo from "@/components/forms/service-site-info";
import { Option, Question as PrismaQuestion, Service } from "@/prisma/client";
import {
  QuestionFile,
  QuestionWithOption,
  ServiceDefaultValue,
  ServiceWithQuestion,
} from "@/types";
import UploadImage from "./upload-image";
import UploadFiles from "./upload-files";

interface PageProps {
  service: ServiceWithQuestion;
  setBaseStep: React.Dispatch<React.SetStateAction<string>>;
  setVehicleStep: React.Dispatch<React.SetStateAction<string>>;
  emails: string;
}

export default function ServiceQuestionAnswer({
  service: data,
  setBaseStep,
  setVehicleStep,
  emails,
}: PageProps) {
  const [step, setStep] = useState("questions");
  const [service, setService] = useRecoilState(serviceState);
  // const [vehicle] = useRecoilState(vehicleState);
  const [questions, setQuestions] = useState<QuestionWithOption[]>(
    data.questions
  );
  const [currentQuestion, setCurrentQuestion] =
    useState<QuestionWithOption | null>(null);
  const [questionHistory, setQuestionHistory] = useState<QuestionWithOption[]>(
    []
  );
  const [currentIndex, setCurrentIndex] = useState(0);

  // Initialize first question
  useEffect(() => {
    if (questions?.length > 0) {
      setCurrentQuestion(questions[currentIndex]);
    }
  }, [questions]);

  // useEffect(() => {
  //   console.log("Move to next question call");

  //   moveToNextQuestion();
  // }, [service.answers]);

  // Handle answer submission and move to the next question
  const handleAnswer = (answer: any) => {
    const updatedAnswers = {
      ...service.answers,
      [currentQuestion.id]: answer,
    };
    setService((state) => ({
      ...state,
      answers: updatedAnswers,
    }));

    // Add to question history
    setQuestionHistory([...questionHistory, currentQuestion]);

    // Find the next question
    moveToNextQuestion(updatedAnswers);
  };

  // Check if the next question is dependent on an answer
  const checkDependency = (
    question: QuestionWithOption,
    updatedAnswers: any
  ) => {
    if (question.type !== "dependent") return true; // No dependency
    const dependentValues = JSON.parse(question.dependentValues);
    // console.log(dependentValues);

    // @ts-ignore
    const dependentAnswer = updatedAnswers[question.dependent];

    const answer: string | string[] = dependentAnswer
      ? dependentAnswer.answer
      : "";

    if (question.dependentType === "equal") {
      return dependentValues[0] === answer;
    } else if (question.dependentType === "include") {
      // If dependentAnswer is an array, check if any value in answer is in dependentValues
      if (Array.isArray(answer)) {
        return dependentAnswer.some((answer: string[]) =>
          dependentValues.includes(answer)
        );
      }
      // If dependentAnswer is a string, check if it's included in dependentValues
      return dependentValues.includes(answer);
    }

    return false; // Default: No dependency
  };

  // move to next question
  const moveToNextQuestion = (updatedAnswers: any) => {
    if (step === "questions") {
      let nextIndex = currentIndex + 1;
      while (nextIndex < questions.length) {
        const nextQuestion = questions[nextIndex];
        const dependency = checkDependency(nextQuestion, updatedAnswers);

        // if dependency result is true mean to move next question, if false the move to further next question
        if (dependency) {
          setCurrentQuestion(nextQuestion);
          setCurrentIndex(nextIndex);
          break;
        }
        nextIndex++;
      }

      // If no more questions are available
      if (nextIndex >= questions.length) {
        setCurrentQuestion(null); // All questions answered
        setStep("mileage");
      }
    } else if (step === "mileage") {
      setStep("contact-info");
    }
  };

  // Move to the previous question
  const moveToPreviousQuestion = () => {
    if (step === "contact-info") {
      setStep("mileage");
    } else if (step === "mileage") {
      setStep("questions");
      setCurrentIndex(currentIndex);
      setCurrentQuestion(questions[currentIndex]);
    } else if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      setCurrentQuestion(questions[prevIndex]);
    } else if (currentIndex == 0) {
      if (data.type === "estimate-service") {
        setBaseStep("services");
      } else {
        setBaseStep("vehicle");
        setVehicleStep("verification");
      }
    }

    // if (currentIndex > 0) {
    //   const prevIndex = currentIndex - 1;
    //   setCurrentIndex(prevIndex);
    //   setCurrentQuestion(questions[prevIndex]);
    // }
  };

  // Determine if the next button should be disabled
  const isNextButtonDisabled = () => {
    // customer is at edge of anding process, this step is required or cusotmer is at finalaize step
    if (step === "contact-info" || step === "finalize") {
      return true;
    }

    // Disable if we are on the last question
    // if (currentIndex === questions.length - 1) {
    //   return true;
    // }

    // Disable if the question is required and hasn't been answered yet
    // @ts-ignore
    if (currentQuestion?.required && !service.answers[currentQuestion.id]) {
      return true;
    }

    return false;
  };

  // Determine if the back button should be disabled
  const isBackButtonDisabled = () => {
    if (step === "finalize") {
      return true;
    }
    return false;
    // if(step==="questions"){
    //   return currentIndex === 0;
    // }
  };

  const defaultValues: ServiceDefaultValue | undefined =
    // @ts-ignore
    service.answers[currentQuestion?.id];

  // console.log(currentQuestion);
  return (
    <div className="flex flex-col items-center px-3 pb-5">
      {!currentQuestion && (
        <Heading
          title={data.name}
          className="text-theme-blue md:text-2xl lg:text-2xl"
        />
      )}
      {step === "questions" && currentQuestion && (
        <>
          <Heading
            title={currentQuestion.heading!}
            className="text-theme-blue md:text-2xl lg:text-2xl"
          />
          {currentQuestion.answerType === "multiple" && (
            <Question
              key={currentQuestion.id}
              question={currentQuestion.text}
              options={
                currentQuestion.options.length > 0
                  ? currentQuestion.options
                  : []
              }
              action={(values: any) => {
                handleAnswer(values);
              }}
              defaultValues={
                defaultValues ?? { answer: [], files: [], comment: "" }
              }
            />
          )}

          {currentQuestion.answerType === "choose-one" && (
            <TwoOptions
              key={currentQuestion.id}
              title={currentQuestion.text}
              firstOption={currentQuestion.options[0].value}
              secondOption={currentQuestion.options[1].value}
              value={defaultValues ? defaultValues.answer : ""}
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
              returnStep={() => setStep("mileage")}
              successAction={(image: string, comment: string) => {
                handleAnswer({
                  answer: image,
                  comment,
                  files: [],
                });
              }}
              oldImage={defaultValues ? defaultValues.answer : ""}
              oldComment={defaultValues ? defaultValues.comment : ""}
              emails={emails}
            />
          )}

          {currentQuestion.answerType === "supplementary-services" && (
            <QuestionAnswer
              key={currentQuestion.id}
              question={currentQuestion.text}
              options={
                currentQuestion.options.length > 0
                  ? currentQuestion.options
                  : []
              }
              answerRequired={true}
              defaultValues={
                defaultValues ?? { answer: [], files: [], comment: "" }
              }
              action={(values: string[]) => {
                handleAnswer({
                  answer: values,
                  files: [],
                });
              }}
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
              oldImage={defaultValues ? defaultValues.answer : ""}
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
              oldVideo={defaultValues ? defaultValues.answer : ""}
              className="shadow-none"
            />
          )}

          {(currentQuestion.answerType === "input-text" ||
            currentQuestion.answerType === "input-number" ||
            currentQuestion.answerType === "textarea") && (
            <>
              <InputElement
                key={currentQuestion.id}
                defaultValues={
                  defaultValues ?? { answer: [], files: [], comment: "" }
                }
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
                className="mt-5"
                allowFile={currentQuestion.allowFile}
              />
            </>
          )}
        </>
      )}

      {step === "mileage" && (
        <>
          <InputElement
            key="c18kl6n6ga"
            defaultValues={{ answer: service.mileage, files: [], comment: "" }}
            successAction={(value: string, files: QuestionFile[]) => {
              setService((prev) => ({
                ...prev,
                mileage: value,
              }));

              setStep("contact-info");
            }}
            type="number"
            label="Approx. Mileage"
            placeholder="Please enter approx. mileage"
            className="mt-5"
          />
        </>
      )}

      {step === "contact-info" && (
        <>
          <ServiceSiteInfo
            className="shadow-none w-full"
            action={() => setStep("finalize")}
          />
        </>
      )}

      {step === "finalize" && (
        <Finalize
          editAction={() => setBaseStep("location")}
          className="shadow-none"
        />
      )}

      <div className="flex items-center justify-between mt-8 w-full">
        <BackButton
          onClick={moveToPreviousQuestion}
          disabled={isBackButtonDisabled()}
        />

        <NextButton
          onClick={() => moveToNextQuestion(service.answers)}
          disabled={isNextButtonDisabled()}
        />
      </div>
    </div>
  );
}
