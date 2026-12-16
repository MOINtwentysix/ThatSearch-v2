import { cookies } from "next/headers";
import { ThatSearchApp } from "@/components/ThatSearchApp";
import { SESSION_COOKIE_NAME, verifySession } from "@/lib/oauth";

interface HomePageProps {
  searchParams: Promise<{ auth_error?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySession(token);
  const params = await searchParams;

  return <ThatSearchApp initialUser={user} authError={params.auth_error} />;
}
