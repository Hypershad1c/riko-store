import { AuthForm } from "@/components/auth-form";
import { getDictionary, getLocale } from "@/i18n/config";
export default async function Page() { return <AuthForm kind="forgot" dictionary={getDictionary(await getLocale())}/>; }
