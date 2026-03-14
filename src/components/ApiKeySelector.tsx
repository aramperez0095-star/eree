import { useState, useEffect } from 'react';
import { Key } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

export default function ApiKeySelector({ onKeySelected }: ApiKeySelectorProps) {
  const [hasKey, setHasKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      try {
        // @ts-ignore
        if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
          setHasKey(true);
          onKeySelected();
        }
      } catch (err) {
        console.error("Error checking API key:", err);
      }
    };
    checkKey();
  }, [onKeySelected]);

  const handleSelectKey = async () => {
    try {
      setError(null);
      // @ts-ignore
      if (window.aistudio) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        // Assume success as per platform constraints
        setHasKey(true);
        onKeySelected();
      } else {
        setError("El entorno de AI Studio no está disponible.");
      }
    } catch (err) {
      console.error("Error selecting API key:", err);
      setError("Hubo un error al seleccionar la API Key.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-indigo-500/10 text-indigo-400 rounded-full flex items-center justify-center mb-6">
          <Key size={32} />
        </div>
        <h1 className="text-3xl font-bold mb-2 tracking-tight">ARAN</h1>
        <p className="text-zinc-400 mb-8 leading-relaxed">
          Para generar videos cinematográficos y renders de alta calidad, necesitas configurar tu API Key de Gemini.
        </p>
        
        {error && (
          <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <button 
          onClick={handleSelectKey}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all duration-200 shadow-lg shadow-indigo-500/20"
        >
          Seleccionar API Key
        </button>
        
        <p className="mt-6 text-xs text-zinc-500">
          Asegúrate de usar un proyecto con facturación habilitada. <br />
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noreferrer" 
            className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
          >
            Documentación de Facturación
          </a>
        </p>
      </div>
    </div>
  );
}
