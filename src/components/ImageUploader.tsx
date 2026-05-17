import { useState, useCallback } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ImageUploaderProps {
  onImageSelect: (file: File | null) => void;
  selectedImage: File | null;
}

export default function ImageUploader({ onImageSelect, selectedImage }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        onImageSelect(file);
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);
    }
  }, [onImageSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        onImageSelect(file);
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);
    }
  }, [onImageSelect]);

  const clear = () => {
    onImageSelect(null);
    setPreview(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-500">Input Image</h3>
        {selectedImage && (
            <button 
                onClick={clear}
                className="text-zinc-500 hover:text-white transition-colors p-1"
            >
                <X size={14} />
            </button>
        )}
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative aspect-video rounded-xl border-2 border-dashed transition-all duration-300 group ${
          isDragging 
            ? 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.2)]' 
            : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
        }`}
      >
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full p-2"
            >
                <img 
                    src={preview} 
                    alt="Preview" 
                    className="w-full h-full object-cover rounded-lg shadow-2xl"
                    referrerPolicy="no-referrer"
                />
            </motion.div>
          ) : (
            <motion.label 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
            >
              <input type="file" className="hidden" accept="image/*" onChange={handleFileInput} />
              <div className="p-4 rounded-full bg-zinc-800/50 group-hover:bg-zinc-700/50 transition-colors mb-3">
                <Upload size={24} className="text-zinc-400 group-hover:text-cyan-400 transition-colors" />
              </div>
              <p className="text-xs text-zinc-500 font-medium">DROP IMAGE OR CLICK TO BROWSE</p>
              <p className="text-[10px] text-zinc-600 mt-1 uppercase">JPG, PNG, WEBP (MAX 10MB)</p>
            </motion.label>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
