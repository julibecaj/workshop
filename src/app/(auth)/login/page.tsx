import type { Metadata } from "next";
import { AuthScreen } from "@/features/auth/auth-screen";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { preview } = await searchParams;
  return <AuthScreen kind="login" simulateError={preview === "error"} />;
}
