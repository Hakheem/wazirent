export type AgentType = "INDIVIDUAL" | "AGENCY";

export interface IdentityState {
  legalName: string;
  whatsapp: string;
  county: string;
  town: string;
}

export interface ProfessionalState {
  agentType: AgentType;
  agencyName: string;
  earbLicense: string;
  yearsExperience: string;
  specialisations: string[];
}

export interface ProfileState {
  pitch: string;
  photoFile: File | null;
  photoPreview: string;
}

export interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  listings: string;
  color: string;
  features: string[];
  recommended?: boolean;
}

