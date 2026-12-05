import { AuthForm } from "@/components/auth-form";
import { getDictionary, getLocale } from "@/i18n/config";
export default async function Page() { return <AuthForm kind="register" dictionary={getDictionary(await getLocale())}/>; }
