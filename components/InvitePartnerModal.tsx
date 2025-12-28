"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, Mail } from 'lucide-react';
import { inviteUserToCapsule } from '@/app/lib/actions';

interface InvitePartnerModalProps {
    isOpen: boolean;
    onClose: () => void;
    capsuleId: string;
}

export const InvitePartnerModal: React.FC<InvitePartnerModalProps> = ({ isOpen, onClose, capsuleId }) => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [msg, setMsg] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        try {
            await inviteUserToCapsule(capsuleId, email);
            setStatus('success');
            setTimeout(() => {
                onClose();
                setEmail('');
                setStatus('idle');
            }, 1500);
        } catch (error: any) {
            setStatus('error');
            setMsg(error.message);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />
                    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm pointer-events-auto overflow-hidden"
                        >
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
                                <h2 className="text-lg font-serif font-bold text-gray-800 flex items-center gap-2">
                                    <UserPlus size={20} className="text-primary" />
                                    Invite Partner
                                </h2>
                                <button onClick={onClose} className="p-2 -mr-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-50 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                {status === 'success' ? (
                                    <div className="text-center py-4">
                                        <div className="text-green-500 font-bold mb-1">Invite Sent!</div>
                                        <p className="text-sm text-gray-500">They can now access this capsule.</p>
                                    </div>
                                ) : (
                                    <>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Partner's Email</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                                <input
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    placeholder="partner@example.com"
                                                    className="w-full bg-gray-50 rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all border border-gray-100"
                                                    required
                                                    autoFocus
                                                />
                                            </div>
                                        </div>

                                        {status === 'error' && (
                                            <div className="text-xs text-red-500 font-medium">
                                                {msg}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={status === 'loading'}
                                            className="w-full py-2 bg-primary hover:bg-primary-light text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
                                        >
                                            {status === 'loading' ? 'Sending...' : 'Send Invite'}
                                        </button>
                                    </>
                                )}
                            </form>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};
