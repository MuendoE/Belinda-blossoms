import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { getCurrentUser, safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const destination = safeNext(next);
  if (await getCurrentUser()) redirect(destination);

  return (
    <AuthShell
      title="Welcome back"
      intro="Sign in to see your gift links, saved recipients and picks chosen for you."
    >
      <AuthForm mode="login" next={destination} />
    </AuthShell>
  );
}
