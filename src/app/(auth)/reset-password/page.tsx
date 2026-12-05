import { AuthForm } from "@/components/auth-form";
import { getDictionary, getLocale } from "@/i18n/config";
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthForm kind="reset" token={token} dictionary={getDictionary(await getLocale())}/>;
}
