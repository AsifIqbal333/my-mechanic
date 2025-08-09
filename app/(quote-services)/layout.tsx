import Copyright from "@/components/website/copyright";
import Footer from "@/components/website/footer copy";
import Header from "@/components/website/header";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* header */}
      <Header />

      <main className="flex-grow">{children}</main>

      {/* footer */}
      <Copyright />
      {/* <Footer /> */}
    </>
  );
}
