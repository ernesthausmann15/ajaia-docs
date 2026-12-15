import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/ui/Toast";
import { CurrentUserProvider } from "@/components/CurrentUser";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // proxy.ts checks the cookie signature; this also checks that the user still exists.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <CurrentUserProvider user={user}>
      <ToastProvider>
        <Header user={user} />
        {children}
      </ToastProvider>
    </CurrentUserProvider>
  );
}
