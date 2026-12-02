import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const destination = safeNext(next);
  if (await getCurrentUser()) redirect(destination);

  return (
    <AuthShell
      title="Create your account"
      intro="Send choice links, save the people you send to, and get reminders and picks that improve with every order."
    >
      <AuthForm mode="register" next={destination} />
    </AuthShell>
  );
}
