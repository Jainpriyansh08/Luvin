
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/app/lib/actions";
import { ArrowLeft, User, FolderHeart, Image as ImageIcon, LogOut } from "lucide-react";
import Link from "next/link";
import { signout } from "../login/actions";

export default async function ProfilePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login");
    }

    const profile = await getProfile();

    if (!profile) {
        return <div className="p-20 text-center">Profile not found</div>;
    }

    return (
        <main className="min-h-screen bg-gradient-to-b from-primary/5 to-white overflow-x-hidden">
            <header className="pt-10 pb-6 relative max-w-3xl mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                    <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors">
                        <ArrowLeft size={20} />
                        <span className="text-sm font-medium">Back to Home</span>
                    </Link>

                    <form action={signout}>
                        <button className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors bg-red-50 hover:bg-red-100 px-4 py-2 rounded-full">
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </form>
                </div>

                <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100/50">
                    <div className="flex flex-col md:flex-row items-center gap-8">
                        {/* Avatar */}
                        <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary to-purple-400 p-1 shadow-lg">
                            <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                                {profile.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={48} className="text-gray-300" />
                                )}
                            </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-left space-y-2">
                            <h1 className="font-serif text-3xl font-bold text-gray-800">
                                {profile.full_name || "Memory Keeper"}
                            </h1>
                            <p className="text-gray-500 font-medium">{profile.email}</p>
                            <div className="flex items-center justify-center md:justify-start gap-2 text-xs text-primary bg-primary/10 px-3 py-1 rounded-full w-fit mx-auto md:mx-0">
                                <span>Free Plan</span>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 mt-12">
                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center justify-center gap-2 group hover:bg-primary/5 transition-colors">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-primary group-hover:scale-110 transition-transform">
                                <FolderHeart size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-800">{profile.stats.capsules}</span>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Capsules</span>
                        </div>

                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center justify-center gap-2 group hover:bg-primary/5 transition-colors">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-purple-500 group-hover:scale-110 transition-transform">
                                <ImageIcon size={20} />
                            </div>
                            <span className="text-2xl font-bold text-gray-800">{profile.stats.memories}</span>
                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Memories</span>
                        </div>
                    </div>
                </div>
            </header>
        </main>
    );
}
