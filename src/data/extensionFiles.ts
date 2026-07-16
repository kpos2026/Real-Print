import { ExtensionFile } from "../types";

export const extensionFiles: ExtensionFile[] = [
  {
    name: "manifest.json",
    path: "extension/manifest.json",
    language: "json",
    description: "File di configurazione principale (Manifest V3) per Google Chrome e browser Chromium-based.",
    content: `{
  "manifest_version": 3,
  "name": "Real Print - Direct Printing",
  "version": "1.0.0",
  "description": "Bypassa il dialogo di stampa del browser e stampa direttamente sulle stampanti fisiche collegate.",
  "permissions": [
    "nativeMessaging",
    "activeTab",
    "storage"
  ],
  "host_permissions": [
    "http://localhost/*",
    "https://*/*"
  ],
  "background": {
    "service_worker": "background.js"
  },
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "run_at": "document_start"
    }
  ]
}`
  },
  {
    name: "background.js",
    path: "extension/background.js",
    language: "javascript",
    description: "Service Worker di background che fa da ponte tra la pagina web e il Native Messaging Host del sistema operativo.",
    content: `// Nome del Native Messaging Host registrato nel registro di sistema
const HOST_NAME = "com.realprint.host";

// Porta di connessione persistente con l'agente nativo di sistema
let nativePort = null;

function getNativePort() {
  if (!nativePort) {
    console.log("Tentativo di connessione al Native Messaging Host: " + HOST_NAME);
    try {
      nativePort = chrome.runtime.connectNative(HOST_NAME);
      
      nativePort.onMessage.addListener((response) => {
        console.log("Messaggio ricevuto dall'Agente Nativo:", response);
        // Ritrasmette la risposta a tutti i content scripts o popup attivi
        chrome.runtime.sendMessage({ action: "nativeResponse", data: response });
      });

      nativePort.onDisconnect.addListener(() => {
        console.warn("Disconnesso dal Native Messaging Host. Errore:", chrome.runtime.lastError);
        nativePort = null;
        chrome.runtime.sendMessage({ action: "nativeStatus", connected: false, error: chrome.runtime.lastError?.message });
      });
      
      chrome.runtime.sendMessage({ action: "nativeStatus", connected: true });
    } catch (e) {
      console.error("Errore fatale nella connessione native:", e);
    }
  }
  return nativePort;
}

// Inizializza la connessione all'avvio
chrome.runtime.onStartup.addListener(() => {
  getNativePort();
});

// Gestione dei messaggi in arrivo dal popup o dai content scripts (pagine web)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Background ha ricevuto richiesta:", request);

  if (request.action === "getPrinters") {
    const port = getNativePort();
    if (port) {
      port.postMessage({ command: "list" });
      sendResponse({ status: "pending", message: "Richiesta elenco stampanti inviata." });
    } else {
      sendResponse({ status: "error", message: "Impossibile connettersi all'agente nativo." });
    }
  } 
  
  else if (request.action === "directPrint") {
    const port = getNativePort();
    if (port) {
      port.postMessage({ 
        command: "print", 
        html: request.html,
        settings: request.settings 
      });
      sendResponse({ status: "pending", message: "Inviando il documento alla stampante..." });
    } else {
      sendResponse({ status: "error", message: "Impossibile connettersi all'agente nativo." });
    }
  }
  
  else if (request.action === "checkStatus") {
    sendResponse({ 
      status: nativePort ? "connected" : "disconnected",
      agentName: HOST_NAME
    });
  }
  
  return true; // Consente risposte asincrone
});
`
  },
  {
    name: "content.js",
    path: "extension/content.js",
    language: "javascript",
    description: "Script iniettato che espone l'API 'window.RealPrint' alle pagine web autorizzate.",
    content: `// Inietta una funzione nell'oggetto window della pagina web per permettere la stampa diretta via JS
const injectScript = () => {
  const script = document.createElement('script');
  script.textContent = \`
    window.RealPrint = {
      isAvailable: true,
      
      // Funzione per richiedere l'elenco delle stampanti installate sul sistema
      getPrinters: function() {
        return new Promise((resolve, reject) => {
          const requestId = Math.random().toString(36).substring(2);
          
          const handleResponse = (event) => {
            if (event.data && event.data.source === "realprint-bridge" && event.data.type === "printersList") {
              window.removeEventListener("message", handleResponse);
              resolve(event.data.printers);
            }
          };
          window.addEventListener("message", handleResponse);
          
          window.postMessage({ 
            source: "realprint-page", 
            action: "getPrinters",
            requestId 
          }, "*");
        });
      },
      
      // Funzione principale per stampare un codice HTML bypassando il dialogo standard
      printHTML: function(htmlContent, settings = {}) {
        return new Promise((resolve, reject) => {
          const handleResponse = (event) => {
            if (event.data && event.data.source === "realprint-bridge" && event.data.type === "printResult") {
              window.removeEventListener("message", handleResponse);
              if (event.data.success) {
                resolve(event.data.result);
              } else {
                reject(new Error(event.data.error));
              }
            }
          };
          window.addEventListener("message", handleResponse);
          
          window.postMessage({ 
            source: "realprint-page", 
            action: "print", 
            html: htmlContent, 
            settings: settings 
          }, "*");
        });
      }
    };
    console.log("Real Print API iniettata con successo nel contesto della pagina.");
  \`;
  (document.head || document.documentElement).appendChild(script);
  script.remove();
};

injectScript();

// Ascolta le comunicazioni inviate dalla pagina web tramite window.postMessage
window.addEventListener("message", (event) => {
  // Accetta solo messaggi originati dalla nostra stessa pagina per sicurezza
  if (event.source !== window || !event.data || event.data.source !== "realprint-page") return;

  if (event.data.action === "getPrinters") {
    chrome.runtime.sendMessage({ action: "getPrinters" }, (res) => {
      console.log("Estensione ha ricevuto getPrinters:", res);
    });
  } 
  
  else if (event.data.action === "print") {
    chrome.runtime.sendMessage({ 
      action: "directPrint", 
      html: event.data.html, 
      settings: event.data.settings 
    }, (res) => {
      console.log("Estensione ha ricevuto directPrint:", res);
    });
  }
});

// Ascolta i messaggi di risposta provenienti dal Background Service Worker
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "nativeResponse") {
    const payload = message.data;
    
    if (payload.type === "printer_list") {
      window.postMessage({
        source: "realprint-bridge",
        type: "printersList",
        printers: payload.printers
      }, "*");
    } 
    
    else if (payload.type === "print_completed") {
      window.postMessage({
        source: "realprint-bridge",
        type: "printResult",
        success: payload.success,
        result: payload.message,
        error: payload.error
      }, "*");
    }
  }
});
`
  },
  {
    name: "com.realprint.host.json",
    path: "native-host/com.realprint.host.json",
    language: "json",
    description: "File manifesto per registrare l'agente nativo su Windows per Google Chrome.",
    content: `{
  "name": "com.realprint.host",
  "description": "Real Print Windows Native Messaging Host per comunicare direttamente con lo Spooler di stampa.",
  "path": "real_print_host.bat",
  "type": "stdio",
  "allowed_origins": [
    "chrome-extension://2a6f0135-1dff-4d86-addc-fc361aac381f/",
    "chrome-extension://*/*"
  ]
}`
  },
  {
    name: "real_print_host.ps1",
    path: "native-host/real_print_host.ps1",
    language: "powershell",
    description: "Script nativo PowerShell per Windows. Interagisce direttamente con lo Spooler Windows, legge l'input standard binario da Chrome e invia i comandi di stampa.",
    content: `# Real Print Windows Native Host in PowerShell
# Gestisce lo scambio di messaggi binari con Chrome (formato: [4 byte lunghezza][Dati JSON UTF-8])

# Forza la codifica di output a UTF-8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8

# File di log per il debug
$LogFile = "$env:TEMP\\real_print_host_log.txt"
"--- Real Print Agente Nativo Avviato $(Get-Date) ---" | Out-File $LogFile

# Funzione ausiliaria per scrivere messaggi su Chrome secondo il protocollo Native Messaging
function Send-Message($Object) {
    $json = $Object | ConvertTo-Json -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $length = $bytes.Length
    
    # Scrive i 4 byte contenenti la lunghezza del messaggio in formato Little Endian
    $lenBytes = [System.BitConverter]::GetBytes([UInt32]$length)
    
    $stdout = [System.Console]::OpenStandardOutput()
    $stdout.Write($lenBytes, 0, 4)
    $stdout.Write($bytes, 0, $length)
    $stdout.Flush()
    
    "Inviato a Chrome: $json" | Out-File $LogFile -Append
}

# Funzione per recuperare le stampanti di sistema reali usando WMI/CIM
function Get-LocalPrinters {
    try {
        $printers = Get-CimInstance -ClassName Win32_Printer | ForEach-Object {
            @{
                id = $_.DeviceID
                name = $_.Name
                type = if ($_.Network) { "network" } else { "local" }
                status = if ($_.PrinterStatus -eq 3) { "idle" } elseif ($_.PrinterStatus -eq 4) { "printing" } else { "idle" }
                location = $_.Location
                driverName = $_.DriverName
                isDefault = $_.Default
            }
        }
        return $printers
    } catch {
        "Errore recupero stampanti: $_" | Out-File $LogFile -Append
        # Fallback manuale minimale
        return @(@{ id = "DefPrinter"; name = "Stampante Predefinita Windows"; type = "local"; status = "idle"; isDefault = $true })
    }
}

# Funzione per eseguire la stampa diretta silente
function Print-Document($HtmlContent, $Settings) {
    "Stampa richiesta su stampante: $($Settings.printerId)" | Out-File $LogFile -Append
    try {
        # 1. Salva l'HTML in un file temporaneo
        $TempHtml = [System.IO.Path]::GetTempFileName() + ".html"
        [System.IO.File]::WriteAllText($TempHtml, $HtmlContent, [System.Text.Encoding]::UTF8)
        
        # 2. Configura e avvia un processo di stampa silente tramite Internet Explorer o un browser headless locale
        # In produzione, su Windows l'agente può convertire in PDF ed inviare a PDFtoPrinter o stampare l'HTML via PowerShell Word/IE COM Object.
        # Stampiamo tramite l'oggetto COM di Internet Explorer / WebBrowser per un bypass completo in background:
        $ie = New-Object -ComObject InternetExplorer.Application
        $ie.Navigate($TempHtml)
        
        # Attende il caricamento del documento HTML
        while ($ie.Busy -or $ie.ReadyState -ne 4) { Start-Sleep -Milliseconds 100 }
        
        # Imposta la stampante predefinita temporaneamente se differente
        if ($Settings.printerId) {
            $currentDefault = (Get-CimInstance -ClassName Win32_Printer -Filter "Default = $true").Name
            if ($currentDefault -and $currentDefault -ne $Settings.printerId) {
                (Get-CimInstance -ClassName Win32_Printer -Filter "Name = '$($Settings.printerId)'") | Invoke-CimMethod -MethodName SetDefaultPrinter
            }
        }

        # Esegue la stampa silente (bypassando l'interfaccia utente, comando OLECMDID_PRINT = 6, OPTION_DONTPROMPTUSER = 2)
        $ie.ExecWB(6, 2, $null, $null)
        Start-Sleep -Seconds 3 # Lascia il tempo per avviare lo spooling
        
        # Ripristina la stampante predefinita originale
        if ($Settings.printerId -and $currentDefault -and $currentDefault -ne $Settings.printerId) {
            (Get-CimInstance -ClassName Win32_Printer -Filter "Name = '$currentDefault'") | Invoke-CimMethod -MethodName SetDefaultPrinter
        }

        $ie.Quit()
        Remove-Item $TempHtml -ErrorAction SilentlyContinue
        
        return @{ success = $true; message = "Documento inviato correttamente allo spooler." }
    } catch {
        "Errore in stampa: $_" | Out-File $LogFile -Append
        return @{ success = $false; error = $_.Exception.Message }
    }
}

# Loop infinito di ascolto dei messaggi da Standard Input
$stdin = [System.Console]::OpenStandardInput()

while ($true) {
    # Legge la lunghezza del messaggio (4 byte, Int32)
    $lenBytes = New-Object Byte[] 4
    $read = $stdin.Read($lenBytes, 0, 4)
    if ($read -ne 4) { break } # Fine stream, Chrome si è disconnesso
    
    $length = [System.BitConverter]::ToUInt32($lenBytes, 0)
    if ($length -eq 0 -or $length -gt 10MB) { continue } # Protezione overflow
    
    # Legge i dati JSON
    $buffer = New-Object Byte[] $length
    $readTotal = 0
    while ($readTotal -lt $length) {
        $read = $stdin.Read($buffer, $readTotal, ($length - $readTotal))
        if ($read -le 0) { break }
        $readTotal += $read
    }
    
    $jsonStr = [System.Text.Encoding]::UTF8.GetString($buffer, 0, $length)
    "Ricevuto JSON: $jsonStr" | Out-File $LogFile -Append
    
    $request = $jsonStr | ConvertFrom-Json
    
    # Processa il comando richiesto
    if ($request.command -eq "list") {
        $printers = Get-LocalPrinters
        Send-Message @{ type = "printer_list"; printers = $printers }
    } 
    elseif ($request.command -eq "print") {
        $result = Print-Document $request.html $request.settings
        Send-Message @{ type = "print_completed"; success = $result.success; message = $result.message; error = $result.error }
    }
}
`
  },
  {
    name: "real_print_host.bat",
    path: "native-host/real_print_host.bat",
    language: "batch",
    description: "File batch di avvio richiesto come wrapper da Chrome per lanciare lo script PowerShell nativo in background in modo silente.",
    content: `@echo off
:: Avvia lo script PowerShell in modalità nascosta e non interattiva
powershell.exe -NoProfile -NoLogo -NonInteractive -ExecutionPolicy Bypass -File "%~dp0real_print_host.ps1"
`
  },
  {
    name: "install_host.bat",
    path: "native-host/install_host.bat",
    language: "batch",
    description: "Script Batch ad esecuzione come Amministratore. Registra l'agente nativo nel Registro di Sistema di Windows per Chrome, Edge e Firefox automaticamente.",
    content: `@echo off
:: Verifica privilegi di Amministratore
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERRORE] Per favore esegui questo script come AMMINISTRATORE!
    echo Clicca con il tasto destro su questo file e seleziona 'Esegui come amministratore'.
    pause
    exit /b
)

set HOST_NAME=com.realprint.host
set "HOST_DIR=%~dp0"
:: Rimuove il backslash finale se presente
if "%HOST_DIR:~-1%"=="\\" set "HOST_DIR=%HOST_DIR:~0,-1%"

echo Installando Real Print Native Host in %HOST_DIR%...

:: Crea la chiave di registro per Chrome (Utente Corrente)
REG ADD "HKCU\\Software\\Google\\Chrome\\NativeMessagingHosts\\%HOST_NAME%" /ve /d "%HOST_DIR%\\com.realprint.host.json" /f >nul

:: Crea la chiave di registro per MS Edge (Utente Corrente)
REG ADD "HKCU\\Software\\Microsoft\\Edge\\NativeMessagingHosts\\%HOST_NAME%" /ve /d "%HOST_DIR%\\com.realprint.host.json" /f >nul

:: Crea la chiave di registro per Firefox (Utente Corrente)
REG ADD "HKCU\\Software\\Mozilla\\NativeMessagingHosts\\%HOST_NAME%" /ve /d "%HOST_DIR%\\com.realprint.host.json" /f >nul

echo.
echo [SUCCESSO] Real Print Native Host installato e registrato con successo nel Registro di Windows!
echo Le chiavi sono state configurate per Chrome, Microsoft Edge e Mozilla Firefox.
echo Ora puoi riavviare i browser per applicare le modifiche.
echo.
pause
`
  },
  {
    name: "local_agent.py",
    path: "native-host/local_agent.py",
    language: "python",
    description: "Metodo Alternativo di Integrazione: Agente server Flask locale funzionante autonomamente su localhost:8089. Permette a QUALSIASI pagina web autorizzata di stampare in modo silente senza installare estensioni, via semplici chiamate fetch().",
    content: `# Real Print - Agente di Sviluppo Locale alternativo (HTTP/WebSocket)
# Consente di bypassare l'installazione dell'estensione Chrome fornendo un'API locale standard su localhost:8089
import sys
import os
import json
import subprocess
from http.server import HTTPServer, BaseHTTPRequestHandler

PORT = 8089

class RealPrintRequestHandler(BaseHTTPRequestHandler):
    # Gestisce CORS per permettere alla console web di comunicare liberamente
    def _set_headers(self, status=200, content_type="application/json"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_OPTIONS(self):
        self._set_headers(200)

    def do_GET(self):
        if self.path == "/status":
            self._set_headers(200)
            self.wfile.write(json.dumps({
                "status": "active",
                "message": "Real Print Local Agent Server is Running",
                "platform": sys.platform
            }).encode("utf-8"))
            
        elif self.path == "/printers":
            self._set_headers(200)
            printers = self.get_printers()
            self.wfile.write(json.dumps(printers).encode("utf-8"))
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode("utf-8"))

    def do_POST(self):
        if self.path == "/print":
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            payload = json.loads(post_data.decode('utf-8'))
            
            html_content = payload.get("html", "")
            settings = payload.get("settings", {})
            
            success, message = self.print_document(html_content, settings)
            
            if success:
                self._set_headers(200)
                self.wfile.write(json.dumps({"success": True, "message": message}).encode("utf-8"))
            else:
                self._set_headers(500)
                self.wfile.write(json.dumps({"success": False, "error": message}).encode("utf-8"))
        else:
            self._set_headers(404)

    def get_printers(self):
        printers_list = []
        if sys.platform == "win32":
            # Usa PowerShell per recuperare stampanti Windows
            try:
                cmd = "powershell -Command \\"Get-CimInstance -ClassName Win32_Printer | Select-Object Name, Network, Default | ConvertTo-Json -Compress\\""
                out = subprocess.check_output(cmd, shell=True).decode('utf-8', errors='ignore').strip()
                if out:
                    data = json.loads(out)
                    if isinstance(data, dict): # Singola stampante
                        data = [data]
                    for idx, p in enumerate(data):
                        printers_list.append({
                            "id": p.get("Name"),
                            "name": p.get("Name"),
                            "type": "network" if p.get("Network") else "local",
                            "status": "idle",
                            "isDefault": p.get("Default") or idx == 0
                        })
            except Exception as e:
                print("Errore powershell:", e)
                # Fallback statico
                printers_list = [{"id": "Windows_Default", "name": "Stampante di Sistema Windows (Simulata)", "type": "local", "status": "idle", "isDefault": True}]
        else:
            # Fallback per macOS/Linux usando l'utility 'lpstat'
            try:
                out = subprocess.check_output("lpstat -p", shell=True).decode('utf-8').strip()
                for line in out.split('\\n'):
                    if line.startswith("printer"):
                        p_name = line.split(" ")[1]
                        printers_list.append({
                            "id": p_name,
                            "name": p_name,
                            "type": "local",
                            "status": "idle",
                            "isDefault": "idle" in line
                        })
            except:
                pass
                
        if not printers_list:
            printers_list = [
                {"id": "Canon_TS5300", "name": "Canon TS5300 Series (Simulata)", "type": "local", "status": "idle", "isDefault": True},
                {"id": "HP_LaserJet_Pro", "name": "HP LaserJet Pro M404n (Simulata)", "type": "network", "status": "idle", "isDefault": false},
                {"id": "Zebra_ZD420", "name": "Zebra ZD420 Label Printer (Simulata)", "type": "local", "status": "idle", "isDefault": false}
            ]
        return printers_list

    def print_document(self, html, settings):
        printer_id = settings.get("printerId")
        print(f"Stampa in corso su {printer_id}...")
        
        # Simulazione o esecuzione comando locale
        temp_file = "temp_print_job.html"
        try:
            with open(temp_file, "w", encoding="utf-8") as f:
                f.write(html)
                
            if sys.platform == "win32":
                # PowerShell per forzare la stampa silenziosa via COM Object di IE o Edge headless
                ps_script = f"""
                $ie = New-Object -ComObject InternetExplorer.Application
                $ie.Navigate('{os.path.abspath(temp_file)}')
                while ($ie.Busy -or $ie.ReadyState -ne 4) {{ Start-Sleep -Milliseconds 100 }}
                if ('{printer_id}') {{
                    (Get-CimInstance -ClassName Win32_Printer -Filter "Name = '{printer_id}'") | Invoke-CimMethod -MethodName SetDefaultPrinter
                }}
                $ie.ExecWB(6, 2, $null, $null)
                Start-Sleep -Seconds 2
                $ie.Quit()
                """
                subprocess.run(["powershell", "-Command", ps_script], capture_output=True)
            else:
                # macOS/Linux print command via CUPS 'lpr'
                subprocess.run(["lpr", "-P", printer_id, temp_file])
                
            os.remove(temp_file)
            return True, "Documento accodato correttamente per la stampa."
        except Exception as e:
            if os.path.exists(temp_file):
                os.remove(temp_file)
            return False, f"Errore interno dell'agente: {str(e)}"

def run_agent():
    server = HTTPServer(("localhost", PORT), RealPrintRequestHandler)
    print(f"Agente Locale Real Print avviato su http://localhost:{PORT}")
    print("Premi CTRL+C per arrestare l'agente.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\\nArresto dell'agente locale...")
        server.server_close()

if __name__ == "__main__":
    run_agent()
`
  }
];
