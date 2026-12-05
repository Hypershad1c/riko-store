import { AuthForm } from "@/components/auth-form";
import { getDictionary, getLocale } from "@/i18n/config";
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const t = getDictionary(await getLocale());
  return <AuthForm kind="login" redirectTo={next} dictionary={t}/>;
}
