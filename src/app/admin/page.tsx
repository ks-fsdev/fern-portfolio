"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import GeneralTab from "./_components/GeneralTab";
import AboutMeTab from "./_components/AboutMeTab";
import ExperienceTab from "./_components/ExperienceTab";
import ContactTab from "./_components/ContactTab";
// 1. Import the new Inbox Tab
import InboxTab from "./_components/InboxTab";

export default function AdminDashboard() {
  const { user, isAdmin, loading, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("General");

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push("/login");
    }
  }, [isAdmin, loading, router]);

  if (loading || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center text-white bg-zinc-950">
        Loading Secure Environment...
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "General":
        return <GeneralTab />;
      case "About Me":
        return <AboutMeTab />;
      case "Experience":
        return <ExperienceTab />;
      case "Contact":
        return <ContactTab />;
      // 2. Add the switch case
      case "Inbox":
        return <InboxTab />;
      default:
        return <GeneralTab />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex items-center justify-between border-b border-zinc-800 pb-4">
          <h1 className="text-3xl font-bold">Portfolio Dashboard</h1>
          <button
            onClick={logout}
            className="rounded border border-zinc-700 px-4 py-2 text-sm transition-colors hover:bg-zinc-800">
            Log Out
          </button>
        </header>

        <main>
          <div className="flex gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
            {/* 3. Add Inbox to the mapping array */}
            {["General", "About Me", "Experience", "Contact", "Inbox"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`whitespace-nowrap px-4 py-2 rounded text-sm transition-colors ${
                    activeTab === tab
                      ? "bg-zinc-200 text-zinc-950 font-semibold"
                      : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-800"
                  }`}>
                  {tab}
                </button>
              ),
            )}
          </div>

          <div className="md:mt-10">{renderTabContent()}</div>
        </main>
      </div>
    </div>
  );
}
