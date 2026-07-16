export interface Printer {
  id: string;
  name: string;
  type: "local" | "network" | "virtual";
  status: "idle" | "printing" | "offline" | "error";
  location?: string;
  driverName?: string;
  isDefault?: boolean;
}

export interface PrintSettings {
  printerId: string;
  copies: number;
  pages: "all" | "current" | "selection" | "custom";
  customPagesRange: string;
  orientation: "portrait" | "landscape";
  paperSize: "A4" | "Letter" | "A5" | "A3" | "Label_4x6";
  quality: "draft" | "normal" | "high";
  scaling: "fit" | "shrink" | "actual" | "custom";
  customScale: number; // 10-1000%
  duplex: "none" | "long-edge" | "short-edge";
  collate: boolean;
  margins: "normal" | "narrow" | "wide" | "none" | "custom";
  customMargins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  colorMode: "color" | "monochrome";
}

export interface DocumentTemplate {
  id: string;
  name: string;
  type: "invoice" | "label" | "prescription" | "letter" | "custom";
  description: string;
  html: string;
}

export interface ExtensionFile {
  name: string;
  path: string;
  language: string;
  description: string;
  content: string;
}
