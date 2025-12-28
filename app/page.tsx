import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCapsules } from "@/app/lib/actions";
import { HomeClient } from "@/components/HomeClient";
import { LogOut } from "lucide-react";
import { signout } from "./login/actions";
import Link from "next/link";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  const capsules = await getCapsules();

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary/5 to-white overflow-x-hidden">
      <header className="pt-20 pb-10 text-center relative max-w-5xl mx-auto px-4">
        <div className="absolute top-4 right-4 sm:top-20 sm:right-0">
          <Link href="/profile" className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-100 shadow-sm hover:shadow-md">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            </div>
            My Profile
          </Link>
        </div>
        <h1 className="font-serif text-5xl font-bold text-primary mb-4">LoveLine.</h1>
        <p className="font-sans text-gray-500 text-lg">Your memories, beautifully threaded.</p>
      </header>

      <HomeClient initialCapsules={capsules} />
    </main>
  );
}
