"uce client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Option } from "@/types";

export default function Question({
  question,
  options,
  className,
  returnStep,
  showComment = true,
  action,
  defaultValues,
}: {
  question: string;
  options: Option[];
  className?: string;
  returnStep?: () => void;
  action?: (values: any) => void;
  showComment?: boolean;
  defaultValues?: string[];
}) {
  /**
   * Below steps are for getting comment value from default values for editing (Start)
   */

  const valuesInOptions = options.map((option: Option) => option.value);
  const commentValue = defaultValues?.find(
    (value: string) => !valuesInOptions.includes(value)
  );
  // End

  const [showInput, setShowInput] = useState(commentValue ? true : false);
  const [comment, setComment] = useState(commentValue ?? "");

  const [answer, setAnswer] = useState<string[]>(() => {
    if (defaultValues && defaultValues.length > 0) {
      return defaultValues;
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

    // returnStep();
    action && action(values);
  };
  return (
    <>
      <div className={cn("mt-5 flex flex-col gap-5", className)}>
        <h3 className="text-black text-base font-semibold">{question}</h3>
        {options.map((option: Option) => (
          <div key={option.key} className="flex items-center space-x-2">
            <Checkbox
              id={option.key}
              value={option.value}
              checked={answer.includes(option.value)}
              onCheckedChange={() => handleChange(option.value)}
            />
            <label
              htmlFor={option.key}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {option.value}
            </label>
          </div>
        ))}

        {showComment && (
          <>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="comment"
                onCheckedChange={() => setShowInput((state) => !state)}
                checked={showInput}
              />
              <label
                htmlFor="comment"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Comment
              </label>
            </div>
            {showInput && (
              <div className="flex items-center space-x-2">
                <Input
                  type="text"
                  placeholder="Type your query here."
                  value={comment}
                  onChange={(e: any) => setComment(e.target.value)}
                />
              </div>
            )}
          </>
        )}
      </div>

      <Button variant="theme-blue" onClick={handleNext} className="mt-5">
        Continue
      </Button>
    </>
  );
}
