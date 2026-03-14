import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Image as ImageIcon, Loader2, AlertCircle, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function GenerateImage() {
  const [prompt, setPrompt] = useState('');
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '3:4' | '4:3'>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError('Por favor, ingresa un prompt para generar la imagen.');
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    setImageUrl(null);

    try {
      // @ts-ignore
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey: apiKey as string });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [
            { text: prompt }
          ]
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: imageSize
          }
        }
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          const url = `data:${part.inlineData.mimeType || 'image/png'};base64,${base64EncodeString}`;
          setImageUrl(url);
          foundImage = true;
          break;
        }
      }
      
      if (!foundImage) {
        throw new Error('La IA no devolvió ninguna imagen.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found") || err.message?.includes("PERMISSION_DENIED") || err.message?.includes("403")) {
         setError("Error de permisos. Asegúrate de que tu API Key tenga facturación habilitada y acceso a los modelos. Recarga la página para seleccionar otra API Key.");
      } else {
         setError(err.message || 'Error al generar la imagen. Intenta nuevamente.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column: Controls */}
      <div className="space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Wand2 className="text-indigo-400" size={20} />
            1. Describe tu Imagen
          </h2>
          
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-32 bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
            placeholder="Ej: Un anuncio luminoso 3D de neón con la palabra 'ARAN' en una calle lluviosa estilo cyberpunk..."
          />
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <ImageIcon className="text-indigo-400" size={20} />
            2. Configuración
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-3">Resolución (Image Size)</label>
              <div className="flex gap-3">
                {['1K', '2K', '4K'].map((size) => (
                  <button
                    key={size}
                    onClick={() => setImageSize(size as any)}
                    className={`flex-1 py-2 px-4 rounded-lg border transition-all ${imageSize === size ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-3">Formato (Aspect Ratio)</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: '1:1', label: 'Cuadrado' },
                  { value: '16:9', label: 'Horizontal' },
                  { value: '9:16', label: 'Vertical' },
                  { value: '4:3', label: 'Clásico' },
                  { value: '3:4', label: 'Retrato' }
                ].map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value as any)}
                    className={`py-2 px-3 rounded-lg border text-sm transition-all ${aspectRatio === ratio.value ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                  >
                    {ratio.value}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Result */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
        <h2 className="text-xl font-semibold mb-4">Resultado</h2>
        
        <div className="flex-1 bg-zinc-950 rounded-xl border border-zinc-800 flex flex-col items-center justify-center relative overflow-hidden min-h-[400px]">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center text-center p-6"
              >
                <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
                <p className="text-indigo-300 font-medium">Generando imagen...</p>
                <p className="text-zinc-500 text-sm mt-2 max-w-xs">
                  Procesando con Gemini 3 Pro Image Preview.
                </p>
              </motion.div>
            ) : imageUrl ? (
              <motion.div 
                key="image"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full flex items-center justify-center p-4"
              >
                <img 
                  src={imageUrl} 
                  alt="Generada por IA" 
                  className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-zinc-600 flex flex-col items-center"
              >
                <ImageIcon size={48} className="mb-3 opacity-20" />
                <p>La imagen generada aparecerá aquí</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3 text-red-400">
            <AlertCircle className="shrink-0 mt-0.5" size={18} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <button
          onClick={generateImage}
          disabled={isGenerating || !prompt.trim()}
          className={`mt-6 w-full py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-2 ${
            isGenerating || !prompt.trim() 
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
          }`}
        >
          {isGenerating ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Generando...
            </>
          ) : (
            'Generar Imagen'
          )}
        </button>
      </div>
    </div>
  );
}
