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

const RegardMessage = () => {
  return (
    <>
      <Text style={text}>Regards,</Text>
      <Text style={text}>{process.env.COMPANY_NAME}</Text>
    </>
  );
};

export default RegardMessage;

const text = {
  fontSize: "16px",
  fontFamily:
    "'Open Sans', 'HelveticaNeue-Light', 'Helvetica Neue Light', 'Helvetica Neue', Helvetica, Arial, 'Lucida Grande', sans-serif",
  fontWeight: "300",
  color: "#404040",
  lineHeight: "28px",
};
