"use client";

import { useApp } from "@/context/AppContext";
import Login from "@/components/Login";
import DashboardParent from "@/components/DashboardParent";
import DashboardKid from "@/components/DashboardKid";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { currentUser, isLoaded } = useApp();

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
      </div>
    )
  }

  if (!currentUser) {
    return <Login />;
  }

  return (
    <main>
      {currentUser.role === 'ADMIN' ? <DashboardParent /> : <DashboardKid />}
    </main>
  );
}
