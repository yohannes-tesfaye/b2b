import LogInForm from "@/components/Auth/LogInForm";
import AuthSplitLayout from "@/components/Auth/AuthSplitLayout";
import { safeInternalPath } from "@/lib/safe-redirect";

type SearchParams = Promise<{ next?: string | string[] }>;

async function LogInPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const rawNext = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  const next = safeInternalPath(rawNext);

  return (
    <AuthSplitLayout mode="sign-in">
      <LogInForm next={next} />
    </AuthSplitLayout>
  );
}

export default LogInPage;