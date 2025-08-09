"uce client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Option } from "@/prisma/client";
import { Textarea } from "../ui/textarea";
import { QuestionFile, ServiceDefaultValue } from "@/types";
import UploadFiles from "./upload-files";

export default function Question({
  question,
  options,
  className,
  showComment = true,
  action,
  defaultValues,
  btnText,
}: {
  question: string;
  options: Option[];
  className?: string;
  action?: (values: any) => void;
  showComment?: boolean;
  defaultValues?: ServiceDefaultValue;
  btnText?: string;
}) {
  /**
   * Below steps are for getting comment value from default values for editing (Start)
   */

  const valuesInOptions = options.map((option: Option) => option.value);
  const commentValue = defaultValues?.answer?.find(
    (value: string) => !valuesInOptions.includes(value)
  );

  const [files, setFiles] = useState<QuestionFile[]>(
    defaultValues?.files ?? []
  );
  const [showInput, setShowInput] = useState(commentValue ? true : false);
  const [fileAllowed, setFileAllowed] = useState(
    files.length > 0 ? true : false
  );
  const [comment, setComment] = useState(commentValue ?? "");

  const [answer, setAnswer] = useState<string[]>(() => {
    if (defaultValues && defaultValues.answer.length > 0) {
      return defaultValues.answer;
    }
    return [];
  });

  const handleChange = (value: string) => {
    if (answer.includes(value)) {
      setAnswer(answer.filter((id: string) => id !== value));
    } else {
      setAnswer([...answer, value]);
    }
  };

  const handleNext = () => {
    if (answer.length === 0 && !comment) {
      alert("Please select at least one option");
      return;
    }

    let values = [];
    if (comment && showInput && !answer.includes(comment)) {
      values = [...answer, comment];
    } else {
      values = answer;
    }

    const choices = {
      answer: values,
      files: files,
    };

    action && action(choices);
  };

  return (
    <>
      <div className={cn("mt-5 flex flex-col", className)}>
        <h3 className="text-black text-base font-semibold mb-5">{question}</h3>
        {options.map((option: Option, index: number) => (
          <div key={option.id} className="flex items-center space-x-2 mb-5">
            {option.value.toLowerCase() !== "comment" ? (
              <>
                <Checkbox
                  id={option.value.replaceAll(" ", "-")}
                  value={option.value}
                  checked={answer.includes(option.value)}
                  onCheckedChange={() => handleChange(option.value)}
                />
                <label
                  htmlFor={option.value.replaceAll(" ", "-")}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {option.value}
                </label>
              </>
            ) : (
              <>
                <Checkbox
                  id="comment"
                  onCheckedChange={() => {
                    setShowInput((state) => !state);

                    if (option.allowFile) {
                      setFileAllowed(true);
                    }
                  }}
                  checked={showInput}
                />
                <label
                  htmlFor="comment"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Comment
                </label>
              </>
            )}
          </div>
        ))}

        {showInput && (
          <>
            <div className="flex items-center space-x-2 mb-5">
              <Textarea
                // type="text"
                placeholder="Type your query here."
                value={comment}
                onChange={(e: any) => setComment(e.target.value)}
              />
            </div>
            {fileAllowed && (
              <UploadFiles
                defaultValues={files}
                successCallback={(items: QuestionFile[]) => setFiles(items)}
                folder="question"
              />
            )}
          </>
        )}
      </div>

      <Button variant="theme-blue" onClick={handleNext} className="mt-5">
        {btnText ?? "Continue"}
      </Button>
    </>
  );
}
