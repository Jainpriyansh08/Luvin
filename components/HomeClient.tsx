"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, ChevronRight, FolderHeart } from 'lucide-react'; // Changed Heart to FolderHeart for a nicer generic icon
import { AddCapsuleModal } from './AddCapsuleModal';

interface Capsule {
    id: string;
    title: string;
    description: string | null;
    cover_image: string | null;
    created_at: string;
}

interface HomeClientProps {
    initialCapsules: Capsule[];
}

export const HomeClient: React.FC<HomeClientProps> = ({ initialCapsules }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="max-w-5xl mx-auto px-4 pb-20">
            {/* Action Bar */}
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-medium text-gray-600">Your Capsules</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full shadow-lg shadow-primary/20 hover:bg-primary-light transition-all transform hover:scale-105"
                >
                    <Plus size={18} />
                    <span className="font-bold text-sm">New Capsule</span>
                </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {initialCapsules.map((capsule, index) => (
                    <Link key={capsule.id} href={`/capsule/${capsule.id}`}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ChevronRight className="text-gray-400" />
                            </div>

                            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
                                <FolderHeart size={24} />
                            </div>

                            <h3 className="font-serif text-xl font-bold text-gray-800 mb-2 truncate group-hover:text-primary transition-colors">{capsule.title}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2 min-h-[40px]">
                                {capsule.description || "No description provided."}
                            </p>

                            <div className="mt-4 pt-4 border-t border-gray-50 text-xs text-gray-400 font-medium">
                                Created {new Date(capsule.created_at).toLocaleDateString()}
                            </div>
                        </motion.div>
                    </Link>
                ))}

                {initialCapsules.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-white/50 rounded-3xl border border-dashed border-gray-200">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4 text-gray-300">
                            <FolderHeart size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-600">No capsules yet</h3>
                        <p className="text-gray-400 text-sm mt-1 mb-6">Create your first memory collection to get started.</p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-primary font-bold text-sm hover:underline"
                        >
                            Create one now
                        </button>
                    </div>
                )}
            </div>

            <AddCapsuleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};
