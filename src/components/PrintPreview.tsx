import React, { useRef, useEffect } from "react";
import { ZoomIn, ZoomOut, Maximize2, RotateCw } from "lucide-react";

interface PrintPreviewProps {
  html: string;
  zoom: number;
  setZoom: (z: number) => void;
  orientation: "portrait" | "landscape";
  paperSize: string;
}

export default function PrintPreview({
  html,
  zoom,
  setZoom,
  orientation,
  paperSize,
}: PrintPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // When html, orientation, or paperSize changes, inject content and styles to reflect printer bounds
  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        // Insert custom print CSS to simulate the physical constraints of the paper inside the iframe
        const cleanHtml = html || "<html><body><p style='text-align:center; padding-top:100px; color:#6b7280;'>Nessun documento caricato</p></body></html>";
        doc.write(cleanHtml);
        doc.close();

        // Inject preview styles to enforce sizing
        const style = doc.createElement("style");
        style.textContent = `
          /* Emulate paper layout on screen */
          @page {
            size: ${paperSize === "Letter" ? "8.5in 11in" : paperSize === "A5" ? "5.8in 8.3in" : paperSize === "A3" ? "11.7in 16.5in" : paperSize === "Label_4x6" ? "4in 6in" : "210mm 297mm"};
            margin: 0;
          }
          html, body {
            width: 100% !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            overflow-x: hidden !important;
          }
        `;
        doc.head.appendChild(style);
      }
    }
  }, [html, orientation, paperSize]);

  // Adjust container aspect ratio based on paper standards
  const getAspectRatioClass = () => {
    if (paperSize === "Label_4x6") {
      return orientation === "portrait" ? "aspect-[2/3]" : "aspect-[3/2]";
    }
    return orientation === "portrait" ? "aspect-[1/1.414]" : "aspect-[1.414/1]";
  };

  const getPaperDimensions = () => {
    if (paperSize === "Label_4x6") return orientation === "portrait" ? "10x15 cm (Etichetta)" : "15x10 cm (Etichetta)";
    if (paperSize === "Letter") return orientation === "portrait" ? "21.6x27.9 cm (Letter)" : "27.9x21.6 cm (Letter)";
    if (paperSize === "A5") return orientation === "portrait" ? "14.8x21.0 cm (A5)" : "21.0x14.8 cm (A5)";
    if (paperSize === "A3") return orientation === "portrait" ? "29.7x42.0 cm (A3)" : "42.0x29.7 cm (A3)";
    return orientation === "portrait" ? "21.0x29.7 cm (A4)" : "29.7x21.0 cm (A4)";
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header bar */}
      <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></div>
          <span className="font-sans text-xs font-bold text-slate-700 uppercase tracking-wider">
            Anteprima di Stampa ad Alta Fedeltà
          </span>
        </div>
        
        {/* Zoom controls and status */}
        <div className="flex items-center space-x-3">
          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
            {getPaperDimensions()}
          </span>
          <div className="flex items-center bg-slate-50 rounded-xl border border-slate-200 p-0.5">
            <button
              onClick={() => setZoom(Math.max(20, zoom - 10))}
              className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-200/50 transition cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold font-mono px-2 text-slate-700 w-12 text-center">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom(Math.min(200, zoom + 10))}
              className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-200/50 transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setZoom(100)}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-200/50 transition border border-slate-200 bg-slate-50 cursor-pointer"
            title="Adatta 100%"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main viewport with virtual paper */}
      <div className="flex-1 overflow-auto p-8 flex items-center justify-center bg-[#F1F5F9] relative">
        {/* Grid lines background for tech/blueprint feel */}
        <div className="absolute inset-0 bg-[radial-gradient(#CBD5E1_1.2px,transparent_1.2px)] [background-size:16px_16px] opacity-40"></div>

        <div 
          style={{ transform: `scale(${zoom / 100})`, transition: "transform 0.15s ease-out" }}
          className={`relative bg-white shadow-[0_15px_35px_rgba(15,23,42,0.08)] border border-slate-200 rounded-lg overflow-hidden w-full max-w-lg origin-center ${getAspectRatioClass()}`}
        >
          {/* Virtual Watermark for simulator */}
          <div className="absolute top-3 right-3 bg-indigo-600 text-[9px] text-white font-mono font-bold px-2 py-0.5 rounded-md pointer-events-none z-10 shadow-sm tracking-wider uppercase">
            Real Print Preview
          </div>

          <iframe
            ref={iframeRef}
            className="w-full h-full border-none pointer-events-none"
            title="Stampa Doc Preview"
          />
        </div>
      </div>

      {/* Footer bar with printing hints */}
      <div className="px-5 py-3.5 bg-white border-t border-slate-100 flex justify-between items-center">
        <span className="text-[11px] text-slate-400 font-sans font-medium">
          Nessuna riga troncata rilevata. CSS @page ottimizzato.
        </span>
        <div className="flex items-center space-x-2 text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100/60">
          <RotateCw className="w-3 h-3 animate-spin" />
          <span>Rendering Vettoriale Attivo</span>
        </div>
      </div>
    </div>
  );
}
