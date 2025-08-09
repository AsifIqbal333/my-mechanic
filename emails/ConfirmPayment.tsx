import {
  Body,
  Button,
  Container,
  Head,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Link,
  Hr,
} from "@react-email/components";
import RegardMessage from "./RegardMessage";

interface ConfirmPaymentProps {
  name: string;
  amount: string;
  confirmPaymentLink: string;
}

export const ConfirmPayment = ({
  name,
  amount,
  confirmPaymentLink,
}: ConfirmPaymentProps) => {
  const companyName = process.env.COMPANY_NAME ?? "TigerFlex";

  return (
    <Html>
      <Head />
      <Preview>Confirm Payment</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Text style={semibold}>
              Hi {name}, Confirm your {amount} payment
            </Text>
            <Text style={text}>
              You are receiving this email because extra confirmation is needed
              to process your payment for the subscription on {companyName}.
              Please continue to the payment page by clicking on the button
              below.
            </Text>
            <Button style={button} href={confirmPaymentLink}>
              Confirm Payment
            </Button>
            <Text style={text}>Thanks for using {companyName}.</Text>
            <RegardMessage />
          </Section>
          <Hr />
          <Text style={smallText}>
            If you are having trouble clicking the &quot;Confirm Payment&quot;
            button, copy and paste the URL below into your web browser:{" "}
            <Link style={anchor} href={confirmPaymentLink}>
              {confirmPaymentLink}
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
