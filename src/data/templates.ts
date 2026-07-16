import { DocumentTemplate } from "../types";

export const defaultTemplates: DocumentTemplate[] = [
  {
    id: "invoice",
    name: "Fattura Commerciale",
    type: "invoice",
    description: "Modello di fattura A4 professionale con tabella articoli, calcolo IVA e totali.",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      color: #1a1a1a;
      margin: 0;
      padding: 0;
      line-height: 1.4;
      background-color: #ffffff;
      font-size: 13px;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      border-bottom: 2px solid #3b82f6;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .logo-area {
      font-size: 24px;
      font-weight: bold;
      color: #1e3a8a;
      display: flex;
      align-items: center;
    }
    .logo-area span {
      background-color: #3b82f6;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      margin-right: 8px;
      font-size: 18px;
    }
    .company-details {
      text-align: right;
      color: #4b5563;
    }
    .invoice-title {
      font-size: 28px;
      font-weight: 800;
      color: #111827;
      text-transform: uppercase;
      margin: 0 0 10px 0;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-bottom: 30px;
    }
    .meta-box h3 {
      font-size: 11px;
      text-transform: uppercase;
      color: #6b7280;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 5px;
      margin-top: 0;
      margin-bottom: 10px;
    }
    .meta-box p {
      margin: 4px 0;
      font-size: 13px;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    .items-table th {
      background-color: #f3f4f6;
      color: #374151;
      text-align: left;
      padding: 10px;
      font-weight: 600;
      border-bottom: 1px solid #d1d5db;
    }
    .items-table td {
      padding: 12px 10px;
      border-bottom: 1px solid #e5e7eb;
    }
    .text-right {
      text-align: right !important;
    }
    .totals-area {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 40px;
    }
    .totals-table {
      width: 250px;
      border-collapse: collapse;
    }
    .totals-table td {
      padding: 6px 0;
    }
    .totals-table tr.grand-total td {
      border-top: 2px solid #111827;
      font-weight: bold;
      font-size: 16px;
      color: #1e3a8a;
      padding-top: 10px;
    }
    .footer {
      border-top: 1px solid #e5e7eb;
      padding-top: 20px;
      text-align: center;
      color: #9ca3af;
      font-size: 11px;
    }
    @media print {
      body {
        background-color: white;
      }
      .invoice-container {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <div>
        <div class="logo-area"><span>RP</span> Real Print Tech S.r.l.</div>
        <p style="margin: 5px 0 0 0; color: #6b7280;">Sistemi di Stampa Professionali</p>
      </div>
      <div class="company-details">
        <p style="font-weight: bold; margin: 0 0 4px 0;">Real Print Tech S.r.l.</p>
        <p style="margin: 2px 0;">Via dell'Automazione, 45</p>
        <p style="margin: 2px 0;">20121 Milano (MI) - Italia</p>
        <p style="margin: 2px 0;">P.IVA: IT01234567890</p>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-box">
        <h3>Fatturato A:</h3>
        <p style="font-weight: bold;">Acme Corporation Italia S.p.A.</p>
        <p>Via delle Industrie, 102</p>
        <p>00100 Roma (RM)</p>
        <p>Codice Fiscale: 98765432100</p>
      </div>
      <div class="meta-box" style="text-align: right;">
        <h1 class="invoice-title">FATTURA</h1>
        <p><strong>Numero Documento:</strong> FT-2026-0482</p>
        <p><strong>Data Emissione:</strong> 16 Luglio 2026</p>
        <p><strong>Metodo Pagamento:</strong> Bonifico Bancario 30gg DF</p>
        <p><strong>Scadenza:</strong> 15 Agosto 2026</p>
      </div>
    </div>

    <table class="items-table">
      <thead>
        <tr>
          <th>Descrizione Servizio / Prodotto</th>
          <th class="text-right" style="width: 80px;">Q.tà</th>
          <th class="text-right" style="width: 120px;">Prezzo Unit.</th>
          <th class="text-right" style="width: 80px;">IVA</th>
          <th class="text-right" style="width: 120px;">Totale riga</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong>Real Print Chrome & Firefox Extension Codebase</strong><br>
            <span style="color:#6b7280; font-size:11px;">Licenza Enterprise con supporto ai-assistito e moduli Native Messaging.</span>
          </td>
          <td class="text-right">1</td>
          <td class="text-right">€ 1.250,00</td>
          <td class="text-right">22%</td>
          <td class="text-right">€ 1.250,00</td>
        </tr>
        <tr>
          <td>
            <strong>Servizio Installazione e Integrazione Windows Spooler</strong><br>
            <span style="color:#6b7280; font-size:11px;">Installazione silente agent locali su 10 postazioni di lavoro.</span>
          </td>
          <td class="text-right">1</td>
          <td class="text-right">€ 450,00</td>
          <td class="text-right">22%</td>
          <td class="text-right">€ 450,00</td>
        </tr>
        <tr>
          <td>
            <strong>Contratto di Manutenzione e Aggiornamenti</strong><br>
            <span style="color:#6b7280; font-size:11px;">Supporto tecnico prioritario e aggiornamenti di sicurezza - validità 12 mesi.</span>
          </td>
          <td class="text-right">12</td>
          <td class="text-right">€ 50,00</td>
          <td class="text-right">22%</td>
          <td class="text-right">€ 600,00</td>
        </tr>
      </tbody>
    </table>

    <div class="totals-area">
      <table class="totals-table">
        <tr>
          <td style="color: #4b5563;">Imponibile:</td>
          <td class="text-right">€ 2.300,00</td>
        </tr>
        <tr>
          <td style="color: #4b5563;">IVA (22%):</td>
          <td class="text-right">€ 506,00</td>
        </tr>
        <tr class="grand-total">
          <td>Totale Dovuto:</td>
          <td class="text-right">€ 2.806,00</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 40px; background-color: #f9fafb; padding: 15px; border-radius: 4px; border-left: 4px solid #3b82f6;">
      <p style="margin: 0 0 5px 0; font-weight: bold; color: #1e3a8a;">Coordinate Bancarie per il Bonifico:</p>
      <p style="margin: 2px 0; font-family: monospace; font-size: 13px;">IBAN: IT99 C012 3456 7890 1234 5678 9012</p>
      <p style="margin: 2px 0;">Banca: UniCredit S.p.A. - Agenzia Milano Duomo</p>
      <p style="margin: 2px 0; color:#4b5563;">Causale: Saldo Fattura FT-2026-0482</p>
    </div>

    <div class="footer">
      <p>Grazie per aver scelto i prodotti e servizi Real Print Tech!</p>
      <p style="margin-top: 5px;">Real Print Tech S.r.l. - Capitale Sociale i.v. € 50.000,00 - Reg. Imprese Milano n. 01234567890</p>
    </div>
  </div>
</body>
</html>
`
  },
  {
    id: "label",
    name: "Etichetta di Spedizione 4x6",
    type: "label",
    description: "Etichetta termica 10x15cm (4x6 pollici) con mittente, destinatario e codice a barre CSS vettoriale.",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background-color: #ffffff;
      color: #000000;
    }
    .label-container {
      width: 400px;
      height: 600px;
      box-sizing: border-box;
      border: 4px solid #000000;
      padding: 10px;
      position: relative;
      overflow: hidden;
    }
    .header {
      border-bottom: 2px solid #000000;
      padding-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .carrier {
      font-size: 24px;
      font-weight: 900;
      letter-spacing: -1px;
    }
    .service-type {
      font-size: 14px;
      font-weight: bold;
      background-color: #000000;
      color: #ffffff;
      padding: 4px 8px;
    }
    .section {
      border-bottom: 1px solid #000000;
      padding: 8px 0;
      font-size: 11px;
    }
    .title {
      font-size: 9px;
      font-weight: bold;
      text-transform: uppercase;
      margin-bottom: 3px;
    }
    .address {
      font-size: 12px;
      line-height: 1.3;
    }
    .recipient {
      font-size: 15px;
      font-weight: bold;
    }
    .barcode-area {
      text-align: center;
      padding: 15px 0 5px 0;
    }
    /* Dynamic CSS Barcode Representation */
    .barcode-wrapper {
      display: inline-flex;
      align-items: flex-end;
      height: 60px;
      background: white;
      padding: 5px;
    }
    .bar {
      height: 100%;
      background: black;
      margin-right: 1px;
    }
    .b-thin { width: 1px; }
    .b-med { width: 3px; }
    .b-thick { width: 5px; }
    .b-vthick { width: 7px; }
    .b-space-1 { margin-right: 2px; }
    .b-space-2 { margin-right: 4px; }
    .b-space-3 { margin-right: 6px; }
    
    .tracking-num {
      font-family: 'Courier New', Courier, monospace;
      font-size: 13px;
      font-weight: bold;
      margin-top: 5px;
    }
    .qr-mock {
      border: 2px solid #000000;
      width: 70px;
      height: 70px;
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      grid-template-rows: repeat(7, 1fr);
      padding: 3px;
    }
    .qr-pixel {
      background: #000000;
    }
    .qr-space {
      background: #ffffff;
    }
    .footer-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      position: absolute;
      bottom: 10px;
      left: 10px;
      right: 10px;
    }
  </style>
</head>
<body>
  <div class="label-container">
    <div class="header">
      <div class="carrier">REAL EXPRESS</div>
      <div class="service-type">STANDARD 24H</div>
    </div>
    
    <div class="section">
      <div class="title">Mittente / From:</div>
      <div class="address" style="font-size: 11px;">
        REAL PRINT TECH S.R.L.<br>
        Via dell'Automazione, 45<br>
        20121 Milano (MI)
      </div>
    </div>
    
    <div class="section" style="border-bottom: 2px solid #000;">
      <div class="title">Destinatario / To:</div>
      <div class="address recipient">
        Mario Rossi c/o Rossi Consulting<br>
        Corso Vittorio Emanuele II, 142<br>
        10121 Torino (TO)<br>
        Italia
      </div>
    </div>
    
    <div style="display: flex; border-bottom: 2px solid #000;">
      <div class="section" style="flex: 1; border-right: 1px solid #000; border-bottom: none; padding-right: 5px;">
        <div class="title">Routing Code:</div>
        <div style="font-size: 20px; font-weight: bold; font-family: monospace;">TO-10121-MR</div>
      </div>
      <div class="section" style="flex: 1; border-bottom: none; padding-left: 10px;">
        <div class="title">Peso / Weight:</div>
        <div style="font-size: 16px; font-weight: bold;">0.85 Kg</div>
      </div>
    </div>
    
    <div class="barcode-area">
      <div class="barcode-wrapper">
        <!-- Manual SVG-like CSS layout for custom Barcode -->
        <div class="bar b-vthick"></div>
        <div class="bar b-thin b-space-1"></div>
        <div class="bar b-thick"></div>
        <div class="bar b-med b-space-2"></div>
        <div class="bar b-vthick"></div>
        <div class="bar b-thin b-space-1"></div>
        <div class="bar b-thick b-space-3"></div>
        <div class="bar b-thin"></div>
        <div class="bar b-vthick b-space-1"></div>
        <div class="bar b-med"></div>
        <div class="bar b-thin b-space-2"></div>
        <div class="bar b-thick"></div>
        <div class="bar b-vthick b-space-1"></div>
        <div class="bar b-med"></div>
        <div class="bar b-thin"></div>
        <div class="bar b-thick b-space-3"></div>
        <div class="bar b-med"></div>
        <div class="bar b-vthick"></div>
      </div>
      <div class="tracking-num">RP-3891-9201-IT</div>
    </div>
    
    <div class="footer-grid">
      <div>
        <div class="title" style="font-size: 8px;">Collo n. / Parcel:</div>
        <div style="font-size: 12px; font-weight: bold;">1 di 1</div>
        <div class="title" style="font-size: 8px; margin-top: 5px;">Data Sped. / Ship Date:</div>
        <div style="font-size: 11px;">16/07/2026</div>
      </div>
      
      <!-- Fake QR Code structured layout with CSS grid -->
      <div class="qr-mock">
        <!-- Row 1 -->
        <div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-pixel"></div>
        <!-- Row 2 -->
        <div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-space"></div><div class="qr-space"></div><div class="qr-pixel"></div>
        <!-- Row 3 -->
        <div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div>
        <!-- Row 4 -->
        <div class="qr-space"></div><div class="qr-space"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div>
        <!-- Row 5 -->
        <div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div>
        <!-- Row 6 -->
        <div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-pixel"></div><div class="qr-pixel"></div>
        <!-- Row 7 -->
        <div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div><div class="qr-space"></div><div class="qr-pixel"></div>
      </div>
    </div>
  </div>
</body>
</html>
`
  },
  {
    id: "prescription",
    name: "Ricetta Medica SSN",
    type: "prescription",
    description: "Riproduzione di ricetta medica bianca SSN con intestazione ambulatorio, farmaco e firma.",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Times New Roman', Times, serif;
      margin: 0;
      padding: 0;
      background-color: #ffffff;
      color: #0c1a30;
      line-height: 1.5;
    }
    .prescription-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 30px;
      border: 1px dashed #9ca3af;
    }
    .clinic-header {
      text-align: center;
      border-bottom: 2px double #10b981;
      padding-bottom: 15px;
      margin-bottom: 25px;
    }
    .clinic-name {
      font-size: 22px;
      font-weight: bold;
      letter-spacing: 1px;
      color: #065f46;
    }
    .clinic-meta {
      font-size: 12px;
      color: #4b5563;
      font-style: italic;
    }
    .rx-symbol {
      font-size: 36px;
      font-weight: bold;
      float: left;
      margin-top: -5px;
      margin-right: 15px;
      color: #10b981;
    }
    .meta-line {
      margin-bottom: 10px;
      font-size: 14px;
      border-bottom: 1px dotted #9ca3af;
      padding-bottom: 3px;
    }
    .meta-line label {
      font-weight: bold;
      color: #4b5563;
      font-family: Arial, sans-serif;
      font-size: 12px;
    }
    .content-area {
      margin-top: 30px;
      min-height: 200px;
      font-size: 16px;
    }
    .drug-item {
      margin-bottom: 20px;
      padding-left: 20px;
    }
    .drug-name {
      font-weight: bold;
      font-size: 18px;
    }
    .drug-dosage {
      font-style: italic;
      color: #374151;
      font-size: 14px;
      margin-top: 4px;
    }
    .footer {
      margin-top: 50px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .stamp-box {
      border: 1px solid #d1d5db;
      width: 150px;
      height: 80px;
      text-align: center;
      font-size: 11px;
      color: #9ca3af;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
    }
    .signature-area {
      text-align: right;
      width: 200px;
    }
    .signature-line {
      border-bottom: 1px solid #111827;
      height: 40px;
      margin-bottom: 5px;
    }
  </style>
</head>
<body>
  <div class="prescription-container">
    <div class="clinic-header">
      <div class="clinic-name">STUDIO MEDICO ASSOCIATO VESALIO</div>
      <div class="clinic-meta">Dr. Andrea Alighieri - Specialista in Medicina Generale</div>
      <div class="clinic-meta">Via Roma n. 89, 20121 Milano - Tel: 02-9876543</div>
    </div>
    
    <div class="meta-line">
      <label>PAZIENTE:</label> Mario Rossi
    </div>
    <div class="meta-line">
      <label>DATA NASCITA:</label> 12/04/1974
    </div>
    <div style="display: flex; justify-content: space-between;">
      <div class="meta-line" style="flex: 2; margin-right: 20px;">
        <label>CODICE FISCALE:</label> RSSMRA74D12F205K
      </div>
      <div class="meta-line" style="flex: 1;">
        <label>DATA:</label> 16/07/2026
      </div>
    </div>
    
    <div class="content-area">
      <div class="rx-symbol">℞</div>
      <p style="margin-top: 0; font-style: italic; color:#4b5563;">Si prescrive la seguente terapia:</p>
      
      <div class="drug-item" style="margin-top: 30px;">
        <div class="drug-name">Amoxicillina + Acido Clavulanico 875mg + 125mg</div>
        <div class="drug-dosage">Astuccio da 12 compresse rivestite.</div>
        <div class="drug-dosage">Posologia: 1 compressa ogni 12 ore per 6 giorni, preferibilmente a stomaco pieno.</div>
      </div>
      
      <div class="drug-item">
        <div class="drug-name">Paracetamolo 1000mg</div>
        <div class="drug-dosage">Scatola da 16 compresse.</div>
        <div class="drug-dosage">Posologia: 1 compressa in caso di febbre > 38°C o dolore severo, max 3 volte al giorno.</div>
      </div>
    </div>
    
    <div class="footer">
      <div class="stamp-box">
        Timbro Struttura<br>o Firma Autografa
      </div>
      <div class="signature-area">
        <p style="margin: 0; font-size: 11px; color:#4b5563; text-align: center;">Firma del Medico:</p>
        <div class="signature-line"></div>
        <p style="margin: 0; font-size: 11px; color:#4b5563; text-align: center; font-style: italic;">Dr. Andrea Alighieri</p>
      </div>
    </div>
  </div>
</body>
</html>
`
  },
  {
    id: "letter",
    name: "Lettera Ufficiale Standard",
    type: "letter",
    description: "Modello di lettera commerciale formale con layout di intestazione classico ed elegante.",
    html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Georgia', serif;
      font-size: 14px;
      line-height: 1.6;
      color: #333333;
      margin: 0;
      padding: 0;
      background-color: #ffffff;
    }
    .letter-container {
      max-width: 700px;
      margin: 0 auto;
      padding: 40px;
    }
    .sender-header {
      font-family: Arial, sans-serif;
      text-align: left;
      border-bottom: 1px solid #cccccc;
      padding-bottom: 15px;
      margin-bottom: 40px;
    }
    .sender-name {
      font-size: 18px;
      font-weight: bold;
      color: #1a365d;
    }
    .sender-meta {
      font-size: 11px;
      color: #666666;
    }
    .letter-date {
      text-align: right;
      margin-bottom: 30px;
      font-style: italic;
    }
    .recipient-block {
      margin-bottom: 40px;
      padding-left: 50%;
    }
    .recipient-name {
      font-weight: bold;
    }
    .letter-subject {
      font-family: Arial, sans-serif;
      font-weight: bold;
      font-size: 15px;
      margin-bottom: 30px;
      color: #1a365d;
    }
    .letter-body p {
      margin-bottom: 20px;
      text-align: justify;
    }
    .letter-closing {
      margin-top: 50px;
    }
    .signature-container {
      margin-top: 40px;
    }
    .signature-graphic {
      font-family: 'Brush Script MT', cursive, sans-serif;
      font-size: 32px;
      color: #2b6cb0;
      margin-bottom: 5px;
    }
  </style>
</head>
<body>
  <div class="letter-container">
    <div class="sender-header">
      <div class="sender-name">STUDIO LEGALE ASSOCIATO LEX & CO</div>
      <div class="sender-meta">Viale della Giustizia, 12 - 20121 Milano (MI)</div>
      <div class="sender-meta">Tel: +39 02 1234567 - Email: info@lexandcopartners.it</div>
    </div>
    
    <div class="letter-date">
      Milano, 16 Luglio 2026
    </div>
    
    <div class="recipient-block">
      <div class="recipient-name">Spett.le Rossi Tech S.r.l.</div>
      <div>Alla C.A. dell'Amministratore Delegato</div>
      <div>Via dell'Innovazione, n. 450</div>
      <div>20143 Milano (MI)</div>
    </div>
    
    <div class="letter-subject">
      Oggetto: Ringraziamento per la fornitura della soluzione Real Print Enterprise
    </div>
    
    <div class="letter-body">
      <p>Egregio Amministratore,</p>
      
      <p>Con la presente desideriamo esprimerle la nostra massima soddisfazione in merito alla recente installazione e integrazione del vostro sistema <strong>Real Print Enterprise</strong> all'interno dei nostri uffici di Milano e Torino.</p>
      
      <p>La possibilità di gestire la stampa di contratti e atti notarili direttamente dalle nostre applicazioni web gestionali, bypassando completamente il lento ed inefficiente meccanismo di anteprima nativo dei browser, ha rivoluzionato l'efficienza dei nostri uffici amministrativi. Il personale ha riscontrato un incremento immediato della produttività stimabile oltre il 30%.</p>
      
      <p>Desideriamo inoltre complimentarci con la vostra equipe tecnica, la quale ha condotto lo spiegamento dell'agente locale di Windows Spooler con eccezionale celerità e senza arrecare alcuna interruzione al lavoro dei nostri legali.</p>
      
      <p>Certi di una proficua e duratura collaborazione futura, vi porgiamo i nostri più cordiali saluti.</p>
    </div>
    
    <div class="letter-closing">
      Cordialmente,
      <div class="signature-container">
        <div class="signature-graphic">Avv. Francesco Bianchi</div>
        <div style="font-family: Arial, sans-serif; font-size: 11px; color: #666666;">Partner Fondatore - Lex & Co</div>
      </div>
    </div>
  </div>
</body>
</html>
`
  }
];
