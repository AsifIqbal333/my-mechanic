import {
  ChatProps,
  EstimateAnswerWithQuestion,
  EstimateRequestWithRelation,
  QuestionFile,
} from "@/types";
import {
  AnswerQuery,
  MechanicEstimate,
  Wallet,
  WorkingSchedule,
} from "@/prisma/client";
import ContactInfo from "@/components/dashboard/contact-info";
import VehcileInfo from "@/components/dashboard/vehicle-info";
import Section from "@/components/website/section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ChatModule from "@/components/dashboard/chat-module";
import BackLink from "../back-link";
import SingleLine from "./single-line";
import Lists from "./lists";
import ShowImage from "./show-image";
import ShowVideo from "./show-video";
import QueryRequest from "./query-request";
import { applicationFee, isOwnerMechanic } from "@/lib/utils";
import WarningAlert from "./alert";
import Estimate from "./estimate";
import { getMechanicSchedule } from "@/lib/fetchers";

interface PageProps {
  estiamteRequest: EstimateRequestWithRelation;
  mechanicEstimate?: MechanicEstimate;
  labourTime?: string;
  chatProps?: ChatProps;
  showChat?: boolean;
  role: "mechanic" | "estimator" | "admin" | "customer";
  mechanicId?: string;
  wallet?: Wallet;
  hourlyRate?: number | null;
}

