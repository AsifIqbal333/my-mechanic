import {
  Body,
  Container,
  Column,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";
import RegardMessage from "./RegardMessage";
import {
  EstimateAnswerWithQuestion,
  EstimateRequestWithRelation,
} from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ContactInfo from "@/components/dashboard/contact-info";

interface EstimateRequestDetails {
  name: string;
  type: "mechanic" | "customer";
  estimateRequest: EstimateRequestWithRelation;
}

export const EstimateRequest = ({
  name,
  type,
  estimateRequest,
}: EstimateRequestDetails) => {
  const companyName = process.env.COMPANY_NAME ?? "My Mechanic";
  const baseUrl = process.env.BASE_URL ?? "https://mymechanic.com";
  const year = new Date().getFullYear();

  return (
    <Html>
      <Head />
      <Preview>{companyName}</Preview>

      <Body style={main}>
        <Container style={container}>
          <Section>
            <Row>
              <Column>
                <Img
                  src={`${baseUrl}/images/websitelogo.png`}
                  width="120"
                  height="80"
                  alt={companyName}
                />
              </Column>

              <Column align="right" style={tableCell}>
                <Text style={heading}>Estimate Request</Text>
              </Column>
            </Row>
          </Section>
          <Section>
            <Text style={cupomText}>
              {type === "mechanic"
                ? ` Hi ${name}, you have received new estimate request. Details are given below.`
                : ` Hi ${name}, here are your estimate details.`}
            </Text>
          </Section>

          {/* contact information */}
          <Section
            style={{
              ...productTitleTable,
              marginTop: "-15px",
            }}
          >
            <Text style={productsTitle}>Contact Information</Text>
          </Section>
          <Section>
            <Row style={informationTableRow}>
              <Column colSpan={6}>
                <Section>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>EMAIL ADDRESS</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.query.email}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>ZIP CODE</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.query.zipCode}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>STREAT</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.streat}
                      </Text>
                    </Column>
                  </Row>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>COUNTRY</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.country}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>

              <Column colSpan={6}>
                <Section>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>PHONE NUMBER</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.query.phone}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>UNIT</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.unit}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>CITY</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.city}
                      </Text>
                    </Column>
                  </Row>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>STATE</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.state}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>
            </Row>

            <Row style={informationTableRow}>
              <Column colSpan={12}>
                <Section>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>ADDRESS</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.address}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>
            </Row>
          </Section>

          {/* vehicle information */}
          <Section style={productTitleTable}>
            <Text style={productsTitle}>Vehicle Information</Text>
          </Section>
          <Section>
            <Row style={informationTableRow}>
              <Column colSpan={6}>
                <Section>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>MAKE</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.vehicle.make}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>YEAR</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.vehicle.year}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>
                        Transmission Type
                      </Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.vehicle.engineSize}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>

              <Column colSpan={6}>
                <Section>
                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>MODEL</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.vehicle.model}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>
                        Transmission Type
                      </Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.vehicle.transmissionType}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>Driven Wheels</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.vehicle.drivenWheels}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>
            </Row>
          </Section>

          {/* estimate information */}
          <Section style={productTitleTable}>
            <Text style={productsTitle}>
              {estimateRequest.service.name}
              <span
                style={{
                  textTransform: "capitalize",
                }}
              >
                {" "}
                ({estimateRequest.service.type.replaceAll("-", " ")})
              </span>
            </Text>
          </Section>
          <Section>
            <Row style={informationTableRow}>
              <Column colSpan={12}>
                <Section>
                  {estimateRequest.estimateRequestAnswers.map(
                    (answer: EstimateAnswerWithQuestion) => (
                      <Row
                        key={answer.questionId}
                        style={{
                          marginBottom: "5px",
                        }}
                      >
                        <Column style={informationTableColumn}>
                          <Text
                            style={{
                              ...informationTableLabel,
                              paddingBottom: "5px",
                            }}
                          >
                            {answer.question.text}
                          </Text>
                          <ShowDetails answer={answer} />
                          {/* <Text style={informationTableValue}>
                            {answer.answer}
                          </Text> */}
                        </Column>
                      </Row>
                    )
                  )}
                </Section>
              </Column>
            </Row>
          </Section>
          <Hr style={productPriceLine} />
          <Text
            style={{
              ...footerCopyright,
              marginTop: "5px",
            }}
          >
            Copyright © {year} {companyName}. <br />{" "}
            <Link href={baseUrl}>All rights reserved</Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

function ShowDetails({ answer }: { answer: EstimateAnswerWithQuestion }) {
  const answers = answer.answers ? JSON.parse(answer.answers) : [];
  if (
    answer.question.answerType === "choose-one" ||
    answer.question.answerType === "input-number" ||
    answer.question.answerType === "input-text" ||
    answer.question.answerType === "textarea"
  ) {
    return <Text style={informationTableValue}>{answer.answer}</Text>;
  } else if (
    answer.question.answerType === "multiple" ||
    answer.question.answerType === "supplementary-services"
  ) {
    return (
      <>
        {answers.map((item: string, index: number) => (
          <Text key={index} style={informationTableValue}>
            {index + 1}: {item}
          </Text>
        ))}
      </>
    );
  }
}

