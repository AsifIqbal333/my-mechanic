import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  answerTypes,
  dependentTypes,
  questionsTemplates,
  questionTypes,
  requirements,
} from "@/data";
import { CirclePlus, CircleX } from "lucide-react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import {
  ActionResponse,
  QuestionData,
  QuestionFile,
  QuestionOption,
} from "@/types";
import { uploadToR2 } from "@/lib/utils";
import { toast } from "sonner";
import { upsertServiceQuestions } from "@/lib/actions/admin";
import { Option, Prisma, Question, Service } from "@/prisma/client";

type serviceWihQuestions = Prisma.ServiceGetPayload<{
  include: {
    questions: {
      include: {
        options: true;
      };
    };
  };
}>;

interface PageProps {
  open: boolean;
  onClose: () => void;
  service: serviceWihQuestions;
  questionId?: string | null;
}

export default function ServiceQuestionDialog({
  open,
  onClose,
  service,
  questionId,
}: PageProps) {
  const question = service.questions.find((item) => item.id === questionId);
  const exampleFiles = question ? JSON.parse(question.examples!) : [];
  const [data, setData] = useState<QuestionData>(() => {
    const options: QuestionOption[] | undefined = question?.options.map(
      (option) => {
        return {
          id: option.id,
          label: option.label ?? "",
          value: option.value ?? "",
          explanation: option.explanation ?? "",
          allowFile: option.allowFile ?? false,
        };
      }
    );

    const examples: QuestionFile[] | [] = exampleFiles.map(
      (item: QuestionFile) => {
        return {
          type: item.type,
          file: item.file,
        };
      }
    );

    return {
      serviceId: service.id,
      questionId: questionId ?? "",
      heading: question && question.heading ? question.heading : service.name,
      description: question && question.description ? question.description : "",
      text: question && question.text ? question.text : "",
      answerType: question && question.answerType ? question.answerType : "",
      order: question && question.order ? question.order : 0,
      examples: examples,
      required: question ? question.required : true,
      active: question ? question.active : true,
      options: options ?? [],
      type: question && question.type ? question.type : "",
      dependent: question && question.dependent ? question.dependent : "",
      dependentValues: question ? JSON.parse(question.dependentValues!) : [],
      dependentType:
        question && question.dependentType ? question.dependentType : "",
      label: question && question.label ? question.label : "",
      placeholder: question && question.placeholder ? question.placeholder : "",
      allowFile: question && question.allowFile ? question.allowFile : false,
    };
  });

  const [dependentOptions, setDependentOptions] = useState<string[]>(() => {
    const options: string[] = [];
    if (question && question.dependent !== "") {
      service.questions
        .find((item) => item.id === question.dependent)
        ?.options.forEach((option: Option) => options.push(option.value));
    }

    return options;
  });
  const [loading, setLoading] = useRecoilState(loadingState);
  const fileRef = useRef<HTMLInputElement>(null);
  const [includeFile, setIncludeFile] = useState(
    exampleFiles.length > 0 ? true : false
  );

  // predifined template is selected, autofill text and other attributes
  function handleTemplateSelect(id: string) {
    const template = questionsTemplates.find((item) => item.id === id)!;
    setData({
      ...data,
      text: template.question,
      options: template.options,
      answerType: template.answerType,
    });
  }

  // new option is added to the list
  function addOption() {
    setData({
      ...data,
      options: [
        ...data.options,
        { id: "", label: "", value: "", explanation: "" },
      ],
    });
  }

  // delete option from the list
  function deleteOption(index: number) {
    setData({
      ...data,
      options: data.options.filter((_, i) => i !== index),
    });
  }

  // question type is dependent, so when question is selected arrange options for select question to select values
  function handleDependentOptions(questionId: string) {
    setData({ ...data, dependent: questionId });

    const question = service.questions.find(
      (item: Question) => item.id === questionId
    )!;

    const options: string[] = [];
    question.options.forEach((option: Option) => options.push(option.value));

    setDependentOptions(options);
  }

  // upload file to server
  async function handleUploadFile(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    const type = file.type.split("/")[0];

    setLoading(true);

    // upload file to server
    const response: ActionResponse = await uploadToR2(file, "service");

    if (response.success) {
      setData({
        ...data,
        examples: [
          ...data.examples,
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
    setData({
      ...data,
      examples: data.examples.filter((_, i) => i !== index),
    });
  }

  // handle form submission
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);

    const response: ActionResponse = await upsertServiceQuestions(data);

    if (response.success) {
      toast.success(
        `${data.questionId === "" ? "New" : ""} question successfully ${
          data.questionId === "" ? "created" : "updated"
        }`
      );
      setData({
        serviceId: service.id,
        questionId: questionId ?? "",
        heading: service.name,
        description: "",
        text: "",
        answerType: "",
        order: 0,
        examples: [],
        required: true,
        active: true,
        options: [],
        type: "",
        dependent: "",
        dependentValues: [],
        dependentType: "",
        label: "",
        placeholder: "",
        allowFile: false,
      });
      onClose();
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90%] overflow-y-scroll max-w-2xl gap-3">
        <DialogTitle>
          <p className="text-center text-xl !mb-3">
            {questionId ? "Update" : "New"} Question
          </p>
        </DialogTitle>
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* page heading */}
          <div className="w-full">
            <Label htmlFor="heading">Page Heading</Label>
            <Input
              id="heading"
              type="text"
              value={data.heading}
              onChange={(e) => setData({ ...data, heading: e.target.value })}
            />
          </div>

          {/* page description */}
          <div className="w-full">
            <Label htmlFor="description">Page Description</Label>
            <Input
              id="description"
              type="text"
              value={data.description}
              onChange={(e) =>
                setData({ ...data, description: e.target.value })
              }
            />
          </div>

          {/* question type */}
          <div className="w-full">
            <Label htmlFor="">Question Type</Label>
            <Select
              defaultValue={data.type}
              onValueChange={(type) => setData({ ...data, type })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Question Type" />
              </SelectTrigger>
              <SelectContent className="capitalize">
                {questionTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* question type is dependent so showing further options  */}
          {data.type === "dependent" && (
            <>
              {/* dependent question */}
              <div className="w-full">
                <Label htmlFor="">Dependent Question</Label>
                <Select
                  defaultValue={data.dependent}
                  onValueChange={handleDependentOptions}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Dependent Question" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* @ts-ignore */}
                    {service.questions.map((question: Question) => (
                      <SelectItem key={question.id} value={question.id}>
                        {question.text}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* dependent question type */}
              <div className="w-full">
                <Label htmlFor="">Dependent Type</Label>
                <Select
                  defaultValue={data.dependentType}
                  onValueChange={(type) =>
                    setData({ ...data, dependentType: type })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Dependent Type" />
                  </SelectTrigger>
                  <SelectContent className="capitalize">
                    {dependentTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* select dependent values */}
              <div className="w-full">
                <Label htmlFor="">Dependent Values</Label>
                {data.dependentType === "equal" ? (
                  <RadioGroup
                    className="mt-3"
                    onValueChange={(value) => {
                      setData({ ...data, dependentValues: [value] });
                    }}
                    defaultValue={data.dependentValues[0]}
                  >
                    {dependentOptions.map((value, index) => (
                      <div className="flex items-center space-x-2" key={index}>
                        <RadioGroupItem
                          value={value}
                          id={`dependent-option-${index}`}
                        />
                        <Label htmlFor={`dependent-option-${index}`}>
                          {value}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <>
                    {dependentOptions.map((value, index) => (
                      <div
                        className="flex items-center space-x-2 mt-2"
                        key={index}
                      >
                        <Checkbox
                          id={`dependent-option-${index}`}
                          checked={data.dependentValues.includes(value)}
                          onCheckedChange={() => {
                            setData({
                              ...data,
                              dependentValues: data.dependentValues.includes(
                                value
                              )
                                ? data.dependentValues.filter(
                                    (v) => v !== value
                                  )
                                : [...data.dependentValues, value],
                            });
                          }}
                        />
                        <label
                          htmlFor={`dependent-option-${index}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {value}
                        </label>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </>
          )}

          {/* question template */}
          <div className="w-full">
            <Label htmlFor="">Question Template</Label>
            <Select onValueChange={handleTemplateSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Select From Predefined Template" />
              </SelectTrigger>
              <SelectContent className="capitalize">
                {questionsTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* question text */}
          <div className="w-full">
            <Label htmlFor="text">Question Text</Label>
            <Input
              id="text"
              type="text"
              value={data.text}
              onChange={(e) => setData({ ...data, text: e.target.value })}
            />
          </div>

          {/* question type */}
          <div className="w-full">
            <Label htmlFor="">Question Requirement</Label>
            <Select
              value={data.required ? "Required" : "Skip"}
              onValueChange={(value) =>
                setData({ ...data, required: value === "Required" })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Question Requirement" />
              </SelectTrigger>
              <SelectContent>
                {requirements.map((item) => (
                  <SelectItem key={item.key} value={item.key}>
                    {item.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
              value={data.answerType}
              onValueChange={(value) => setData({ ...data, answerType: value })}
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
          {(data.answerType === "multiple" ||
            data.answerType === "choose-one" ||
            data.answerType === "supplementary-services") && (
            <>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-base">Question Options</h3>
                <CirclePlus
                  width={18}
                  className="text-blue-400 cursor-pointer"
                  onClick={addOption}
                />
              </div>

              {data.options.map((option, index) => (
                <div className="w-full border-b pb-3" key={index}>
                  <Label htmlFor={`option-${index}`}>Option {index + 1}</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id={`option-${index}`}
                      type="text"
                      value={option.value}
                      onChange={(e) =>
                        setData({
                          ...data,
                          options: data.options.map((item, i) =>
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
                      onClick={() => deleteOption(index)}
                    />
                  </div>
                  {data.answerType === "multiple" && (
                    <div className="flex items-center space-x-2 mt-2">
                      <Checkbox
                        id={`allow-files-${index}`}
                        checked={option.allowFile}
                        onCheckedChange={() => {
                          setData({
                            ...data,
                            options: data.options.map((item, i) =>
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

                  {data.answerType === "supplementary-services" && (
                    <div className="w-full mt-2">
                      <Label htmlFor={`explanation-${index}`}>
                        Explanation
                      </Label>
                      <Input
                        id={`explanation-${index}`}
                        type="text"
                        value={option.explanation}
                        onChange={(e) =>
                          setData({
                            ...data,
                            options: data.options.map((item, i) =>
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

          {(data.answerType === "image" ||
            data.answerType === "video" ||
            includeFile) && (
            <>
              <h3 className="font-semibold text-base capitalize">
                Example {includeFile ? "image" : data.answerType + "s"}
              </h3>
              <Input type="file" ref={fileRef} onChange={handleUploadFile} />
              {data.examples.map((example, index) => (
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

          {(data.answerType === "input-number" ||
            data.answerType === "input-text" ||
            data.answerType === "textarea") && (
            <>
              <div className="w-full">
                <Label htmlFor="heading">Label Text</Label>
                <Input
                  id="heading"
                  type="text"
                  value={data.label}
                  onChange={(e) => setData({ ...data, label: e.target.value })}
                />
              </div>
              <div className="w-full">
                <Label htmlFor="heading">PlaceHolder Text</Label>
                <Input
                  id="heading"
                  type="text"
                  value={data.placeholder}
                  onChange={(e) =>
                    setData({ ...data, placeholder: e.target.value })
                  }
                />
              </div>
              <div className="flex items-center space-x-2 mt-2">
                <Checkbox
                  id={`allow-files-question`}
                  checked={data.allowFile}
                  onCheckedChange={() => {
                    setData({
                      ...data,
                      allowFile: !data.allowFile,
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

          <div className="flex flex-wrap items-center gap-5 justify-center !mt-5">
            <Button
              type="button"
              variant="white"
              className="h-9 px-16 text-black bg-white shadow-md"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" variant="theme-blue" className="h-9 px-16">
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
