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

interface ResetPasswordEmailProps {
  name?: string;
  companyName?: string;
  resetPasswordLink?: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "";

export const ResetPassword = ({
  name,
  companyName,
  resetPasswordLink,
}: ResetPasswordEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Reset Your Password</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* <Img
              src={`${baseUrl}/static/dropbox-websitelogo.png`}
              width="40"
              height="33"
              alt="Airport"
            /> */}
          <Section>
            <Text style={semibold}>Hi {name},</Text>
            <Text style={text}>
              You are receiving this email because we received a password reset
              request for your account. If this was you, you can set a new
              password here:
            </Text>
            <Button style={button} href={resetPasswordLink}>
              Reset password
            </Button>
            <Text style={text}>
              This password reset link will expire in 60 minutes.
            </Text>
            <Text style={text}>
              If you don&apos;t want to change your password or didn&apos;t
              request this, just ignore and delete this message.
            </Text>
            <Text style={text}>
              To keep your account secure, please don&apos;t forward this email
              to anyone.
            </Text>
            <RegardMessage />
          </Section>
          <Hr />
          <Text style={smallText}>
            If you are having trouble clicking the &quot;Reset Password&quot;
            button, copy and paste the URL below into your web browser:{" "}
            <Link style={anchor} href={resetPasswordLink}>
              {resetPasswordLink}
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

// ResetPassword.PreviewProps = {
//   name: "Alan",
//   companyName: "Airport",
//   resetPasswordLink: "https://dropbox.com",
// } as ResetPasswordEmailProps;

// export default ResetPassword;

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