const main = {
  fontFamily: '"Helvetica Neue",Helvetica,Arial,sans-serif',
  backgroundColor: "#ffffff",
};

const resetText = {
  margin: "0",
  padding: "0",
  lineHeight: 1.4,
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  width: "660px",
  maxWidth: "100%",
};

const tableCell = { display: "table-cell" };

const heading = {
  fontSize: "32px",
  fontWeight: "300",
  color: "#888888",
};

const cupomText = {
  textAlign: "center" as const,
  margin: "36px 0 40px 0",
  fontSize: "14px",
  fontWeight: "500",
  color: "#111111",
};

const supStyle = {
  fontWeight: "300",
};

const informationTable = {
  borderCollapse: "collapse" as const,
  borderSpacing: "0px",
  color: "rgb(51,51,51)",
  backgroundColor: "rgb(250,250,250)",
  borderRadius: "3px",
  fontSize: "12px",
};

const informationTableRow = {
  height: "46px",
};

const informationTableColumn = {
  paddingLeft: "20px",
  borderStyle: "solid",
  borderColor: "white",
  borderWidth: "0px 1px 1px 0px",
  height: "44px",
};

const informationTableLabel = {
  ...resetText,
  color: "rgb(102,102,102)",
  fontSize: "12px",
  fontWeight: 500,
};

const informationTableValue = {
  fontSize: "12px",
  margin: "0",
  padding: "0",
  lineHeight: 1.4,
};

const productTitleTable = {
  ...informationTable,
  margin: "30px 0 15px 0",
  height: "24px",
};

const productsTitle = {
  background: "#fafafa",
  paddingLeft: "10px",
  fontSize: "14px",
  fontWeight: "500",
  margin: "0",
};

const productIcon = {
  margin: "0 0 0 20px",
  borderRadius: "14px",
  border: "1px solid rgba(128,128,128,0.2)",
};

const productTitle = { fontSize: "12px", fontWeight: "600", ...resetText };

const productDescription = {
  fontSize: "12px",
  color: "rgb(102,102,102)",
  ...resetText,
};

const productLink = {
  fontSize: "12px",
  color: "rgb(0,112,201)",
  textDecoration: "none",
};

const divisor = {
  marginLeft: "4px",
  marginRight: "4px",
  color: "rgb(51,51,51)",
  fontWeight: 200,
};

const productPriceTotal = {
  margin: "0",
  color: "rgb(102,102,102)",
  fontSize: "10px",
  fontWeight: "600",
  padding: "0px 30px 0px 0px",
  textAlign: "right" as const,
};

const productPrice = {
  fontSize: "12px",
  fontWeight: "600",
  margin: "0",
};

const productPriceLarge = {
  margin: "0px 20px 0px 0px",
  fontSize: "16px",
  fontWeight: "600",
  whiteSpace: "nowrap" as const,
  textAlign: "right" as const,
};

const productPriceWrapper = {
  display: "table-cell",
  padding: "0px 20px 0px 0px",
  width: "100px",
  verticalAlign: "top",
};

const productPriceLine = { margin: "30px 0 0 0" };

const productPriceVerticalLine = {
  height: "48px",
  borderLeft: "1px solid",
  borderColor: "rgb(238,238,238)",
};

const productPriceLargeWrapper = { display: "table-cell", width: "90px" };

const productPriceLineBottom = { margin: "0 0 75px 0" };

const block = { display: "block" };

const ctaTitle = {
  display: "block",
  margin: "15px 0 0 0",
};

const ctaText = { fontSize: "24px", fontWeight: "500" };

const walletWrapper = { display: "table-cell", margin: "10px 0 0 0" };

const walletLink = { color: "rgb(0,126,255)", textDecoration: "none" };

const walletImage = {
  display: "inherit",
  paddingRight: "8px",
  verticalAlign: "middle",
};

const walletBottomLine = { margin: "65px 0 20px 0" };

const footerText = {
  fontSize: "12px",
  color: "rgb(102,102,102)",
  margin: "0",
  lineHeight: "auto",
  marginBottom: "16px",
};

const footerTextCenter = {
  fontSize: "12px",
  color: "rgb(102,102,102)",
  margin: "20px 0",
  lineHeight: "auto",
  textAlign: "center" as const,
};

const footerLink = { color: "rgb(0,115,255)" };

const footerIcon = { display: "block", margin: "40px 0 0 0" };

const footerLinksWrapper = {
  margin: "8px 0 0 0",
  textAlign: "center" as const,
  fontSize: "12px",
  color: "rgb(102,102,102)",
};

const footerCopyright = {
  margin: "25px 0 0 0",
  textAlign: "center" as const,
  fontSize: "12px",
  color: "rgb(102,102,102)",
};

const walletLinkText = {
  fontSize: "14px",
  fontWeight: "400",
  textDecoration: "none",
};
