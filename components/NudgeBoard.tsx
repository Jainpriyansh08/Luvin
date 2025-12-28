"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Smile, Image as ImageIcon, MessageCircle, Clock } from 'lucide-react';
import { sendNudge } from '@/app/lib/actions';

interface Nudge {
    id: string;
    type: 'mood' | 'text' | 'photo';
    content: string;
    created_at: string;
    sender: {
        full_name: string | null;
        avatar_url: string | null;
    } | null;
}

interface NudgeBoardProps {
    capsuleId: string;
    initialNudges: Nudge[];
}

export const NudgeBoard: React.FC<NudgeBoardProps> = ({ capsuleId, initialNudges }) => {
    const [nudges, setNudges] = useState<Nudge[]>(initialNudges);
    const [activeTab, setActiveTab] = useState<'send' | 'receive'>('receive');

    // Send State
    const [mood, setMood] = useState('');
    const [text, setText] = useState('');
    const [isSending, setIsSending] = useState(false);

    // Sync props
    useEffect(() => {
        setNudges(initialNudges);
    }, [initialNudges]);

    const handleSendMood = async (emoji: string) => {
        setIsSending(true);
        try {
            await sendNudge(capsuleId, 'mood', emoji);
            // Optimistic update would require user info, let's just rely on revalidate
            // or simple alert for now as revalidate happens on server action return
            alert("Mood sent!");
        } catch (e) {
            alert("Failed to send");
        } finally {
            setIsSending(false);
        }
    };

    const handleSendText = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        setIsSending(true);
        try {
            await sendNudge(capsuleId, 'text', text);
            setText('');
            alert("Message sent!");
        } catch (e) {
            alert("Failed to send");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto pb-20 px-4">

            {/* Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-full mb-8">
                <button
                    onClick={() => setActiveTab('receive')}
                    className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${activeTab === 'receive' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Forget Me Nots
                </button>
                <button
                    onClick={() => setActiveTab('send')}
                    className={`flex-1 py-2 text-sm font-bold rounded-full transition-all ${activeTab === 'send' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Send Nudge
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'send' ? (
                    <motion.div
                        key="send"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100"
                    >
                        <h3 className="text-xl font-serif font-bold text-gray-800 mb-6 text-center">Send a little love</h3>

                        <div className="space-y-8">
                            {/* Moods */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">Quick Mood</label>
                                <div className="flex justify-center gap-4 text-3xl">
                                    {['❤️', '🥺', '😤', '🤗', '🔥'].map(emoji => (
                                        <button
                                            key={emoji}
                                            disabled={isSending}
                                            onClick={() => handleSendMood(emoji)}
                                            className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-50 hover:bg-primary/10 hover:scale-125 transition-all"
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-gray-100" />

                            {/* Text */}
                            <form onSubmit={handleSendText}>
                                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">Message</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={text}
                                        onChange={(e) => setText(e.target.value)}
                                        placeholder="Thinking of you..."
                                        className="flex-1 bg-gray-50 rounded-full px-6 py-3 outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-gray-100"
                                    />
                                    <button
                                        type="submit"
                                        disabled={isSending || !text.trim()}
                                        className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-primary-light disabled:opacity-50 transition-colors"
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="receive"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-4"
                    >
                        {nudges.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <Smile size={48} className="mx-auto mb-3 opacity-20" />
                                <p>No nudges yet. Be the first to send one!</p>
                            </div>
                        ) : (
                            nudges.map((nudge) => (
                                <div key={nudge.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/20 to-purple-100 flex items-center justify-center shrink-0 text-primary font-bold">
                                        {nudge.sender?.full_name?.[0] || '?'}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <span className="text-sm font-bold text-gray-700">
                                                {nudge.sender?.full_name || 'Partner'}
                                            </span>
                                            <span className="text-xs text-gray-300 flex items-center gap-1">
                                                <Clock size={10} />
                                                {new Date(nudge.created_at).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <div className="mt-1 text-gray-600">
                                            {nudge.type === 'mood' && <span className="text-4xl block mt-2">{nudge.content}</span>}
                                            {nudge.type === 'text' && <p className="text-lg font-medium">{nudge.content}</p>}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
