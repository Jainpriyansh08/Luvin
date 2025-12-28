import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMemories, getCapsule, getNudges } from "@/app/lib/actions";
import { CapsuleClient } from "@/components/CapsuleClient";

export default async function CapsulePage({ params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login");
    }

    const { id } = await params;
    const capsule = await getCapsule(id);
    const memories = await getMemories(id);
    const nudges = await getNudges(id);

    if (!capsule) {
        return <div className="p-20 text-center">Capsule not found</div>;
    }

    return (
        <CapsuleClient
            capsule={capsule}
            memories={memories}
            nudges={nudges}
            userId={user.id}
        />
    );
}
