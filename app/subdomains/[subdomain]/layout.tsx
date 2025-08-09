import { getGarageBySubdomainNoRelation } from "@/lib/garages";
import { Metadata } from "next";

export async function generateMetadata({
  params,
  pathname,
}: {
  params: { subdomain: string };
  pathname: string;
}): Promise<Metadata | null> {
  const data = await getGarageBySubdomainNoRelation(params.subdomain);

  if (!data) {
    return null;
  }

  const {
    name: title,
    description,
    logo,
  } = data as {
    name: string;
    description: string;
    logo: string;
  };

  const baseUrl = `https://${params.subdomain}`;
  const fullUrl = new URL(pathname, baseUrl);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url: fullUrl.toString(),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@" + title,
    },
    icons: [logo],
    alternates: {
      canonical: baseUrl, // Use baseUrl for the canonical URL
    },
    metadataBase: new URL(baseUrl),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        noimageindex: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
