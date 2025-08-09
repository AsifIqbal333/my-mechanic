import {
  Body,
  Button,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
  Link,
  Hr,
} from "@react-email/components";
import RegardMessage from "./RegardMessage";

interface EstimateRequestQueryProps {
  companyName: string;
  query: string;
  link: string;
  createdAt: string;
}

export const EstimateRequestQuery = ({
  companyName,
  query,
  link,
  createdAt,
}: EstimateRequestQueryProps) => {
  return (
    <Html>
      <Head />
      <Preview>Request For Provide Additional Information</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Text style={semibold}>Dear customer,</Text>
            <Text style={text}>
              You are receiving this email because an mechanic on &quot;
              {companyName}&quot; has request for additional information from
              you regarding your estimate request quote you requested for your
              vehicle on {createdAt}. This is the original message from the
              mechanic for you:
            </Text>
            <Text style={text}>&quot;{query}&quot;</Text>
            <Button style={button} href={link}>
              Provide Additional Information
            </Button>
            <Text style={text}>
              &quot;This additional information will help ensure that I provide
              you with the best possible estimate, covering all necessary
              repairs and preventing any unforeseen issues.&quot;
            </Text>
            <RegardMessage />
          </Section>
          <Hr />
          <Text style={smallText}>
            If you are having trouble clicking the &quot;Provide Additional
            Information&quot; button, copy and paste the URL below into your web
            browser:{" "}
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
  backgroundColor: "#f6f9fc",
  padding: "10px 0",
};

const container = {
  backgroundColor: "#ffffff",
  border: "1px solid #f0f0f0",
  padding: "45px",
};

const text = {
  fontSize: "16px",
  fontFamily:
    "'Open Sans', 'HelveticaNeue-Light', 'Helvetica Neue Light', 'Helvetica Neue', Helvetica, Arial, 'Lucida Grande', sans-serif",
  fontWeight: "300",
  color: "#404040",
  lineHeight: "28px",
};

const smallText = {
  fontSize: "13px",
  fontFamily:
    "'Open Sans', 'HelveticaNeue-Light', 'Helvetica Neue Light', 'Helvetica Neue', Helvetica, Arial, 'Lucida Grande', sans-serif",
  fontWeight: "200",
  color: "#404040",
  lineHeight: "20px",
};
const semibold = {
  fontSize: "18px",
  fontFamily:
    "'Open Sans', 'HelveticaNeue-Light', 'Helvetica Neue Light', 'Helvetica Neue', Helvetica, Arial, 'Lucida Grande', sans-serif",
  fontWeight: "500",
  color: "#404040",
  lineHeight: "26px",
};

const button = {
  backgroundColor: "#007ee6",
  borderRadius: "4px",
  color: "#fff",
  fontFamily: "'Open Sans', 'Helvetica Neue', Arial",
  fontSize: "15px",
  // textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  width: "210px",
  padding: "14px 7px",
};

const anchor = {
  fontSize: "12px",
  textDecoration: "underline",
};
