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

interface EstimateMessageProps {
  name: string;
  role: string;
  viewMessageUrl?: string;
}

export const EstimateMessage = ({
  name,
  role,
  viewMessageUrl,
}: EstimateMessageProps) => {
  return (
    <Html>
      <Head />
      <Preview>New Estimate Request Message</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Text style={semibold}>Dear {name},</Text>
            <Text style={text}>
              You are receiving this email because your {role} has send a new
              message regarding the estimate request. You can view the message
              here:
            </Text>
            <Button style={button} href={viewMessageUrl}>
              View Message
            </Button>
            <RegardMessage />
          </Section>
          <Hr />
          <Text style={smallText}>
            If you are having trouble clicking the &quot;View Message&quot;
            button, copy and paste the URL below into your web browser:{" "}
            <Link style={anchor} href={viewMessageUrl}>
              {viewMessageUrl}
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
