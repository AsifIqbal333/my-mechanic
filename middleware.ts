import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { redirectPathIfLogin } from "./lib/utils";
import { pathToRegexp } from "path-to-regexp";

export const config = {
  matcher: ["/((?!api/|_next/static|_vercel|[\\w-]+\\.\\w+).*)"],
};

export async function middleware(req: NextRequest) {
  const session = await getToken({ req });
  const url = req.nextUrl;
  const pathname = url.pathname;
  const host = req.headers.get("host") || "";

  // ======================================
  // 1. Skip static files and internal paths
  // ======================================
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/public/")
  ) {
    return NextResponse.next();
  }

  // ======================
  // 2. Environment Detection
  // ======================
  const isLocal = process.env.NODE_ENV === "development";
  const rootDomain = isLocal
    ? "localhost:3000"
    : process.env.NEXT_PUBLIC_ROOT_DOMAIN || "mymechanic.com";

  // ======================
  // 3. Authentication Checks
  // ======================
  if (session?.user) {
    // @ts-ignore
    const userRole = session.user?.role!;
    const currentPath = req.nextUrl.pathname;

    const publicPaths = [
      "/",
      "/about-us",
      "/contact-us",
      "/estimate-requests",
      "/privacy-policy",
      "/stripe",
      "/team",
      "/terms-and-conditions",
      "/get-estimate",
      "/on-site-services",
      "/qualifications",
      "/rental-cars",
      "/upload-estimate",
      "/estimate/:id",
      "/find-your-size",
      "/schedule",
      "/test-email",
      "/garages",
    ];

    const isPublicPath = publicPaths.some((publicPath) => {
      const { regexp } = pathToRegexp(publicPath);
      return regexp.test(currentPath);
    });

    // if (publicPaths.includes(currentPath)) {
    if (isPublicPath) {
      return NextResponse.next();
    }

    if (currentPath.startsWith(`/${userRole}`)) {
      return NextResponse.next();
    }

    return NextResponse.redirect(
      new URL(redirectPathIfLogin(userRole), req.url)
    );
  }

  // ======================
  // 4. Hostname Processing
  // ======================
  let hostname = host;

  if (isLocal) {
    hostname = host.replace(".localhost:3000", "");
    const testSubdomain = url.searchParams.get("test_subdomain");
    if (testSubdomain) {
      return NextResponse.rewrite(
        new URL(`/subdomains/${testSubdomain}${pathname}`, req.url)
      );
    }
  } else {
    hostname = host.replace("www.", "").replace(`.${rootDomain}`, "");
  }

  // ======================
  // 5. Subdomain Handling
  // ======================
  const knownSubdomains = ["app", "admin"];
  if (
    hostname === rootDomain ||
    knownSubdomains.includes(hostname) ||
    hostname === "localhost:3000"
  ) {
    return NextResponse.next();
  }

  return NextResponse.rewrite(
    new URL(`/subdomains/${hostname}${pathname}`, req.url)
  );
}
