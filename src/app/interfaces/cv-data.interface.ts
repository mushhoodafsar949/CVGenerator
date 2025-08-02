export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  website?: string;
  summary?: string;
}

export interface WorkExperience {
  title: string;
  company: string;
  location: string;
  startDate: string; // Format: YYYY-MM
  endDate?: string; // Format: YYYY-MM
  current: boolean;
  description: string;
}

export interface Education {
  degree: string;
  institution: string;
  location: string;
  graduationDate: string; // Format: YYYY-MM
  gpa?: string;
}

export interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface Language {
  name: string;
  proficiency: 'Basic' | 'Conversational' | 'Fluent' | 'Native';
}

export interface CVData {
  personalInfo: PersonalInfo;
  experience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  languages: Language[];
}

// Partial CV data for when data is being built incrementally
export interface PartialCVData {
  personalInfo?: Partial<PersonalInfo>;
  experience?: Partial<WorkExperience>[];
  education?: Partial<Education>[];
  skills?: Partial<Skill>[];
  languages?: Partial<Language>[];
}

// Validation interface
export interface CVValidationResult {
  isValid: boolean;
  missingFields: string[];
  warnings: string[];
}

// Form validation helpers
export interface FieldValidation {
  required: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  errorMessage?: string;
}

export interface CVFormValidation {
  personalInfo: {
    [K in keyof PersonalInfo]: FieldValidation;
  };
  experience: {
    [K in keyof WorkExperience]: FieldValidation;
  };
  education: {
    [K in keyof Education]: FieldValidation;
  };
  skills: {
    [K in keyof Skill]: FieldValidation;
  };
  languages: {
    [K in keyof Language]: FieldValidation;
  };
} 