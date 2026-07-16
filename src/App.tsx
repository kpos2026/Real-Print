import React, { useState, useEffect } from "react";
import { 
  Printer as PrinterIcon, 
  Terminal, 
  Settings, 
  Cpu, 
  FileText, 
  Code, 
  Info, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  Loader2, 
  Monitor, 
  Workflow, 
  ArrowRight,
  Download
} from "lucide-react";
import { defaultTemplates } from "./data/templates";
import { Printer, PrintSettings, DocumentTemplate } from "./types";
import PrintPreview from "./components/PrintPreview";
import PrintDialog from "./components/PrintDialog";
import ExtensionHub from "./components/ExtensionHub";

export default function App() {
  const [activeTab, setActiveTab] = useState<"simulator" | "devhub" | "architecture">("simulator");
  const [isAgentConnected, setIsAgentConnected] = useState(false);
  
  // Real or mock printer list
  const [printers, setPrinters] = useState<Printer[]>([
    { id: "Canon_TS5300_USB", name: "Canon TS5300 Series (USB)", type: "local", status: "idle", isDefault: true },
    { id: "HP_LaserJet_Pro_M404", name: "HP LaserJet Pro M404n (Network)", type: "network", status: "idle" },
    { id: "Zebra_ZD420_Thermal", name: "Zebra ZD420 Label Printer (Thermal)", type: "local", status: "idle" },
    { id: "Microsoft_Print_To_PDF", name: "Microsoft Print to PDF (Virtual)", type: "virtual", status: "idle" }
  ]);

  // Current document settings and template
  const [currentDoc, setCurrentDoc] = useState<DocumentTemplate>(defaultTemplates[0]);
  const [customHtml, setCustomHtml] = useState<string>("");
  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    printerId: "Canon_TS5300_USB",
    copies: 1,
    pages: "all",
    customPagesRange: "",
    orientation: "portrait",
    paperSize: "A4",
    quality: "normal",
    scaling: "fit",
    customScale: 100,
    duplex: "none",
    collate: true,
    margins: "normal",
    customMargins: { top: 15, bottom: 15, left: 15, right: 15 },
    colorMode: "color"
  });

  const [zoom, setZoom] = useState(70);

  // Gemini state variables
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiDocType, setAiDocType] = useState<"invoice" | "label" | "prescription" | "letter">("invoice");

  // General printing simulation states
  const [isPrinting, setIsPrinting] = useState(false);
  const [printMessage, setPrintMessage] = useState("");

  // Periodically check if the user has started the local development server (local_agent.py) on localhost:8089
  const checkLocalAgent = async () => {
    try {
      const res = await fetch("http://localhost:8089/status", { mode: "cors" });
      if (res.ok) {
        const data = await res.json();
        if (data.status === "active") {
          setIsAgentConnected(true);
          fetchRealPrinters();
        }
      } else {
        setIsAgentConnected(false);
      }
    } catch {
      setIsAgentConnected(false);
      // Fallback to mock printers if not connected
      if (printers.length > 0 && printers[0].id.includes("Real_")) {
        setPrinters([
          { id: "Canon_TS5300_USB", name: "Canon TS5300 Series (USB)", type: "local", status: "idle", isDefault: true },
          { id: "HP_LaserJet_Pro_M404", name: "HP LaserJet Pro M404n (Network)", type: "network", status: "idle" },
          { id: "Zebra_ZD420_Thermal", name: "Zebra ZD420 Label Printer (Thermal)", type: "local", status: "idle" },
          { id: "Microsoft_Print_To_PDF", name: "Microsoft Print to PDF (Virtual)", type: "virtual", status: "idle" }
        ]);
      }
    }
  };

  // Fetch real printers from Windows/macOS if the local agent is running
  const fetchRealPrinters = async () => {
    try {
      const res = await fetch("http://localhost:8089/printers", { mode: "cors" });
      if (res.ok) {
        const realPrinters = await res.json();
        if (realPrinters && realPrinters.length > 0) {
          // Format with a special identifier so we know they are physical/real
          const formatted = realPrinters.map((p: any) => ({
            ...p,
            id: p.id,
            name: `🟢 ${p.name}`
          }));
          setPrinters(formatted);
          // Set first real printer as selected if it changed
          if (formatted.length > 0 && !formatted.some((p: any) => p.id === printSettings.printerId)) {
            setPrintSettings(prev => ({ ...prev, printerId: formatted[0].id }));
          }
        }
      }
    } catch (e) {
      console.warn("Failed to fetch real printers:", e);
    }
  };

  useEffect(() => {
    checkLocalAgent();
    const interval = setInterval(checkLocalAgent, 5000);
    return () => clearInterval(interval);
  }, []);

  // Update layout when user changes document template
  const handleSelectTemplate = (tpl: DocumentTemplate) => {
    setCurrentDoc(tpl);
    setCustomHtml(""); // clear dynamic Gemini html
    // Automatically match paper size for shipping labels
    if (tpl.id === "label") {
      setPrintSettings(prev => ({ ...prev, paperSize: "Label_4x6", orientation: "portrait" }));
    } else {
      setPrintSettings(prev => ({ ...prev, paperSize: "A4", orientation: "portrait" }));
    }
  };

  // Trigger print job
  const handlePrintAction = async () => {
    setIsPrinting(true);
    setPrintMessage("Generazione file spooler e pacchetto byte...");
    
    const activeHtml = customHtml || currentDoc.html;

    // If local agent is active, we trigger a REAL print via the localhost agent!
    if (isAgentConnected) {
      try {
        setPrintMessage("Invio dati grezzi all'agente nativo...");
        const res = await fetch("http://localhost:8089/print", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            html: activeHtml,
            settings: printSettings
          }),
          mode: "cors"
        });

        if (res.ok) {
          const data = await res.json();
          setPrintMessage(`✅ Successo: ${data.message || "Documento stampato!"}`);
        } else {
          const data = await res.json();
          setPrintMessage(`❌ Errore agente: ${data.error || "Errore sconosciuto"}`);
        }
      } catch (err: any) {
        setPrintMessage(`❌ Errore di connessione: ${err.message}`);
      } finally {
        setTimeout(() => {
          setIsPrinting(false);
          setPrintMessage("");
        }, 4000);
      }
    } else {
      // Mock print simulation
      setTimeout(() => {
        setPrintMessage("Bypassando il dialogo nativo del browser...");
      }, 1000);

      setTimeout(() => {
        setPrintMessage(`Inviando ${printSettings.copies} copie a: [${printSettings.printerId}]...`);
      }, 2000);

      setTimeout(() => {
        setPrintMessage("✅ Spooling completato! Lavoro inviato alla coda della stampante.");
      }, 3500);

      setTimeout(() => {
        setIsPrinting(false);
        setPrintMessage("");
      }, 5000);
    }
  };

  // Generate dynamic custom document using Gemini 3.5-flash
  const handleGenerateAiDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setAiGenerating(true);
    setAiError("");

    try {
      const res = await fetch("/api/generate-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docType: aiDocType,
          prompt: aiPrompt
        })
      });

      if (!res.ok) {
        throw new Error("Errore durante la generazione AI. Verifica i logs.");
      }

      const data = await res.json();
      if (data.html) {
        setCustomHtml(data.html);
        // Create custom document template
        const aiTpl: DocumentTemplate = {
          id: `ai_${Date.now()}`,
          name: `AI: ${aiPrompt.substring(0, 20)}...`,
          type: "custom",
          description: `Documento generato da Gemini: "${aiPrompt}"`,
          html: data.html
        };
        setCurrentDoc(aiTpl);
        setAiPrompt("");
      } else {
        throw new Error("Nessun contenuto HTML ricevuto.");
      }
    } catch (err: any) {
      setAiError(err.message || "Si è verificato un errore.");
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col selection:bg-indigo-500/25 selection:text-indigo-900">
      
      {/* Top Navigation / Branding */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50 px-8 py-4 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-sm shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-100">
            <PrinterIcon className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 font-sans">Real Print</h1>
              <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-0.5 rounded-full font-mono font-bold">
                v1.0.0 Stable
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Developer Hub & Stampa Diretta Bypassando il Dialogo di Sistema
            </p>
          </div>
        </div>

        {/* Tabs selector */}
        <div className="flex items-center space-x-1.5 bg-slate-100 border border-slate-200 p-1 rounded-2xl">
          <button
            onClick={() => setActiveTab("simulator")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition cursor-pointer flex items-center space-x-1.5 ${
              activeTab === "simulator"
                ? "bg-indigo-600 text-white shadow shadow-indigo-200 font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Simulatore Console</span>
          </button>
          <button
            onClick={() => setActiveTab("devhub")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition cursor-pointer flex items-center space-x-1.5 ${
              activeTab === "devhub"
                ? "bg-indigo-600 text-white shadow shadow-indigo-200 font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>Download & Dev Kit</span>
          </button>
          <button
            onClick={() => setActiveTab("architecture")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition cursor-pointer flex items-center space-x-1.5 ${
              activeTab === "architecture"
                ? "bg-indigo-600 text-white shadow shadow-indigo-200 font-bold"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>Architettura & Guida</span>
          </button>
        </div>
      </header>

      {/* Main Body Layout */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-6">
        
        {/* Banner for system simulation / real agent connection */}
        <div className={`mb-6 p-5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-300 ${
          isAgentConnected 
            ? "bg-emerald-50 border-emerald-200 text-slate-800 shadow-sm"
            : "bg-indigo-50/50 border-indigo-100/60 text-slate-800 shadow-sm"
        }`}>
          <div className="flex items-center space-x-3.5">
            <div className={`p-2.5 rounded-xl ${isAgentConnected ? "bg-emerald-100 text-emerald-700" : "bg-indigo-100/60 text-indigo-600"}`}>
              <Cpu className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <p className="font-bold text-sm uppercase tracking-wide">
                  {isAgentConnected ? "AGENTE LOCALE ATTIVO" : "MOCK SIMULATOR ATTIVO"}
                </p>
                <span className={`w-2 h-2 rounded-full ${isAgentConnected ? "bg-emerald-500" : "bg-indigo-500 animate-ping"}`}></span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-3xl mt-1">
                {isAgentConnected
                  ? "Rilevato il server daemon di sviluppo locale su localhost:8089! Le stampe silenti verranno inviate in background alla tua vera stampante di sistema Windows/macOS."
                  : "Stai vedendo l'hub in modalità simulata. I browser standard bloccano l'accesso diretto allo spooler. Scarica il nostro Dev Kit (Tab 2) per abilitare la stampa fisica!"}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!isAgentConnected && (
              <button
                onClick={() => setActiveTab("devhub")}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold tracking-wide transition shadow-md shadow-indigo-100 uppercase cursor-pointer"
              >
                Installa Agente Fisico
              </button>
            )}
          </div>
        </div>

        {/* Tab 1: Printing Console & Simulator */}
        {activeTab === "simulator" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            
            {/* Column 1: Document templates & Gemini Document Generator (Left - 3 cols) */}
            <div className="xl:col-span-3 space-y-6">
              
              {/* Document selection card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Seleziona Modello di Test
                </h3>
                <div className="space-y-2">
                  {defaultTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => handleSelectTemplate(tpl)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs transition cursor-pointer flex flex-col gap-1.5 ${
                        currentDoc.id === tpl.id
                          ? "bg-indigo-50 border-indigo-200 text-indigo-900 font-bold"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span className="font-semibold">{tpl.name}</span>
                      <span className="text-[10px] text-slate-500 font-sans leading-relaxed">
                        {tpl.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Gemini AI Generator Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 relative overflow-hidden shadow-sm">
                <div className="absolute -right-8 -top-8 w-20 h-20 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="w-4.5 h-4.5 text-indigo-600" />
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Genera Documento con AI
                    </h3>
                  </div>
                  <span className="text-[9px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100 font-mono font-bold">
                    Gemini 3.5
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Scrivi un prompt per generare istantaneamente un file HTML impaginato e formattato ad hoc per le stampanti fisiche.
                </p>

                <form onSubmit={handleGenerateAiDocument} className="space-y-3">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Tipo Documento
                    </span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      {[
                        { id: "invoice", label: "Fattura" },
                        { id: "label", label: "Etichetta" },
                        { id: "prescription", label: "Ricetta" },
                        { id: "letter", label: "Lettera" },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setAiDocType(t.id as any)}
                          className={`py-1.5 text-[10px] font-bold rounded-lg transition ${
                            aiDocType === t.id
                              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/40 font-bold"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Prompt personalizzato
                    </span>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Crea una fattura per Acme Corp con 5 laptop, IVA 22% e sconto 10%..."
                      className="w-full h-24 bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 p-3 rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all"
                    />
                  </div>

                  {aiError && (
                    <div className="p-2.5 bg-rose-50 border border-rose-100 text-[11px] text-rose-600 rounded-lg">
                      {aiError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={aiGenerating || !aiPrompt.trim()}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-xl text-xs font-bold tracking-wide transition uppercase cursor-pointer flex items-center justify-center space-x-1 shadow-md shadow-indigo-100 disabled:shadow-none active:scale-95"
                  >
                    {aiGenerating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Generazione in corso...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Genera Documento</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

            </div>

            {/* Column 2: Document Previewer (Center - 5 cols) */}
            <div className="xl:col-span-5 h-[650px] xl:h-auto">
              <PrintPreview
                html={customHtml || currentDoc.html}
                zoom={zoom}
                setZoom={setZoom}
                orientation={printSettings.orientation}
                paperSize={printSettings.paperSize}
              />
            </div>

            {/* Column 3: Adobe / Office-style Print Dialog (Right - 4 cols) */}
            <div className="xl:col-span-4 flex flex-col">
              <PrintDialog
                printers={printers}
                settings={printSettings}
                setSettings={setPrintSettings}
                onDirectPrint={handlePrintAction}
                onRefreshPrinters={fetchRealPrinters}
                isAgentConnected={isAgentConnected}
                isPrinting={isPrinting}
              />
            </div>

          </div>
        )}

        {/* Tab 2: Developer Hub / Extension ZIP Downloader */}
        {activeTab === "devhub" && (
          <div className="space-y-6">
            
            {/* Intro Alert explaining Chrome policies */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-slate-700 flex items-start space-x-4 shadow-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-amber-900 uppercase tracking-wide">
                  Perché serve un Agente Locale o un'Estensione?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Per motivi di sicurezza (Sandbox), i normali browser web (Chrome, Firefox, Safari) <strong>non consentono</strong> alle pagine web di interrogare le stampanti del PC o stampare senza mostrare la finestra di dialogo nativa. Per ottenere un bypass completo (Silent Print), Real Print utilizza il protocollo standard <strong>Native Messaging</strong> della W3C. Questo consente all'estensione di parlare in modo ultra-sicuro con un file batch/PowerShell locale per inviare l'HTML direttamente alla coda dello Spooler di Windows.
                </p>
              </div>
            </div>

            {/* Main Interactive Code Explorer */}
            <ExtensionHub isAgentConnected={isAgentConnected} onRefreshAgent={checkLocalAgent} />
          </div>
        )}

        {/* Tab 3: Core Architecture & Setup Walkthrough */}
        {activeTab === "architecture" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Visual Architecture Diagram */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-2">
                <Workflow className="w-4 h-4 text-indigo-600" />
                <span>Schema Flusso Dati Real Print (Bypass)</span>
              </h3>

              {/* Grid block diagram */}
              <div className="space-y-4 pt-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  
                  {/* Step 1: Web App */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 w-full md:w-56 text-center shadow-sm relative">
                    <div className="absolute top-2.5 right-3 text-[9px] font-mono font-bold text-slate-400">L1</div>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 font-bold text-xs">
                      JS
                    </div>
                    <h4 className="text-xs font-bold text-slate-800">Applicazione Web</h4>
                    <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                      Invia il comando <code className="font-mono bg-slate-200 text-slate-700 px-1 rounded">RealPrint.print()</code> con l'HTML.
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-slate-400 rotate-90 md:rotate-0" />

                  {/* Step 2: Extension */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 w-full md:w-56 text-center shadow-sm relative">
                    <div className="absolute top-2.5 right-3 text-[9px] font-mono font-bold text-slate-400">L2</div>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 font-bold text-xs">
                      EXT
                    </div>
                    <h4 className="text-xs font-bold text-slate-800">Estensione Browser</h4>
                    <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                      Cattura l'HTML, convalida le impostazioni e inoltra al Native Host.
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-slate-400 rotate-90 md:rotate-0" />

                  {/* Step 3: Native Host */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 w-full md:w-56 text-center shadow-sm relative">
                    <div className="absolute top-2.5 right-3 text-[9px] font-mono font-bold text-slate-400">L3</div>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 font-bold text-xs">
                      PS
                    </div>
                    <h4 className="text-xs font-bold text-slate-800">Native Messaging Host</h4>
                    <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                      Script PowerShell (.ps1) che riceve i dati via stdio e chiama le API di sistema.
                    </p>
                  </div>

                </div>

                <div className="flex justify-center py-1">
                  <ArrowRight className="w-5 h-5 text-slate-400 rotate-90" />
                </div>

                <div className="flex justify-center">
                  {/* Step 4: Windows Spooler */}
                  <div className="bg-indigo-50/50 border border-indigo-200/80 rounded-2xl p-6 text-center shadow-md w-full max-w-md relative">
                    <div className="absolute top-2.5 right-3.5 text-[9px] font-mono text-indigo-600 font-bold uppercase tracking-wide">
                      OS Spooler Active
                    </div>
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                      <PrinterIcon className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Windows / macOS Print Spooler</h4>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                      L'agente locale invia il payload silente alle code hardware native (es: GDI/CIM). Il documento viene stampato fisicamente all'istante, bypassando qualsiasi pop-up!
                    </p>
                  </div>
                </div>
              </div>

              {/* Explanatory notes */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
                <h4 className="text-xs font-bold text-slate-800">
                  Vantaggi e Sicurezza del Flusso Native Messaging:
                </h4>
                <ul className="list-disc pl-4 text-[11px] text-slate-500 space-y-1.5">
                  <li>
                    <strong className="text-slate-800">Isolamento Completo:</strong> L'estensione non espone comandi di shell vulnerabili. Può comunicare unicamente con il file batch registrato ed inserito in whitelist nel Registro di Windows.
                  </li>
                  <li>
                    <strong className="text-slate-800">Nessuna installazione pesante:</strong> Non servono pesanti server Java o .NET. Basta un file PowerShell integrato nativamente in ogni PC Windows.
                  </li>
                  <li>
                    <strong className="text-slate-800">Velocità di Elaborazione:</strong> La trasmissione dati tramite standard input/output (stdio) è istantanea e non utilizza porte TCP aperte all'esterno, garantendo massima protezione da attacchi informatici.
                  </li>
                </ul>
              </div>

            </div>

            {/* Step-by-Step setup checklist (Right - 5 cols) */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Procedura Guidata d'Installazione (Windows)
              </h3>
              
              <div className="space-y-4">
                
                {/* Step 1 */}
                <div className="flex items-start space-x-3.5 border-b border-slate-100 pb-3.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center font-mono text-xs shrink-0 font-bold">
                    1
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Scarica il pacchetto .ZIP
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Vai alla scheda "Download & Dev Kit", premi il pulsante per scaricare il file zip completo contenente tutti i codici generati.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start space-x-3.5 border-b border-slate-100 pb-3.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center font-mono text-xs shrink-0 font-bold">
                    2
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Carica l'Estensione in Sviluppo
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Estrai lo ZIP, apri <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono text-[10px]">chrome://extensions</code>, attiva la modalità Sviluppatore in alto a destra e premi "Carica estensione spacchettata". Seleziona la cartella dell'estensione.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start space-x-3.5 border-b border-slate-100 pb-3.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center font-mono text-xs shrink-0 font-bold">
                    3
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Associa l'ID estensione
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Copia l'ID generato da Chrome per la tua estensione. Apri il file <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono text-[10px]">com.realprint.host.json</code> e inserisci l'ID nel parametro <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-indigo-600 font-mono text-[10px]">"allowed_origins"</code>.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex items-start space-x-3.5 border-b border-slate-100 pb-3.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center font-mono text-xs shrink-0 font-bold">
                    4
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Esegui lo script d'Installazione
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Fai clic destro su <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-mono text-[10px]">install_host.bat</code> e seleziona "Esegui come Amministratore". Questo registrerà in un istante l'Agente locale PowerShell all'interno del sistema Windows.
                    </p>
                  </div>
                </div>

                {/* Step 5 */}
                <div className="flex items-start space-x-3.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center font-mono text-xs shrink-0 font-bold">
                    5
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Riavvia ed esegui test di Stampa
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Riavvia Chrome o Firefox. Ora, aprendo la tua web app o questo portale di sviluppo, potrai inviare stampe silenti che si attiveranno all'istante sulla tua stampante preferita!
                    </p>
                  </div>
                </div>

              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4.5 text-xs text-slate-700 space-y-1.5 mt-2">
                <div className="flex items-center space-x-1.5 text-indigo-700 font-bold">
                  <CheckCircle className="w-4 h-4" />
                  <span>Compatibilità Cross-Browser</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Il pacchetto generato supporta nativamente Chrome, Microsoft Edge, Opera, Mozilla Firefox e qualsiasi browser basato su Chromium, condividendo lo stesso identico Native Messaging Host di background!
                </p>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Floating Printing Status notification banner */}
      {isPrinting && (
        <div className="fixed bottom-6 right-6 bg-white border-2 border-indigo-600 shadow-2xl p-4.5 rounded-2xl z-50 flex items-center space-x-4 max-w-sm font-sans animate-bounce">
          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
            <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-mono font-bold">Real Print Daemon Connection</p>
            <p className="text-xs font-bold text-slate-800 mt-0.5 leading-snug">{printMessage}</p>
          </div>
        </div>
      )}

      {/* Footer copyright */}
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400 bg-white shadow-inner mt-auto">
        <p>© 2026 Real Print Corporation. Rilasciato sotto licenza Apache-2.0. Progettato per l'integrazione di stampa ad alta velocità.</p>
      </footer>
    </div>
  );
}
