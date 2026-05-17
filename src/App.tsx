import { useState, useCallback, useMemo } from 'react';
import { 
  Camera, 
  RotateCw, 
  MoveVertical, 
  Search, 
  Maximize2, 
  Sparkles, 
  RotateCcw,
  Zap,
  Info,
  ChevronRight,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Camera3D from './components/Camera3D';
import ImageUploader from './components/ImageUploader';

interface GenerateResponse {
  imageUrl: string;
  message?: string;
  error?: string;
}

export default function App() {
  // State
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(25);
  const [zoom, setZoom] = useState(5);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'camera' | 'sliders'>('camera');

  // Preview URL for the input image
  const inputImageUrl = useMemo(() => {
    if (!selectedImage) return null;
    return URL.createObjectURL(selectedImage);
  }, [selectedImage]);

  // Handlers
  const handleGenerate = async () => {
    if (!selectedImage) {
      setError("Please upload an image first.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', selectedImage);
    formData.append('rotation', rotation.toString());
    formData.append('tilt', tilt.toString());
    formData.append('zoom', zoom.toString());
    formData.append('prompt', "Change the perspective and pose to match the specified camera angle. High detail, photorealistic.");

    try {
      const response = await fetch('/api/generate-pose', {
        method: 'POST',
        body: formData,
      });

      const data: GenerateResponse = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setGeneratedImage(data.imageUrl);
      }
    } catch (err) {
      setError("An unexpected error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  const resetParams = () => {
    setRotation(0);
    setTilt(25);
    setZoom(5);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30">
      {/* Header */}
      <header className="h-16 border-bottom border-white/5 flex items-center justify-between px-8 bg-zinc-900/20 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight uppercase">PoseVision <span className="text-cyan-400">AI</span></h1>
            <p className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase">Neural Pose Engine V2.4</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-4 text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
            <a href="#" className="hover:text-white transition-colors">Model Info</a>
            <span className="w-1 h-1 rounded-full bg-zinc-700" />
            <a href="#" className="text-cyan-400">V3 Preview</a>
          </nav>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-64px)] overflow-hidden">
        
        {/* Left Column: Upload & Controls */}
        <section className="lg:col-span-4 space-y-6 overflow-y-auto pr-4 custom-scrollbar">
          
          <ImageUploader 
            selectedImage={selectedImage}
            onImageSelect={setSelectedImage}
          />

          {/* Controller Card */}
          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-cyan-500 rounded-full" />
                <h3 className="text-xs font-mono uppercase tracking-widest">Global Parameters</h3>
              </div>
              <button 
                onClick={resetParams}
                className="p-1.5 rounded-md hover:bg-white/5 text-zinc-500 hover:text-cyan-400 transition-all"
                title="Reset Parameters"
              >
                <RotateCcw size={16} />
              </button>
            </div>

            {/* Tabs for different control types */}
            <div className="flex gap-4 border-b border-white/5">
                <button 
                   onClick={() => setActiveTab('camera')}
                   className={`pb-3 text-[10px] font-mono tracking-[0.1em] uppercase transition-all relative ${
                    activeTab === 'camera' ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'
                   }`}
                >
                    3D Camera Control
                    {activeTab === 'camera' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500" />}
                </button>
                <button 
                   onClick={() => setActiveTab('sliders')}
                   className={`pb-3 text-[10px] font-mono tracking-[0.1em] uppercase transition-all relative ${
                    activeTab === 'sliders' ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'
                   }`}
                >
                    Slider Controls
                    {activeTab === 'sliders' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500" />}
                </button>
            </div>

            <div className="space-y-6">
              {/* Rotation Slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase flex items-center gap-2">
                    <RotateCw size={12} className="text-cyan-500" />
                    Rotation
                  </label>
                  <span className="text-xs font-mono text-cyan-400">{rotation}°</span>
                </div>
                <input 
                  type="range" 
                  min="-180" 
                  max="180" 
                  value={rotation} 
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-cyan-500 focus:outline-none"
                />
              </div>

              {/* Vertical Tilt Slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase flex items-center gap-2">
                    <MoveVertical size={12} className="text-amber-500" />
                    Vertical Tilt
                  </label>
                  <span className="text-xs font-mono text-amber-400">{tilt}°</span>
                </div>
                <input 
                  type="range" 
                  min="-45" 
                  max="85" 
                  value={tilt} 
                  onChange={(e) => setTilt(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-amber-500 focus:outline-none"
                />
              </div>

              {/* Zoom Slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase flex items-center gap-2">
                    <Search size={12} className="text-purple-500" />
                    Distance / Zoom
                  </label>
                  <span className="text-xs font-mono text-purple-400">{zoom}</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  step="0.1"
                  value={zoom} 
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3"
                >
                  <Info size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] text-red-200 leading-relaxed font-mono uppercase">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="pt-2">
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !selectedImage}
                className={`w-full py-4 rounded-xl font-mono text-[10px] tracking-[0.2em] uppercase flex items-center justify-center gap-3 transition-all relative overflow-hidden group ${
                  isGenerating || !selectedImage
                    ? 'bg-zinc-800 text-zinc-600' 
                    : 'bg-white text-black hover:bg-cyan-500 hover:text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-cyan-500/30'
                }`}
              >
                {isGenerating ? (
                    <>
                        <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        Processing Pose Data...
                    </>
                ) : (
                    <>
                        <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
                        Synthesize New Angle
                    </>
                )}
                {/* Visual scanning effect */}
                {!isGenerating && selectedImage && (
                    <motion.div 
                        initial={{ left: '-100%' }}
                        whileHover={{ left: '120%' }}
                        transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1 }}
                        className="absolute top-0 bottom-0 w-8 bg-white/20 -skew-x-12 filter blur-md"
                    />
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Visualizer & Result */}
        <section className="lg:col-span-8 flex flex-col gap-8 h-full">
          
          {/* Main Visualizer Stage */}
          <div className="flex-1 min-h-0 relative group">
            <Camera3D 
              rotation={rotation}
              tilt={tilt}
              zoom={zoom}
              imageUrl={inputImageUrl}
            />
            
            {/* HUD Overlay */}
            <div className="absolute top-6 right-6 p-4 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 space-y-4 pointer-events-none">
                <div className="space-y-1">
                    <p className="text-[9px] text-zinc-500 font-mono uppercase">System Integrity</p>
                    <div className="flex gap-1">
                        {Array.from({ length: 40 }).map((_, i) => (
                            <div key={i} className={`w-0.5 h-3 rounded-full ${i < 32 ? 'bg-cyan-500' : 'bg-zinc-800'}`} />
                        ))}
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="space-y-0.5">
                        <p className="text-[9px] text-zinc-500 font-mono uppercase">Render Eng.</p>
                        <p className="text-[10px] text-white font-mono uppercase">Gemini 3.1 Pro</p>
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-[9px] text-zinc-500 font-mono uppercase">Latent Res.</p>
                        <p className="text-[10px] text-white font-mono uppercase">1024 x 1024</p>
                    </div>
                </div>
            </div>

            {/* Model Preview Section */}
            <AnimatePresence>
              {generatedImage && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 bg-black/90 p-12 flex flex-col items-center justify-center z-40"
                >
                  <div className="relative group/result max-w-2xl w-full">
                    <motion.div 
                        animate={{ boxShadow: ["0 0 20px rgba(6,182,212,0.1)", "0 0 40px rgba(6,182,212,0.3)", "0 0 20px rgba(6,182,212,0.1)"] }}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="rounded-3xl overflow-hidden border border-white/20 shadow-2xl relative"
                    >
                        <img 
                            src={generatedImage} 
                            alt="Generated" 
                            className="w-full aspect-square object-cover"
                            referrerPolicy="no-referrer"
                        />
                        {/* Download button on image */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover/result:opacity-100 transition-opacity">
                             <a 
                                href={generatedImage} 
                                download="posevision-ai-render.png"
                                className="p-3 bg-black/60 rounded-full hover:bg-white text-white hover:text-black transition-all flex items-center justify-center shadow-2xl"
                             >
                                <Download size={20} />
                             </a>
                        </div>
                    </motion.div>

                    <div className="mt-8 flex items-center justify-between w-full">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20">
                            <Sparkles size={20} className="text-cyan-400" />
                        </div>
                        <div>
                            <p className="text-sm font-bold tracking-tight">Render Complete</p>
                            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">Post-processing finalized</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setGeneratedImage(null)}
                        className="px-6 py-3 rounded-full border border-white/10 text-[10px] font-mono uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                      >
                        New Transformation
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Info Bar */}
          <div className="h-12 bg-zinc-900/40 rounded-xl border border-white/5 flex items-center justify-between px-6 px-1">
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <p className="text-[9px] font-mono text-zinc-500 uppercase">System Ready</p>
                </div>
                <div className="w-px h-3 bg-zinc-800" />
                <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
                    ACTIVE SENSOR: {selectedImage ? 'DATA_SYNC' : 'WAITING_FOR_UPLINK'}
                </p>
             </div>
             
             <button className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors group">
                <p className="text-[9px] font-mono uppercase">Full Specs</p>
                <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
             </button>
          </div>
        </section>
      </main>

      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-900/10 filter blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/10 filter blur-[120px] rounded-full" />
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
}
