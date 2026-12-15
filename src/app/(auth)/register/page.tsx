import type { Metadata } from "next";
import { AuthScreen } from "@/features/auth/auth-screen";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { preview } = await searchParams;
  return <AuthScreen kind="register" simulateError={preview === "error"} />;
}
