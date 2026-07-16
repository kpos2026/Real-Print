import React, { useState } from "react";
import { Printer as PrinterIcon, Copy, FileText, Layout, RefreshCw, Settings, Sliders, ChevronDown, Check, Terminal, Play } from "lucide-react";
import { Printer, PrintSettings } from "../types";

interface PrintDialogProps {
  printers: Printer[];
  settings: PrintSettings;
  setSettings: React.Dispatch<React.SetStateAction<PrintSettings>>;
  onDirectPrint: () => void;
  onRefreshPrinters: () => void;
  isAgentConnected: boolean;
  isPrinting: boolean;
}

export default function PrintDialog({
  printers,
  settings,
  setSettings,
  onDirectPrint,
  onRefreshPrinters,
  isAgentConnected,
  isPrinting,
}: PrintDialogProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showJsonPayload, setShowJsonPayload] = useState(false);

  // Selected printer object
  const currentPrinter = printers.find((p) => p.id === settings.printerId) || printers[0];

  const updateSetting = <K extends keyof PrintSettings>(key: K, value: PrintSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Generate the raw Native Messaging payload for previewing
  const getRawPayloadJson = () => {
    return JSON.stringify(
      {
        command: "print",
        settings: {
          printerId: settings.printerId,
          copies: settings.copies,
          pages: settings.pages,
          customPagesRange: settings.pages === "custom" ? settings.customPagesRange : "all",
          orientation: settings.orientation,
          paperSize: settings.paperSize,
          scaling: settings.scaling,
          customScale: settings.scaling === "custom" ? settings.customScale : 100,
          duplex: settings.duplex,
          collate: settings.collate,
          colorMode: settings.colorMode,
          quality: settings.quality,
          margins: settings.margins,
        },
        timestamp: new Date().toISOString(),
      },
      null,
      2
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col h-full font-sans">
      {/* Title */}
      <div className="px-5 py-4 bg-white border-b border-slate-100 flex justify-between items-center">
        <div className="flex items-center space-x-2.5">
          <PrinterIcon className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xs font-bold text-slate-800 tracking-wide uppercase">
            Pannello di Stampa Professionale
          </h2>
        </div>
        <button
          onClick={() => setShowJsonPayload(!showJsonPayload)}
          className="text-xs font-mono font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-xl transition cursor-pointer"
          title="Mostra payload JSON"
        >
          <Terminal className="w-3.5 h-3.5 text-indigo-600" />
          <span>{showJsonPayload ? "Nascondi JSON" : "Vedi JSON"}</span>
        </button>
      </div>

      {/* Form content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        
        {/* Row 1: Printer Selection */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
              <span>Stampante di Destinazione</span>
            </label>
            <button
              onClick={onRefreshPrinters}
              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-1 transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Sincronizza Stampanti</span>
            </button>
          </div>
          <div className="relative">
            <select
              value={settings.printerId}
              onChange={(e) => updateSetting("printerId", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 px-3 py-2.5 rounded-xl text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all cursor-pointer font-medium"
            >
              {printers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.isDefault ? "(Predefinita)" : ""} ({p.type})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
          </div>

          {/* Printer status details */}
          {currentPrinter && (
            <div className="flex items-center justify-between bg-slate-50 rounded-xl p-3 border border-slate-200/60 text-xs">
              <div className="flex items-center space-x-2">
                <span className={`w-2 h-2 rounded-full ${
                  currentPrinter.status === "idle" ? "bg-emerald-500" :
                  currentPrinter.status === "printing" ? "bg-blue-500 animate-pulse" :
                  currentPrinter.status === "offline" ? "bg-slate-400" : "bg-rose-500"
                }`}></span>
                <span className="text-slate-600 font-mono text-[11px] font-medium">{currentPrinter.id}</span>
              </div>
              <span className="text-slate-400 font-sans text-[11px] font-medium">
                {currentPrinter.location ? `Loc: ${currentPrinter.location}` : "Porta locale USB/Spooler"}
              </span>
            </div>
          )}
        </div>

        {/* Row 2: Copies & Color Mode */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Numero Copie</span>
            </label>
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:bg-white transition-all">
              <button
                type="button"
                onClick={() => updateSetting("copies", Math.max(1, settings.copies - 1))}
                className="px-3 py-2 text-slate-400 hover:text-slate-800 hover:bg-slate-200/50 transition text-sm font-bold cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="99"
                value={settings.copies}
                onChange={(e) => updateSetting("copies", Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full text-center bg-transparent border-none text-slate-800 font-bold text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => updateSetting("copies", settings.copies + 1)}
                className="px-3 py-2 text-slate-400 hover:text-slate-800 hover:bg-slate-200/50 transition text-sm font-bold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span>Colore</span>
            </label>
            <div className="grid grid-cols-2 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
              <button
                onClick={() => updateSetting("colorMode", "color")}
                className={`py-1.5 text-xs font-bold rounded-lg transition ${
                  settings.colorMode === "color"
                    ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                A Colori
              </button>
              <button
                onClick={() => updateSetting("colorMode", "monochrome")}
                className={`py-1.5 text-xs font-bold rounded-lg transition ${
                  settings.colorMode === "monochrome"
                    ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                B/N (Monocr.)
              </button>
            </div>
          </div>
        </div>

        {/* Row 3: Page range Selection */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Pagine da Stampare</span>
          </label>
          
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "all", label: "Tutte" },
              { id: "current", label: "Corrente" },
              { id: "custom", label: "Intervallo" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => updateSetting("pages", opt.id as any)}
                className={`py-2 px-1 text-xs rounded-xl border text-center transition font-bold cursor-pointer ${
                  settings.pages === opt.id
                    ? "bg-indigo-50 text-indigo-600 border-indigo-300 shadow-sm"
                    : "bg-slate-50 text-slate-500 border-slate-100 hover:text-slate-800 hover:border-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {settings.pages === "custom" && (
            <div className="space-y-1.5 pt-1">
              <input
                type="text"
                placeholder="Esempio: 1, 3, 5-12, 14"
                value={settings.customPagesRange}
                onChange={(e) => updateSetting("customPagesRange", e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 px-3 py-2 rounded-xl text-xs font-mono placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
              />
              <p className="text-[10px] text-slate-400 italic font-medium">
                Digita i numeri di pagina e/o intervalli separati da virgole.
              </p>
            </div>
          )}
        </div>

        {/* Row 4: Page Sizing & Orientation */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
              <Layout className="w-3.5 h-3.5 text-slate-400" />
              <span>Orientamento</span>
            </label>
            <div className="grid grid-cols-2 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
              <button
                onClick={() => updateSetting("orientation", "portrait")}
                className={`py-1.5 text-xs font-bold rounded-lg transition ${
                  settings.orientation === "portrait"
                    ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Verticale
              </button>
              <button
                onClick={() => updateSetting("orientation", "landscape")}
                className={`py-1.5 text-xs font-bold rounded-lg transition ${
                  settings.orientation === "landscape"
                    ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Orizzontale
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
              <span>Formato Carta</span>
            </label>
            <div className="relative">
              <select
                value={settings.paperSize}
                onChange={(e) => updateSetting("paperSize", e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs appearance-none focus:outline-none cursor-pointer focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all font-medium"
              >
                <option value="A4">A4 (210 x 297 mm)</option>
                <option value="Letter">Letter (8.5 x 11 in)</option>
                <option value="A3">A3 (297 x 420 mm)</option>
                <option value="A5">A5 (148 x 210 mm)</option>
                <option value="Label_4x6">Etichetta Termica (4x6 in)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 5: Page Scaling Options */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Gestione Dimensioni e Ridimensionamento
          </label>
          <div className="relative">
            <select
              value={settings.scaling}
              onChange={(e) => updateSetting("scaling", e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3 py-2.5 rounded-xl text-xs appearance-none focus:outline-none cursor-pointer focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all font-medium"
            >
              <option value="fit">Adatta all'area stampabile (Consigliato)</option>
              <option value="shrink">Riduci solo pagine sovradimensionate</option>
              <option value="actual">Dimensioni effettive (Nessuna scala)</option>
              <option value="custom">Scala Personalizzata (%)</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>

          {settings.scaling === "custom" && (
            <div className="flex items-center space-x-3 pt-1">
              <input
                type="range"
                min="10"
                max="400"
                value={settings.customScale}
                onChange={(e) => updateSetting("customScale", parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-xs font-bold font-mono text-slate-600 w-12 text-right">
                {settings.customScale}%
              </span>
            </div>
          )}
        </div>

        {/* Advanced Settings Toggle */}
        <div className="border-t border-slate-100 pt-3">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1.5 transition cursor-pointer"
          >
            <Settings className={`w-3.5 h-3.5 transition ${showAdvanced ? "rotate-45 text-indigo-600" : ""}`} />
            <span>{showAdvanced ? "Nascondi Opzioni Avanzate" : "Mostra Opzioni Avanzate"}</span>
          </button>

          {showAdvanced && (
            <div className="mt-3.5 space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-200/80">
              {/* Duplex and Collate */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Fronte Retro (Duplex)
                  </span>
                  <select
                    value={settings.duplex}
                    onChange={(e) => updateSetting("duplex", e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-2.5 py-1.5 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="none">Solo un lato (Simplex)</option>
                    <option value="long-edge">Gira sul lato lungo (Standard)</option>
                    <option value="short-edge">Gira sul lato corto (Tablet)</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end pb-1">
                  <label className="flex items-center space-x-2 text-[11px] font-semibold text-slate-500 cursor-pointer select-none hover:text-slate-800">
                    <input
                      type="checkbox"
                      checked={settings.collate}
                      disabled={settings.copies <= 1}
                      onChange={(e) => updateSetting("collate", e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/20 bg-white w-4 h-4 cursor-pointer disabled:opacity-40"
                    />
                    <span className={settings.copies <= 1 ? "opacity-40" : ""}>Fascicola copie</span>
                  </label>
                </div>
              </div>

              {/* Quality & Margins */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Risoluzione / Qualità
                  </span>
                  <select
                    value={settings.quality}
                    onChange={(e) => updateSetting("quality", e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-2.5 py-1.5 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="draft">Bozza (Veloce - 150 DPI)</option>
                    <option value="normal">Standard (Consigliato - 300 DPI)</option>
                    <option value="high">Alta Definizione (Foto - 600+ DPI)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Margini Fisici
                  </span>
                  <select
                    value={settings.margins}
                    onChange={(e) => updateSetting("margins", e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-slate-800 px-2.5 py-1.5 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="normal">Normali (15 mm)</option>
                    <option value="narrow">Stretti (5 mm)</option>
                    <option value="wide">Larghi (25 mm)</option>
                    <option value="none">Senza Bordi (0 mm)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Status indicator */}
        <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${isAgentConnected ? "bg-emerald-500 animate-pulse" : "bg-indigo-500 animate-ping"}`}></span>
            <span className="text-xs font-bold text-slate-600">
              {isAgentConnected ? "Agente Locale Connesso" : "Modalità Simulatore Attiva"}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono font-medium">
            {isAgentConnected ? "localhost:8089" : "Simulated API Mode"}
          </span>
        </div>
      </div>

      {/* JSON Payload Display sliding drawer */}
      {showJsonPayload && (
        <div className="bg-slate-900 border-t border-slate-800 p-4.5 max-h-48 overflow-y-auto font-mono text-xs text-slate-300">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-sans">
              Payload di Stampa Grezzo (Native Messaging protocol)
            </span>
            <span className="text-[9px] bg-slate-800 border border-slate-700 text-indigo-400 px-2 py-0.5 rounded-md font-bold">
              JSON UTF-8
            </span>
          </div>
          <pre className="text-[11px] text-emerald-400/90 whitespace-pre-wrap">{getRawPayloadJson()}</pre>
        </div>
      )}

      {/* Footer / Action Print Button */}
      <div className="px-5 py-4 bg-slate-50 border-t border-slate-200">
        <button
          onClick={onDirectPrint}
          disabled={isPrinting}
          className={`w-full py-4 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition shadow-lg cursor-pointer transform active:scale-95 duration-200 ${
            isPrinting
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : isAgentConnected
              ? "bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-emerald-100"
              : "bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-100"
          }`}
        >
          {isPrinting ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
              <span>Spooling in corso...</span>
            </>
          ) : (
            <>
              <Play className="w-4.5 h-4.5 fill-current" />
              <span className="uppercase tracking-wider">
                {isAgentConnected ? "STAMPA SILENTE (Agente Fisico)" : "Simula Stampa Diretta"}
              </span>
            </>
          )}
        </button>
        <p className="text-[10px] text-slate-400 text-center mt-2.5 font-medium">
          {isAgentConnected 
            ? "Bypassa il dialogo di Windows e invia direttamente allo spooler di sistema." 
            : "Simula il comportamento dell'estensione bypassando i blocchi del browser."}
        </p>
      </div>
    </div>
  );
}
