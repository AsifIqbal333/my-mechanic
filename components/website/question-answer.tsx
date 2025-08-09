"uce client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Label } from "../ui/label";
import { toast } from "sonner";
import { Option } from "@/prisma/client";
import { ServiceDefaultValue } from "@/types";

interface OptionWithExpand extends Option {
  expand: boolean;
}
export default function QuestionAnswer({
  question,
  options,
  className,
  required = false,
  answerRequired = false,
  action,
  defaultValues,
  btnText,
}: {
  question: string;
  options: Option[];
  className?: string;
  required?: boolean;
  answerRequired?: boolean;
  action?: (values: any) => void;
  defaultValues?: ServiceDefaultValue;
  btnText?: string;
}) {
  const [answer, setAnswer] = useState<any>(() => {
    if (defaultValues && defaultValues.answer.length > 0) {
      return defaultValues.answer;
    }
    return [];
  });

  const [services, setServices] = useState<OptionWithExpand[]>(() => {
    return options?.map((option: Option) => {
      return {
        ...option,
        expand: false,
      };
    });
  });

  const handleChange = (key: string, value: string) => {
    if (answer.includes(value)) {
      setAnswer(answer.filter((id: string) => id !== value));
    } else {
      setAnswer([...answer, value]);
    }
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setAnswer(services.map((service) => service.value));
      expandService("", "all", true);
    } else {
      setAnswer([]);
      expandService("", "all", false);
    }
  };

  const expandService = (key?: string, type?: string, state?: boolean) => {
    setServices(
      services.map((item: OptionWithExpand) => {
        if (type === "all") {
          return { ...item, expand: state ?? !item.expand };
        } else {
          if (item.id === key) {
            return { ...item, expand: state ?? !item.expand };
          }
          return item;
        }
      })
    );
  };

  const handleNext = async () => {
    if (required && answer.length === 0) {
      alert("Please select at least one option");
      return;
    }

    action && action(answer);
  };

  return (
    <>
      <div className={cn("mt-5 flex flex-col gap-5 w-full", className)}>
        <h3 className="text-black text-base font-semibold text-center">
          {question}
        </h3>
        {services.map((option: OptionWithExpand, index: number) => (
          <>
            <div
              key={option.id}
              className="flex items-center justify-between w-full"
            >
              <div className="flex items-center space-x-2">
                <Checkbox
                  id={option.id}
                  value={option.value}
                  onCheckedChange={() => handleChange(option.id, option.value)}
                  checked={answer.includes(option.value)}
                />
                <label
                  htmlFor={option.id}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {option.value}
                </label>
              </div>
              <div className="">
                <span
                  className="text-xs text-theme-blue font-medium cursor-pointer"
                  onClick={() => expandService(option.id)}
                >
                  Why?
                </span>
              </div>
            </div>
            {option.expand && (
              <p className="text-[13px] text-gray-500">{option?.explanation}</p>
            )}
          </>
        ))}
        <div className="flex items-center space-x-2">
          <Checkbox
            id={"all"}
            value={"all"}
            onCheckedChange={toggleSelectAll}
            checked={services.length == answer.length}
          />
          <label
            htmlFor={"all"}
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Select all
          </label>
        </div>
      </div>

      <Button variant="theme-blue" onClick={handleNext} className="mt-8">
        {btnText ?? "Continue"}
      </Button>
    </>
  );
}
