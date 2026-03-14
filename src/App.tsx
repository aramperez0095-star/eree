import { useState } from 'react';
import ApiKeySelector from './components/ApiKeySelector';
import ImageToVideo from './components/ImageToVideo';
import GenerateImage from './components/GenerateImage';
import { Film, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function App() {
  const [isKeySelected, setIsKeySelected] = useState(false);
  const [activeTab, setActiveTab] = useState<'video' | 'image'>('video');

  if (!isKeySelected) {
    return <ApiKeySelector onKeySelected={() => setIsKeySelected(true)} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ARAN</h1>
              <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">AI Studio</p>
            </div>
          </div>
          
          <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('video')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === 'video' 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <Film size={16} />
              Imagen a Video
            </button>
            <button
              onClick={() => setActiveTab('image')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === 'image' 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <ImageIcon size={16} />
              Generar Imagen
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight mb-3">
            {activeTab === 'video' ? 'Comercial de Anuncio Luminoso' : 'Generador de Imágenes'}
          </h2>
          <p className="text-zinc-400 max-w-2xl text-lg">
            {activeTab === 'video' 
              ? 'Transforma una fotografía de un anuncio luminoso en un video comercial cinematográfico de 5 segundos usando Veo 3.1.' 
              : 'Crea imágenes de alta calidad con Nano Banana Pro (Gemini 3 Pro Image Preview) en resolución hasta 4K.'}
          </p>
        </div>

        {activeTab === 'video' ? <ImageToVideo /> : <GenerateImage />}
      </main>
    </div>
  );
}
