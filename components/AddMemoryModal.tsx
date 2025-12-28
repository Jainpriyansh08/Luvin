'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface AddMemoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { title: string; date: string; description: string; images: string[]; capsuleId?: string }) => Promise<void>;
    initialData?: {
        id: string;
        title: string;
        date: string;
        description: string;
        images?: string[];
    };
    capsuleId?: string;
}

export const AddMemoryModal: React.FC<AddMemoryModalProps> = ({ isOpen, onClose, onSave, initialData, capsuleId }) => {
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const [newFiles, setNewFiles] = useState<{ file: File; preview: string }[]>([]);

    // Combined for display
    const allImages = [...existingImages, ...newFiles.map(f => f.preview)];

    const [isUploading, setIsUploading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
            // Cleanup object URLs to avoid memory leaks
            newFiles.forEach(f => URL.revokeObjectURL(f.preview));
        };
    }, [isOpen]);

    React.useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setTitle(initialData.title);
                setDate(initialData.date);
                setDescription(initialData.description);
                setExistingImages(initialData.images || []);
            } else {
                setTitle('');
                setDate('');
                setDescription('');
                setExistingImages([]);
            }
            // Always reset new files when opening/switching
            setNewFiles([]);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
        setErrorMsg(null);
    }, [isOpen, initialData]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files);
            const newFileEntries = files.map(file => ({
                file,
                preview: URL.createObjectURL(file)
            }));
            setNewFiles(prev => [...prev, ...newFileEntries]);
        }
    };

    const handleRemoveImage = (index: number) => {
        if (index < existingImages.length) {
            // It's an existing image
            setExistingImages(prev => prev.filter((_, i) => i !== index));
        } else {
            // It's a new file
            const newFileIndex = index - existingImages.length;
            setNewFiles(prev => {
                const fileToRemove = prev[newFileIndex];
                if (fileToRemove) URL.revokeObjectURL(fileToRemove.preview);
                return prev.filter((_, i) => i !== newFileIndex);
            });
        }
    };

    const uploadImage = async (file: File) => {
        try {
            const supabase = createClient();
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage.from('memories').upload(filePath, file);

            if (uploadError) {
                console.error("Storage upload error:", uploadError);
                throw uploadError;
            }

            const { data } = supabase.storage.from('memories').getPublicUrl(filePath);
            return data.publicUrl;
        } catch (err) {
            console.error("Upload exception:", err);
            return null;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUploading(true);
        setErrorMsg(null);

        try {
            let uploadedImageUrls: string[] = [];

            // Upload ONLY the files currently in newFiles state
            for (const entry of newFiles) {
                const url = await uploadImage(entry.file);
                if (url) {
                    uploadedImageUrls.push(url);
                } else {
                    throw new Error("Failed to upload one of the images.");
                }
            }

            // Combine remaining existing images + newly uploaded ones
            const finalImages = [...existingImages, ...uploadedImageUrls];

            await onSave({ title, date, description, images: finalImages, capsuleId });

            // Success cleanup
            setTitle('');
            setDate('');
            setDescription('');
            setExistingImages([]);
            setNewFiles([]);
            if (fileInputRef.current) fileInputRef.current.value = '';
            onClose();
        } catch (error: any) {
            console.error("Failed to save memory:", error);
            setErrorMsg(error.message || "Failed to save memory. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Modal Container - Centered */}
                    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none p-4">
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[85vh] pointer-events-auto overflow-hidden"
                        >
                            {/* Fixed Header */}
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
                                <h2 className="text-xl font-serif font-bold text-gray-800">
                                    {initialData ? 'Edit Memory' : 'Add New Memory'}
                                </h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 -mr-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="p-6 overflow-y-auto flex-1">
                                <form id="memory-form" onSubmit={handleSubmit} className="space-y-6">

                                    {errorMsg && (
                                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                                            {errorMsg}
                                        </div>
                                    )}

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</label>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="w-full text-lg font-serif font-bold border-b border-gray-200 focus:border-primary outline-none py-2 placeholder-gray-300 transition-colors"
                                            placeholder="e.g. A windy day in Paris"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</label>
                                        <input
                                            type="date"
                                            value={date}
                                            onChange={(e) => setDate(e.target.value)}
                                            className="w-full bg-gray-50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium text-gray-700"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</label>
                                        <textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full bg-gray-50 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all min-h-[120px] resize-none leading-relaxed"
                                            placeholder="Capture the details..."
                                            required
                                        />
                                    </div>

                                    {/* Images */}
                                    <div className="space-y-3">
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Photos</label>

                                        {/* Preview Grid */}
                                        {allImages.length > 0 && (
                                            <div className="grid grid-cols-3 gap-2">
                                                {allImages.map((img, idx) => (
                                                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-100 group">
                                                        <img src={img} alt="Preview" className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveImage(idx)}
                                                            className="absolute top-1 right-1 bg-white/90 text-gray-600 rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                                                        >
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Upload Button */}
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center text-gray-400 hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer group h-24"
                                        >
                                            <ImageIcon className="group-hover:scale-110 transition-transform mb-1" size={20} />
                                            <span className="text-xs font-medium">Add Photos</span>
                                        </div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            accept="image/*"
                                            multiple
                                            className="hidden"
                                        />
                                    </div>
                                </form>
                            </div>


                            {/* Fixed Footer */}
                            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3 shrink-0">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    form="memory-form"
                                    disabled={isUploading}
                                    className="px-6 py-2 bg-primary hover:bg-primary-light text-white text-sm font-bold rounded-lg shadow-lg shadow-primary/20 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isUploading && <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                                    {isUploading ? 'Saving...' : 'Save Memory'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};
