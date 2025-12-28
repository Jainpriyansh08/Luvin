"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, UserPlus, Bell, Layers, Heart } from 'lucide-react';
import { Timeline } from './Timeline';
import { NudgeBoard } from './NudgeBoard';
import { InvitePartnerModal } from './InvitePartnerModal';

interface CapsuleClientProps {
    capsule: any;
    memories: any[];
    nudges: any[];
    userId: string;
}

export const CapsuleClient: React.FC<CapsuleClientProps> = ({ capsule, memories, nudges, userId }) => {
    const [view, setView] = useState<'timeline' | 'nudges'>('timeline');
    const [isInviteOpen, setIsInviteOpen] = useState(false);

    return (
        <main className="min-h-screen bg-gradient-to-b from-primary/5 to-white overflow-x-hidden">
            <header className="pt-10 pb-6 text-center relative max-w-5xl mx-auto px-4">
                <div className="absolute top-10 left-4">
                    <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors">
                        <ArrowLeft size={20} />
                        <span className="hidden sm:inline text-sm font-medium">Back</span>
                    </Link>
                </div>

                {/* Invite Button */}
                <div className="absolute top-8 right-4 flex gap-2">
                    <button
                        onClick={() => setIsInviteOpen(true)}
                        className="p-2 text-primary bg-primary/10 rounded-full hover:bg-primary/20 transition-colors"
                        title="Invite Partner"
                    >
                        <UserPlus size={20} />
                    </button>
                </div>

                <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary mb-2">{capsule.title}</h1>
                {capsule.description && (
                    <p className="font-sans text-gray-500 text-lg max-w-2xl mx-auto">{capsule.description}</p>
                )}

                {/* View Switcher Tabs */}
                <div className="flex justify-center mt-8 gap-4">
                    <button
                        onClick={() => setView('timeline')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all ${view === 'timeline'
                                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                : 'bg-white text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        <Layers size={18} />
                        Memories
                    </button>
                    <button
                        onClick={() => setView('nudges')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all ${view === 'nudges'
                                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                : 'bg-white text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        <Heart size={18} />
                        Forget Me Nots
                        {nudges.length > 0 && <span className="bg-white text-primary text-xs px-1.5 rounded-full">{nudges.length}</span>}
                    </button>
                </div>
            </header>

            {view === 'timeline' ? (
                <Timeline initialMemories={memories} capsuleId={capsule.id} />
            ) : (
                <NudgeBoard capsuleId={capsule.id} initialNudges={nudges} />
            )}

            <InvitePartnerModal
                isOpen={isInviteOpen}
                onClose={() => setIsInviteOpen(false)}
                capsuleId={capsule.id}
            />
        </main>
    );
};
