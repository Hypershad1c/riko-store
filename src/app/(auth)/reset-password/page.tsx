import { AuthForm } from "@/components/auth-form";
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthForm kind="reset" token={token} />;
}
