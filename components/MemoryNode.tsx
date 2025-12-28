import React from 'react';
import { motion } from 'framer-motion';
import { Pencil, Trash2 } from 'lucide-react';
import { MemoryCarousel } from './MemoryCarousel';

interface MemoryNodeProps {
    title: string;
    date: string;
    description: string;
    images: string[];
    onEdit?: () => void;
    onDelete?: () => void;
}

export const MemoryNode: React.FC<MemoryNodeProps> = ({ title, date, description, images, onEdit, onDelete }) => {
    return (
        <motion.div
            className="bg-white/70 backdrop-blur-md border border-white/50 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 relative"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
        >
            <div className="aspect-video bg-gray-100 rounded-xl mb-6 overflow-hidden relative group">
                <MemoryCarousel images={images} title={title} />
            </div>
            <div className="text-center relative group/card">
                <p className="font-serif italic text-primary/80 mb-2 font-medium">{date}</p>
                <h3 className="font-serif text-3xl font-bold mb-3 text-gray-800">{title}</h3>
                <p className="text-gray-600 font-medium leading-relaxed">{description}</p>

                <div className="absolute top-0 right-0 flex gap-2 opacity-0 group-hover/card:opacity-100 transition-opacity">
                    {onEdit && (
                        <button
                            onClick={onEdit}
                            className="p-2 text-gray-400 hover:text-primary transition-colors"
                            title="Edit Memory"
                        >
                            <Pencil size={18} />
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={onDelete}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            title="Delete Memory"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};
