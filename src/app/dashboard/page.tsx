import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

async function DashboardAuthGate() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <DashboardClient userEmail={user?.email ?? ""} isAuthenticated={Boolean(user)} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07080a] flex items-center justify-center text-xs font-mono text-zinc-400">
          Loading AeroTrace Command Center...
        </div>
      }
    >
      <DashboardAuthGate />
    </Suspense>
  );
}
