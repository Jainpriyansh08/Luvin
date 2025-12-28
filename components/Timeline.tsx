'use client';

import React, { useState } from 'react';
import { MemoryNode } from './MemoryNode';
import { AddMemoryModal } from './AddMemoryModal';
import { Plus } from 'lucide-react';
import { createMemory, updateMemory, deleteMemory } from '@/app/lib/actions';

interface Memory {
    id: string;
    title: string;
    date: string;
    description: string;
    images: string[];
}

interface TimelineProps {
    initialMemories: Memory[];
    capsuleId?: string; // Optional because initially it might be undefined in some contexts, but ideally required for adding
}

export const Timeline: React.FC<TimelineProps> = ({ initialMemories, capsuleId }) => {
    // We can use optimistic UI here, but for simplicity let's rely on revalidation.
    // Actually, let's keep local state synced with props for now.
    const [memories, setMemories] = useState<Memory[]>(initialMemories);

    // Sync with props if they change (revalidation)
    React.useEffect(() => {
        setMemories(initialMemories);
    }, [initialMemories]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMemory, setEditingMemory] = useState<Memory | null>(null);

    const handleSaveMemory = async (data: { title: string; date: string; description: string; images: string[] }) => {
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('date', data.date);
        formData.append('description', data.description);
        formData.append('images', JSON.stringify(data.images));
        if (capsuleId) {
            formData.append('capsuleId', capsuleId);
        }

        if (editingMemory) {
            await updateMemory(editingMemory.id, formData);
        } else {
            await createMemory(formData);
        }

        // Optimistic update (simple reload for now or re-fetch)
        // Since we are using server actions with revalidatePath, the router refresh might happen automatically 
        // if we were structurally correct, but 'memories' prop is updated by parent RSC. 
        // For client-side visual update without full reload, we could append locally.
        // For now, let's rely on standard Next.js revalidation flow (might need router.refresh() if passing down initialMemories only).
        // A simple way to sync is to trigger a router refresh.
    };

    const handleEdit = (memory: Memory) => {
        setEditingMemory(memory);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingMemory(null);
    };

    const handleDeleteMemory = async (id: string) => {
        if (window.confirm("Are you sure you want to delete this memory? This action cannot be undone.")) {
            try {
                // Optimistic update
                setMemories(prev => prev.filter(m => m.id !== id));
                await deleteMemory(id);
            } catch (error) {
                console.error("Failed to delete memory:", error);
                // Revert if failed (would need refetch or better optimistic handling, simple alert for now)
                alert("Failed to delete memory. Please reload.");
            }
        }
    };

    return (
        <div className="relative max-w-5xl mx-auto py-32 px-4">
            {/* Vertical Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary/30 transform -translate-x-1/2" />

            <div className="flex flex-col gap-24 pb-32">
                {memories.map((mem, idx) => {
                    const isLeft = idx % 2 === 0;
                    return (
                        <div key={mem.id} className={`flex items-center w-full ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}>
                            {/* Content Side */}
                            <div className="w-1/2 px-8 sm:px-12">
                                <MemoryNode
                                    {...mem}
                                    onEdit={() => handleEdit(mem)}
                                    onDelete={() => handleDeleteMemory(mem.id)}
                                />
                            </div>

                            {/* Center Dot */}
                            <div className="relative flex items-center justify-center w-0 z-10">
                                <div className="w-4 h-4 bg-primary rounded-full shadow-[0_0_0_4px_rgba(255,255,255,1)]" />
                            </div>

                            {/* Empty Space Side */}
                            <div className="w-1/2 px-12" />
                        </div>
                    );
                })}
            </div>

            {/* FAB */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-primary hover:bg-primary-light text-white rounded-full p-4 shadow-2xl transition-all hover:scale-110 z-40 cursor-pointer"
            >
                <Plus size={32} />
            </button>

            <AddMemoryModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveMemory}
                initialData={editingMemory || undefined}
                capsuleId={capsuleId} // Passing it down
            />
        </div>
    );
};
