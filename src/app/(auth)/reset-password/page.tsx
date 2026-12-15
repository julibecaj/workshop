import type { Metadata } from "next";
import { AuthScreen } from "@/features/auth/auth-screen";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { preview } = await searchParams;
  return <AuthScreen kind="reset" simulateError={preview === "error"} expired={preview === "expired" || preview === "invalid"} />;
}
