"uce client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Label } from "../ui/label";

export default function QuestionInput({
  question,
  className,
  action,
  defaultValue,
}: {
  question: string;
  className?: string;
  action?: (value: any) => void;
  defaultValue?: string;
}) {
  const [answer, setAnswer] = useState(defaultValue ?? "");

  const handleNext = () => {
    if (!answer) {
      alert("Please give a valid answer");
      return;
    }

    // returnStep();
    action && action(answer);
  };

  return (
    <>
      <div className={cn("mt-5 flex flex-col gap-5", className)}>
        <h3 className="text-black text-base font-semibold mb-4">{question}</h3>
        <Input
          placeholder="Type your answer"
          defaultValue={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="w-full"
        />
      </div>

      <Button variant="theme-blue" onClick={handleNext} className="mt-5">
        Continue
      </Button>
    </>
  );
}
