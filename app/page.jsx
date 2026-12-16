import { getCurrentUser } from "@/lib/auth";
import Dashboard from "@/app/components/dashboard";
import PublicHome from "@/app/components/public-home";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) return <PublicHome />;
  return <Dashboard user={user} />;
}
