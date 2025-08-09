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

interface ContactUsMessageProps {
  viewQueryUrl?: string;
  type: "contact" | "feedback";
}

export const ContactUsMessage = ({
  viewQueryUrl,
  type,
}: ContactUsMessageProps) => {
  return (
    <Html>
      <Head />
      <Preview>
        {type === "contact" ? "Contact Us Query" : "New Feedback"}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Text style={semibold}>Hello,</Text>
            <Text style={text}>
              {type === "contact"
                ? "You are receiving this email because a customer has submitted a contact us query. You can view the query here:"
                : "You are receiving this email because a mechanic has submitted a feedback. You can view the feedback here:"}
            </Text>
            <Button style={button} href={viewQueryUrl}>
              {type === "contact" ? "View Query" : "View Feedback"}
            </Button>
            <RegardMessage />
          </Section>
          <Hr />
          <Text style={smallText}>
            If you are having trouble clicking the &quot;
            {type === "contact" ? "View Query" : "View Feedback"}&quot; button,
            copy and paste the URL below into your web browser:{" "}
            <Link style={anchor} href={viewQueryUrl}>
              {viewQueryUrl}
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
