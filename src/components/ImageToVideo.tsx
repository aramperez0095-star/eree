import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Upload, Film, Loader2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ImageToVideo() {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [loadingMessage, setLoadingMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultPrompt = "A cinematic commercial shot of a luminous 3D sign mounted on a building facade at night. The sign must remain exactly the same as the original image. Do not modify the typography, logo, colors, lighting or design of the letters. The AI should only simulate realistic camera movement and environmental depth.\n\nThe camera slowly moves forward toward the luminous letters, creating a professional advertising presentation of the sign. The illuminated letters emit a soft glow that subtly lights the surrounding surface of the building.\n\nSlight reflections appear on the acrylic or brushed metal surfaces of the letters, emphasizing their three dimensional shape and materials.\n\nThe environment remains realistic and unchanged, preserving the original architecture and surroundings from the source image.\n\nAdd cinematic depth of field, soft atmospheric lighting, and a very subtle sense of movement in the environment to create a natural filming effect.\n\nThe final result should look like a professional commercial video of a luminous sign installed on a building.";

  const [prompt, setPrompt] = useState(defaultPrompt);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Por favor, sube un archivo de imagen válido.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImage(base64String);
        setMimeType(file.type);
        setError(null);
        setVideoUrl(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateVideo = async () => {
    if (!image) {
      setError('Por favor, sube una imagen primero.');
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    setVideoUrl(null);
    setLoadingMessage('Iniciando generación de video...');

    try {
      // @ts-ignore
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey: apiKey as string });
      
      setLoadingMessage('Enviando solicitud a Veo 3.1...');
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        image: {
          imageBytes: image,
          mimeType: mimeType,
        },
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: aspectRatio
        }
      });

      setLoadingMessage('Procesando video. Esto puede tomar unos minutos...');
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        setLoadingMessage('Aún procesando... Creando movimiento cinematográfico...');
        operation = await ai.operations.getVideosOperation({operation: operation});
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      
      if (downloadLink) {
        setLoadingMessage('Descargando video final...');
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': apiKey as string,
          },
        });
        
        if (!response.ok) {
           throw new Error('No se pudo descargar el video generado.');
        }
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      } else {
        throw new Error('La API no devolvió una URL de video válida.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found") || err.message?.includes("PERMISSION_DENIED") || err.message?.includes("403")) {
         setError("Error de permisos. Asegúrate de que tu API Key tenga facturación habilitada y acceso a los modelos. Recarga la página para seleccionar otra API Key.");
      } else {
         setError(err.message || 'Error al generar el video. Intenta nuevamente.');
      }
    } finally {
      setIsGenerating(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column: Controls */}
      <div className="space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Upload className="text-indigo-400" size={20} />
            1. Sube tu Anuncio
          </h2>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${image ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/50'}`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
            {image ? (
              <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black/50">
                <img src={`data:${mimeType};base64,${image}`} alt="Preview" className="w-full h-full object-contain" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <span className="text-white font-medium flex items-center gap-2">
                    <Upload size={16} /> Cambiar Imagen
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ImageIcon className="text-zinc-400" size={24} />
                </div>
                <p className="text-zinc-300 font-medium">Haz clic para subir una imagen</p>
                <p className="text-zinc-500 text-sm mt-1">JPG, PNG, WEBP</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Film className="text-indigo-400" size={20} />
            2. Configuración
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Formato (Aspect Ratio)</label>
              <div className="flex gap-3">
                <button
                  onClick={() => setAspectRatio('16:9')}
                  className={`flex-1 py-2 px-4 rounded-lg border transition-all ${aspectRatio === '16:9' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  16:9 (Horizontal)
                </button>
                <button
                  onClick={() => setAspectRatio('9:16')}
                  className={`flex-1 py-2 px-4 rounded-lg border transition-all ${aspectRatio === '9:16' ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'}`}
                >
                  9:16 (Vertical)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Prompt Cinematográfico</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-48 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                placeholder="Describe el movimiento de cámara..."
              />
              <p className="text-xs text-zinc-500 mt-2">
                Este prompt está optimizado para mantener el diseño original y solo agregar movimiento de cámara.
              </p>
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
                <p className="text-indigo-300 font-medium">{loadingMessage}</p>
                <p className="text-zinc-500 text-sm mt-2 max-w-xs">
                  La generación de video con Veo puede tomar unos minutos. Por favor, no cierres esta ventana.
                </p>
              </motion.div>
            ) : videoUrl ? (
              <motion.div 
                key="video"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full"
              >
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full h-full object-contain"
                />
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-zinc-600 flex flex-col items-center"
              >
                <Film size={48} className="mb-3 opacity-20" />
                <p>El video generado aparecerá aquí</p>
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
          onClick={generateVideo}
          disabled={isGenerating || !image}
          className={`mt-6 w-full py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-2 ${
            isGenerating || !image 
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
            'Generar Video Comercial'
          )}
        </button>
      </div>
    </div>
  );
}
