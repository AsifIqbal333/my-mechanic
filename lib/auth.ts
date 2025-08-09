import { getServerSession, type NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import { compare } from "bcrypt";
import { UserRole } from "@/types";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials, req) {
        if (credentials?.email && credentials?.password) {
          const user = await prisma.user.findFirst({
            where: {
              OR: [
                { email: credentials?.email },
                { username: credentials?.email },
              ],
            },
          });

          const passwordCorrect = await compare(
            credentials.password,
            user?.password || ""
          );

          if (user && passwordCorrect) {
            return user;
          }
        }

        return null;
      },
    }),
  ],
  pages: {
    signIn: `/login`,
    verifyRequest: `/login`,
    error: "/login", // Error code passed in query string as ?error=
  },
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  callbacks: {
    jwt: async ({ token, user, trigger, session, account }) => {
      if (trigger === "update" && session) {
        return { ...token, ...session?.user };
      }
      if (user) {
        token.user = user;
      }

      return token;
    },
    session: async ({ session, token }) => {
      session.user = {
        ...session.user,
        // @ts-expect-error
        id: token.sub,
        username: session?.user?.name
          ?.split(" ")
          ?.join("")
          ?.toLocaleLowerCase(),
        fallbackName: session?.user?.name
          ?.split(" ")
          ?.map((name) => name[0])
          ?.join(""),
        // @ts-expect-error
        phone: token?.user?.phone,
        // @ts-expect-error
        role: token?.user?.role,
        // @ts-expect-error
        referralCode: token?.user?.referralCode,
        // @ts-expect-error
        canHaveEstimator: token?.user?.canHaveEstimator,
        // @ts-expect-error
        isMobileMechanic: token?.user?.isMobileMechanic,
      };

      return session;
    },
  },
};

export function getSession() {
  return getServerSession(authOptions) as Promise<{
    user: {
      id: string;
      name: string;
      username: string;
      fallbackName: string;
      email: string;
      image: string;
      phone: string;
      role: UserRole;
      referralCode: string | null;
      canHaveEstimator: boolean;
      isMobileMechanic: boolean;
    };
  } | null>;
}