export default async function ServiceRequest({
  estiamteRequest,
  mechanicEstimate,
  labourTime,
  chatProps,
  showChat = true,
  role,
  mechanicId,
  wallet,
  hourlyRate,
}: PageProps) {
  const estimate = estiamteRequest.estimates[0];

  const isMechanic = role === "mechanic" || role === "estimator";
  const isOwner = isMechanic ? isOwnerMechanic(mechanicId!) : false;

  // check weather mechanic/estimator can create estimate
  let canCreateEstimate = false;
  if (isMechanic && estiamteRequest.status !== "paid") {
    canCreateEstimate = true;
  }

  let serviceFee = 0;
  if (isMechanic && estimate && estimate.status === "accepted") {
    serviceFee = Math.max(
      Number(estimate.accepted_price) * 0.1, // 10% of estimate accepted price
      applicationFee()
    );
  }

  const walletBalance = wallet ? Number(wallet.balance) : 0;
  // cehck mechanic has enough balance in the wallet to pay for application fee for estimate
  const enoughBalance = walletBalance >= serviceFee;
  const showBalanceAlert =
    !isOwner &&
    isMechanic &&
    !enoughBalance &&
    estimate.status === "accepted" &&
    mechanicEstimate?.status === "pending"
      ? true
      : false;

  let schedules: WorkingSchedule[] = [];
  if (mechanicId) {
    schedules = (await getMechanicSchedule(mechanicId)) as WorkingSchedule[];
  }

  return (
    <Section className="mt-3 !pr-5 px-0">
      {showBalanceAlert && (
        <WarningAlert
          heading="Insufficient Balance"
          content={`You have insufficient balance in your wallet. You required $${serviceFee} to pay for estimate to view customer information. Please topup your wallet to pay.`}
          link="/mechanic/wallet"
        />
      )}
      {!hourlyRate && role === "mechanic" && (
        <WarningAlert
          heading="Hourly Rate Not Set Yet"
          content="You have not set yet your hourly rate for repair jobs. Please set your hourly rate in order to create a estimate for repair jobs."
          link="/mechanic/hourly-rate"
        />
      )}
      {!hourlyRate && role === "estimator" && (
        <WarningAlert
          heading="Hourly Rate Not Set Yet"
          content="Your mechanic has not set yet his hourly rate for repair jobs. Please ask your mechanic to set his hourly rate in order to create a estimate for repair jobs."
        />
      )}

      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-lg md:text-xl md:font-semibold text-theme-blue mb-2">
          Estimate Request Details
        </h2>
        <BackLink
          link={`/${role === "customer" ? "user" : role}/estimate-requests`}
        />
      </div>
      <div className="flex flex-col gap-6 mt-6">
        {estiamteRequest.service.type === "on-site-service" && (
          <Card>
            <div className="flex items-center justify-between p-4">
              <h2 className="text-lg md:text-xl text-theme-blue font-semibold leading-none tracking-tight">
                On Site service
              </h2>
            </div>
          </Card>
        )}

        <ContactInfo
          email={estiamteRequest.query.email}
          phone={estiamteRequest.phone}
          zipCode={
            !estiamteRequest.address ? estiamteRequest.query.zipCode : ""
          }
          address={{
            address: estiamteRequest.address,
            street: estiamteRequest.streat,
            unit: estiamteRequest.unit,
            state: estiamteRequest.state,
            zipCode: estiamteRequest.zip,
            city: estiamteRequest.city,
            country: estiamteRequest.country,
          }}
          isMask={
            role === "estimator" ||
            (mechanicEstimate ? mechanicEstimate.status === "pending" : false)
          }
          pay={{
            show:
              estimate &&
              estimate.status === "accepted" &&
              isMechanic &&
              !isOwner &&
              mechanicEstimate?.status === "pending",
            price: serviceFee,
            disabled: !enoughBalance,
            mechanicId: mechanicId as string,
            mechanicEstimateId: mechanicEstimate ? mechanicEstimate.id : "",
            estimateId: estimate ? estimate.id : "",
          }}
        />

        <VehcileInfo {...estiamteRequest.vehicle} />

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{estiamteRequest.service.name}</span>
              {(role === "mechanic" || role === "estimator") && (
                <QueryRequest
                  estiamteRequest={estiamteRequest}
                  mechanicId={mechanicId!}
                />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {estiamteRequest.estimateRequestAnswers.map(
                (answer: EstimateAnswerWithQuestion) => (
                  <>
                    <ShowAnswer key={answer.id} answer={answer} />
                    {answer.queries.length > 0 && (
                      <h5 className="font-semibold block w-full capitalize">
                        Additional Information:
                      </h5>
                    )}
                    {answer.queries.map((query: AnswerQuery) => (
                      <AdditionalInformation key={query.id} query={query} />
                    ))}
                  </>
                )
              )}
            </div>
            {estiamteRequest.queries.length > 0 && (
              <div className="space-y-4 mt-5">
                <h5 className="font-semibold block w-full capitalize text-theme-blue text-xl">
                  Additional Questions
                </h5>
                {estiamteRequest.queries.map((query: AnswerQuery) => (
                  <ShowAnswerQuery key={query.id} query={query} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Estimate
          type="request"
          isMechanic={isMechanic}
          isOwner={isOwner}
          canCreateEstimate={canCreateEstimate}
          estimate={estimate}
          labourTime={labourTime}
          service={estiamteRequest}
          mechanicId={mechanicId}
          role={role}
          hourlyRate={hourlyRate}
          schedules={schedules}
        />
        {/* {(role === "admin" || role === "customer" || isMechanic) && ()} */}

        {chatProps && chatProps.receiverId && showChat && (
          <ChatModule {...chatProps} />
        )}
      </div>
    </Section>
  );
}

function ShowAnswer({ answer }: { answer: EstimateAnswerWithQuestion }) {
  const files = JSON.parse(answer.files);

  if (
    answer.question.answerType === "choose-one" ||
    answer.question.answerType === "input-number" ||
    answer.question.answerType === "input-text" ||
    answer.question.answerType === "textarea"
  ) {
    return (
      <>
        <SingleLine title={answer.question.text} value={answer.answer} />
        <ShowFiles files={files} />
      </>
    );
  } else if (
    answer.question.answerType === "multiple" ||
    answer.question.answerType === "supplementary-services"
  ) {
    return (
      <>
        <Lists
          title={answer.question.text}
          items={answer.answers ? JSON.parse(answer.answers) : []}
        />
        <ShowFiles files={files} />
      </>
    );
  } else if (answer.question.answerType === "image") {
    return <ShowImage title={answer.question.text} src={answer.answer} />;
  } else if (answer.question.answerType === "video") {
    return <ShowVideo title={answer.question.text} src={answer.answer} />;
  }
}

function ShowAnswerQuery({ query }: { query: AnswerQuery }) {
  const files = JSON.parse(query.files);

  if (
    query.answerType === "choose-one" ||
    query.answerType === "input-number" ||
    query.answerType === "input-text" ||
    query.answerType === "textarea"
  ) {
    return (
      <>
        <SingleLine title={query.text!} value={query.answer} />
        <ShowFiles files={files} />
      </>
    );
  } else if (
    query.answerType === "multiple" ||
    query.answerType === "supplementary-services"
  ) {
    return (
      <>
        <Lists
          title={query.text!}
          items={query.answers ? JSON.parse(query.answers) : []}
        />
        <ShowFiles files={files} />
      </>
    );
  } else if (query.answerType === "image") {
    return <ShowImage title={query.text!} src={query.answer} />;
  } else if (query.answerType === "video") {
    return <ShowVideo title={query.text!} src={query.answer} />;
  }
}

function AdditionalInformation({ query }: { query: AnswerQuery }) {
  const files = query.files ? JSON.parse(query.files) : [];

  if (
    query.answerType === "choose-one" ||
    query.answerType === "input-number" ||
    query.answerType === "input-text" ||
    query.answerType === "textarea"
  ) {
    return (
      <>
        <SingleLine title={query.query} value={query.answer} />
        <ShowFiles files={files} />
      </>
    );
  } else if (
    query.answerType === "multiple" ||
    query.answerType === "supplementary-services"
  ) {
    return (
      <>
        <Lists
          title={query.query}
          items={query.answers ? JSON.parse(query.answers) : []}
        />
        <ShowFiles files={files} />
      </>
    );
  } else if (query.answerType === "image") {
    return <ShowImage title={query.query} src={query.answer} />;
  } else if (query.answerType === "video") {
    return <ShowVideo title={query.query} src={query.answer} />;
  }
}

function ShowFiles({ files }: { files: QuestionFile[] }) {
  return (
    <>
      {files.length > 0 &&
        files.map((file) =>
          file.type === "image" ? (
            <ShowImage key={file.file} src={file.file} />
          ) : (
            <ShowVideo key={file.file} src={file.file} />
          )
        )}
    </>
  );
}
