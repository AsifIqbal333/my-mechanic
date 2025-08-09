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
import { UploadEstimateWithRelation } from "@/types";

interface EstimateRequestDetails {
  name?: string;
  type: "mechanic" | "customer";
  estimateRequest: UploadEstimateWithRelation;
  link?: string;
}

export const EstimateUploaded = ({
  name,
  type,
  link,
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
                <Text style={heading}>Upload Estimate Request</Text>
              </Column>
            </Row>
          </Section>
          <Section>
            <Text style={cupomText}>
              {type === "mechanic" ? (
                <>
                  Hi, you have received new upload estimate request. Details are
                  given below. you can view the job on your portal by{" "}
                  <Link style={anchor} href={link}>
                    Click here
                  </Link>
                </>
              ) : (
                ` Hi, here are your estimate details.`
              )}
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
                        {estimateRequest.query?.email}
                      </Text>
                    </Column>
                  </Row>

                  <Row>
                    <Column style={informationTableColumn}>
                      <Text style={informationTableLabel}>ZIP CODE</Text>
                      <Text style={informationTableValue}>
                        {estimateRequest.query?.zipCode}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              </Column>
            </Row>
          </Section>

          {/* vehicle information */}
          {estimateRequest.vehicle && (
            <>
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
                            {estimateRequest.vehicle?.make}
                          </Text>
                        </Column>
                      </Row>

                      <Row>
                        <Column style={informationTableColumn}>
                          <Text style={informationTableLabel}>YEAR</Text>
                          <Text style={informationTableValue}>
                            {estimateRequest.vehicle?.year}
                          </Text>
                        </Column>
                      </Row>

                      <Row>
                        <Column style={informationTableColumn}>
                          <Text style={informationTableLabel}>
                            Transmission Type
                          </Text>
                          <Text style={informationTableValue}>
                            {estimateRequest.vehicle?.engineSize}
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
                            {estimateRequest.vehicle?.model}
                          </Text>
                        </Column>
                      </Row>

                      <Row>
                        <Column style={informationTableColumn}>
                          <Text style={informationTableLabel}>
                            Transmission Type
                          </Text>
                          <Text style={informationTableValue}>
                            {estimateRequest.vehicle?.transmissionType}
                          </Text>
                        </Column>
                      </Row>

                      <Row>
                        <Column style={informationTableColumn}>
                          <Text style={informationTableLabel}>
                            Driven Wheels
                          </Text>
                          <Text style={informationTableValue}>
                            {estimateRequest.vehicle?.drivenWheels}
                          </Text>
                        </Column>
                      </Row>
                    </Section>
                  </Column>
                </Row>
              </Section>
            </>
          )}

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
          <Hr />
          <Text style={smallText}>
            If you are having trouble clicking the &quot;Click here&quot;
            button, copy and paste the URL below into your web browser:{" "}
            <Link style={anchor} href={link}>
              {link}
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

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

const productPriceLine = { margin: "30px 0 0 0" };

const button = {
  backgroundColor: "#007ee6",
  borderRadius: "4px",
  color: "#fff",
  fontFamily: "'Open Sans', 'Helvetica Neue', Arial",
  fontSize: "15px",
  // textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  width: "130px",
  padding: "12px 7px",
};

const anchor = {
  fontSize: "12px",
  textDecoration: "underline",
};

const footerCopyright = {
  margin: "25px 0 0 0",
  textAlign: "center" as const,
  fontSize: "12px",
  color: "rgb(102,102,102)",
};

const smallText = {
  fontSize: "13px",
  fontFamily:
    "'Open Sans', 'HelveticaNeue-Light', 'Helvetica Neue Light', 'Helvetica Neue', Helvetica, Arial, 'Lucida Grande', sans-serif",
  fontWeight: "200",
  color: "#404040",
  lineHeight: "20px",
};
