export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp?: number;
  duration?: number; // in milliseconds
  contextFiles?: File[];
}

export interface ChatSession {
  id: string;
  name: string;
  history: ChatMessage[];
}

export type Collections = Record<string, File[]>;

export interface Signatory {
  name: string;
  onBehalfOf: string;
}

export interface Agreement {
  agreementName: string;
  signatories: Signatory[];
}

export interface DocumentIndexItem {
  no: string;
  date: string;
  document: string;
  pages: string;
}

export interface CrossReference {
  sourceAgreement: string;
  sourceClause: string;
  referencedAgreement: string;
  description: string;
}

export interface ExtractedData {
  courtName: string;
  suitNumber: string;
  plaintiffs: string[];
  defendants: string[];
  documentIndex: DocumentIndexItem[];
  agreements?: Agreement[];
  crossReferences?: CrossReference[];
}