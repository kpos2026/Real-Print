import React, { useState } from "react";
import { Download, Copy, Check, FileCode, HelpCircle, Terminal, RefreshCw, Folder, ChevronRight, Settings } from "lucide-react";
import { extensionFiles } from "../data/extensionFiles";
import { ExtensionFile } from "../types";
import JSZip from "jszip";

interface ExtensionHubProps {
  isAgentConnected: boolean;
  onRefreshAgent: () => void;
}

export default function ExtensionHub({ isAgentConnected, onRefreshAgent }: ExtensionHubProps) {
  const [activeFile, setActiveFile] = useState<ExtensionFile>(extensionFiles[0]);
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [zipSuccess, setZipSuccess] = useState(false);

  // Copy code handler
  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Bundle files into ZIP and download using JSZip client-side
  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();

      // Folders structured layout in the zip file
      const extFolder = zip.folder("real-print-extension");
      const nativeFolder = zip.folder("real-print-native-host");

      extensionFiles.forEach((file) => {
        if (file.path.startsWith("extension/")) {
          extFolder?.file(file.name, file.content);
        } else if (file.path.startsWith("native-host/")) {
          nativeFolder?.file(file.name, file.content);
        }
      });

      // Add a handy README file explaining installation
      const readmeContent = `=== REAL PRINT - BYPASS DIALOGO DI STAMPA ===
Guida all'installazione dell'Estensione Browser e del Native Host per Windows.

Questo pacchetto contiene l'estensione browser Chrome/Firefox e l'agente nativo PowerShell
che consente di stampare direttamente bypassando la schermata nativa del browser.

REQUISITI DI SISTEMA:
- Windows 10/11 (per l'agente nativo PowerShell)
- Google Chrome, Microsoft Edge o Mozilla Firefox

ISTRUZIONI DI INSTALLAZIONE:

FASE 1: INSTALLA L'ESTENSIONE NEL BROWSER
1. Apri Google Chrome (o Edge/Opera) e digita nella barra degli indirizzi: chrome://extensions/
2. Abilita la "Modalità sviluppatore" (Developer Mode) in alto a destra.
3. Clicca su "Carica estensione spacchettata" (Load unpacked) in alto a sinistra.
4. Seleziona la cartella "real-print-extension" contenuta in questo pacchetto.
5. L'estensione "Real Print - Direct Printing" apparirà nell'elenco. Copia il suo ID (es: 'abcdefgh...').

FASE 2: CONFIGURA IL MANIFEST DEL NATIVE HOST
1. Apri la cartella "real-print-native-host".
2. Apri il file "com.realprint.host.json" con un editor di testo (es: Blocco Note).
3. Nella proprietà "allowed_origins", assicurati di aggiungere l'URL con l'ID della tua estensione copiato prima:
   "chrome-extension://IL_TUO_ID_ESTENSIONE/"
4. Salva e chiudi il file.

FASE 3: REGISTRA IL NATIVE HOST IN WINDOWS
1. All'interno della cartella "real-print-native-host", individua il file "install_host.bat".
2. Fai clic destro su "install_host.bat" e seleziona "ESEGUI COME AMMINISTRATORE".
3. Conferma la richiesta di Controllo Account Utente. Lo script batch installerà le chiavi di registro necessarie per Chrome, Edge e Firefox in 2 secondi.
4. Fatto! Riavvia completamente il browser.

METODO ALTERNATIVO VELOCE (SENZA ESTENSIONE - AGENTE LOCALE PYTHON):
Se preferisci non caricare estensioni di sviluppo, puoi abilitare una REST API locale sul tuo PC:
1. Installa Python sul tuo computer.
2. Apri il terminale nella cartella "real-print-native-host" ed esegui:
   python local_agent.py
3. L'agente locale si avvierà su http://localhost:8089.
4. Qualsiasi applicazione web aperta sul tuo browser potrà ora interrogare l'elenco stampanti e stampare direttamente tramite fetch() su questo indirizzo, bypassando il browser!

Grazie per aver utilizzato Real Print!
`;
      zip.file("README_INSTALLAZIONE.txt", readmeContent);

      // Generate the zip binary content
      const content = await zip.generateAsync({ type: "blob" });
      
      // Trigger download
      const link = document.createElement("a");
      link.href = URL.createObjectURL(content);
      link.download = "real_print_bypass_extension.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setZipSuccess(true);
      setTimeout(() => setZipSuccess(false), 3000);
    } catch (err) {
      console.error("Errore durante la creazione del file ZIP:", err);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col lg:flex-row h-full font-sans">
      
      {/* Left side: Navigation / Installation guides */}
      <div className="w-full lg:w-96 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col bg-slate-50/60">
        
        {/* ZIP Downloader Section */}
        <div className="p-5 border-b border-slate-100 bg-white">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            Download Codice Sorgente
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed font-medium">
            Scarica l'intero pacchetto pronto all'uso comprendente l'Estensione Manifest V3, gli script di installazione del Registro di Windows (.bat) e l'agente PowerShell.
          </p>
          <button
            onClick={handleDownloadZip}
            disabled={zipping}
            className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition cursor-pointer ${
              zipSuccess
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg hover:shadow-indigo-500/10"
            }`}
          >
            <Download className="w-4 h-4" />
            <span>
              {zipping ? "Compressione..." : zipSuccess ? "Pacchetto .ZIP Scaricato!" : "SCARICA PACCHETTO COMPLETO .ZIP"}
            </span>
          </button>
        </div>

        {/* Directory Structure Viewer */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Files Struttura Progetto
              </span>
              <span className="text-[9px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-md font-mono">
                {extensionFiles.length} file
              </span>
            </div>
            
            {/* File Tree Mockup */}
            <div className="space-y-1 font-mono text-xs text-slate-600">
              {/* Folder 1: Extension */}
              <div className="space-y-1">
                <div className="flex items-center text-slate-500 py-1 font-bold">
                  <Folder className="w-3.5 h-3.5 text-indigo-500 mr-1.5" />
                  <span>real-print-extension/</span>
                </div>
                <div className="pl-4 space-y-1">
                  {extensionFiles
                    .filter((f) => f.path.startsWith("extension/"))
                    .map((file) => (
                      <button
                        key={file.name}
                        onClick={() => setActiveFile(file)}
                        className={`w-full text-left py-1.5 px-2 rounded-lg flex items-center justify-between group transition cursor-pointer ${
                          activeFile.name === file.name
                            ? "bg-indigo-50 text-indigo-600 border border-indigo-100 font-bold"
                            : "hover:bg-slate-200/40 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center truncate">
                          <FileCode className="w-3.5 h-3.5 mr-1.5 text-slate-400 group-hover:text-indigo-500" />
                          <span className="truncate">{file.name}</span>
                        </div>
                        <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-500" />
                      </button>
                    ))}
                </div>
              </div>

              {/* Folder 2: Native Host */}
              <div className="space-y-1 pt-2">
                <div className="flex items-center text-slate-500 py-1 font-bold">
                  <Folder className="w-3.5 h-3.5 text-indigo-500 mr-1.5" />
                  <span>real-print-native-host/</span>
                </div>
                <div className="pl-4 space-y-1">
                  {extensionFiles
                    .filter((f) => f.path.startsWith("native-host/"))
                    .map((file) => (
                      <button
                        key={file.name}
                        onClick={() => setActiveFile(file)}
                        className={`w-full text-left py-1.5 px-2 rounded-lg flex items-center justify-between group transition cursor-pointer ${
                          activeFile.name === file.name
                            ? "bg-indigo-50 text-indigo-600 border border-indigo-100 font-bold"
                            : "hover:bg-slate-200/40 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center truncate">
                          <FileCode className="w-3.5 h-3.5 mr-1.5 text-slate-400 group-hover:text-indigo-500" />
                          <span className="truncate">{file.name}</span>
                        </div>
                        <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-500" />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Connection check */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Integrazione Locale
            </span>
            <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 text-xs leading-relaxed space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Daemon su localhost:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${isAgentConnected ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-indigo-50 text-indigo-600 border border-indigo-100"}`}>
                  {isAgentConnected ? "ATTIVO" : "NON ATTIVO"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Avvia <code className="font-mono bg-slate-50 text-indigo-600 px-1 rounded border border-slate-200/60">local_agent.py</code> o il Native Host sul tuo PC per collegare questa pagina alle tue stampanti reali!
              </p>
              <button
                onClick={onRefreshAgent}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl font-bold text-xs text-slate-700 transition flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-indigo-600" />
                <span>Rileva Agente Locale</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right side: Interactive File Reader & Detailed Instructions */}
      <div className="flex-1 flex flex-col bg-slate-50/20 h-[600px] lg:h-auto">
        
        {/* Active File Title & Info bar */}
        <div className="px-5 py-4 bg-white border-b border-slate-100 flex justify-between items-center">
          <div>
            <h4 className="text-xs font-bold text-slate-800 font-mono flex items-center space-x-2">
              <span className="text-indigo-600">&gt;</span>
              <span>{activeFile.path}</span>
            </h4>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {activeFile.description}
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="p-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-800 rounded-xl text-slate-500 transition flex items-center space-x-1 cursor-pointer font-bold text-xs"
            title="Copia codice negli appunti"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-xs text-emerald-600 font-bold px-1">Copiato!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span className="text-xs text-slate-500 font-bold px-1">Copia</span>
              </>
            )}
          </button>
        </div>

        {/* Code Content text-editor box */}
        <div className="flex-1 overflow-auto bg-slate-900 p-5 font-mono text-[12px] leading-relaxed text-slate-300 relative border-b border-slate-200">
          <div className="absolute top-3 right-5 text-[10px] text-slate-500 font-bold select-none">
            {activeFile.language.toUpperCase()}
          </div>
          <pre className="whitespace-pre overflow-x-auto select-text selection:bg-indigo-500/20">{activeFile.content}</pre>
        </div>

        {/* Mini Guide Drawer */}
        <div className="p-5 bg-white border-t border-slate-100 text-xs text-slate-500 space-y-2">
          <h5 className="font-bold text-slate-700 flex items-center space-x-1.5 uppercase tracking-wide text-[10px]">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
            <span>Come integrare Real Print nella tua Web Application</span>
          </h5>
          <p className="leading-relaxed text-[11px] text-slate-400 font-medium">
            Una volta installata l'estensione, ti basterà invocare da qualsiasi tuo sito il comando javascript: 
            <code className="bg-slate-50 text-indigo-600 px-1.5 py-0.5 rounded font-mono border border-slate-200 ml-1 font-bold">
              window.RealPrint.printHTML(tuoCodiceHtml, {{ printerId: "HP_LaserJet" }})
            </code>
            . L'estensione intercetterà la chiamata e invierà l'HTML silente in background all'agente PowerShell, che lo sposterà nella stampante senza mai mostrare dialoghi o anteprime di sistema fastidiose.
          </p>
        </div>
      </div>
    </div>
  );
}
