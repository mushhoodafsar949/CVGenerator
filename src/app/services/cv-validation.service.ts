import { Injectable } from '@angular/core';
import { CVData, PartialCVData, CVValidationResult } from '../interfaces/cv-data.interface';
import { APP_CONSTANTS } from '../constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class CvValidationService {

  constructor() { }

  validateJobDescription(jobDescription: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!jobDescription || !jobDescription.trim()) {
      errors.push('Job description cannot be empty');
    } else {
      const wordCount = jobDescription.trim().split(/\s+/).length;
      
      if (wordCount < APP_CONSTANTS.JOB_DESCRIPTION.MIN_WORDS) {
        errors.push(`Job description is too short (minimum ${APP_CONSTANTS.JOB_DESCRIPTION.MIN_WORDS} words)`);
      }
      
      if (wordCount > APP_CONSTANTS.JOB_DESCRIPTION.MAX_WORDS) {
        errors.push(`Job description is too long (maximum ${APP_CONSTANTS.JOB_DESCRIPTION.MAX_WORDS} words)`);
      }
      
      // Check for basic job posting structure
      const hasRequirements = /require|must|need|essential|mandatory/i.test(jobDescription);
      const hasResponsibilities = /responsibl|duties|role|will/i.test(jobDescription);
      
      if (!hasRequirements && !hasResponsibilities) {
        errors.push('Job description should include requirements or responsibilities');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  validateCVData(cvData: PartialCVData): CVValidationResult {
    const missingFields: string[] = [];
    const warnings: string[] = [];

    // Validate Personal Info
    if (!cvData.personalInfo) {
      missingFields.push('Personal Information section is required');
    } else {
      if (!cvData.personalInfo.fullName?.trim()) {
        missingFields.push('Full name is required');
      }
      
      if (!cvData.personalInfo.email?.trim()) {
        missingFields.push('Email is required');
      } else if (!this.isValidEmail(cvData.personalInfo.email)) {
        warnings.push('Email format appears invalid');
      }
      
      if (!cvData.personalInfo.phone?.trim()) {
        missingFields.push('Phone number is required');
      }
      
      if (!cvData.personalInfo.location?.trim()) {
        warnings.push('Location helps with job matching');
      }
      
             if (!cvData.personalInfo.summary?.trim()) {
         warnings.push('Professional summary is highly recommended');
       } else if (cvData.personalInfo.summary.length < APP_CONSTANTS.CV_LIMITS.MIN_SUMMARY_LENGTH) {
         warnings.push(`Professional summary should be more detailed (minimum ${APP_CONSTANTS.CV_LIMITS.MIN_SUMMARY_LENGTH} characters)`);
       }
    }

    // Validate Experience
    if (!cvData.experience || cvData.experience.length === 0) {
      missingFields.push('At least one work experience entry is required');
    } else {
      cvData.experience.forEach((exp, index) => {
        if (!exp?.title?.trim()) {
          missingFields.push(`Experience ${index + 1}: Job title is required`);
        }
        
        if (!exp?.company?.trim()) {
          missingFields.push(`Experience ${index + 1}: Company name is required`);
        }
        
        if (!exp?.startDate?.trim()) {
          missingFields.push(`Experience ${index + 1}: Start date is required`);
        } else if (!this.isValidDateFormat(exp.startDate)) {
          warnings.push(`Experience ${index + 1}: Invalid date format (use YYYY-MM)`);
        }
        
        if (!exp?.description?.trim()) {
          warnings.push(`Experience ${index + 1}: Job description is recommended`);
        } else if (exp.description.length < 50) {
          warnings.push(`Experience ${index + 1}: Job description should be more detailed`);
        }
      });
    }

    // Validate Education
    if (!cvData.education || cvData.education.length === 0) {
      warnings.push('Education information is recommended');
    } else {
      cvData.education.forEach((edu, index) => {
        if (!edu?.degree?.trim()) {
          warnings.push(`Education ${index + 1}: Degree is recommended`);
        }
        
        if (!edu?.institution?.trim()) {
          warnings.push(`Education ${index + 1}: Institution name is recommended`);
        }
        
        if (!edu?.graduationDate?.trim()) {
          warnings.push(`Education ${index + 1}: Graduation date is recommended`);
        } else if (!this.isValidDateFormat(edu.graduationDate)) {
          warnings.push(`Education ${index + 1}: Invalid date format (use YYYY-MM)`);
        }
      });
    }

    // Validate Skills
    if (!cvData.skills || cvData.skills.length === 0) {
      warnings.push('Skills section is highly recommended');
    } else if (cvData.skills.length < 3) {
      warnings.push('Add more skills to improve your profile (minimum 3 recommended)');
    } else {
      const duplicateSkills = this.findDuplicateSkills(cvData.skills);
      if (duplicateSkills.length > 0) {
        warnings.push(`Duplicate skills found: ${duplicateSkills.join(', ')}`);
      }
    }

    // Validate Languages
    if (cvData.languages && cvData.languages.length > 0) {
      const duplicateLanguages = this.findDuplicateLanguages(cvData.languages);
      if (duplicateLanguages.length > 0) {
        warnings.push(`Duplicate languages found: ${duplicateLanguages.join(', ')}`);
      }
    }

    return {
      isValid: missingFields.length === 0,
      missingFields,
      warnings
    };
  }

  validateSkillConflicts(existingSkills: any[], newSkillName: string): { hasConflict: boolean; conflictType?: string; suggestion?: string } {
    if (!existingSkills || !newSkillName) {
      return { hasConflict: false };
    }

    const normalizedNewSkill = newSkillName.toLowerCase().trim();
    
    // Check for exact duplicates
    const exactMatch = existingSkills.find(skill => 
      skill?.name?.toLowerCase().trim() === normalizedNewSkill
    );
    
    if (exactMatch) {
      return {
        hasConflict: true,
        conflictType: 'duplicate',
        suggestion: `Skill "${newSkillName}" already exists with level "${exactMatch.level}"`
      };
    }

    // Check for similar skills (fuzzy matching)
    const similarSkill = existingSkills.find(skill => {
      if (!skill?.name) return false;
      const existingName = skill.name.toLowerCase().trim();
      return this.calculateSimilarity(existingName, normalizedNewSkill) > 0.8;
    });

    if (similarSkill) {
      return {
        hasConflict: true,
        conflictType: 'similar',
        suggestion: `Similar skill "${similarSkill.name}" already exists. Consider updating instead.`
      };
    }

    return { hasConflict: false };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidDateFormat(date: string): boolean {
    const dateRegex = /^\d{4}-\d{2}$/;
    return dateRegex.test(date);
  }

  private findDuplicateSkills(skills: any[]): string[] {
    const skillNames = skills
      .filter(skill => skill?.name?.trim())
      .map(skill => skill.name.toLowerCase().trim());
    
    const duplicates = skillNames.filter((name, index) => 
      skillNames.indexOf(name) !== index
    );
    
    return [...new Set(duplicates)];
  }

  private findDuplicateLanguages(languages: any[]): string[] {
    const languageNames = languages
      .filter(lang => lang?.name?.trim())
      .map(lang => lang.name.toLowerCase().trim());
    
    const duplicates = languageNames.filter((name, index) => 
      languageNames.indexOf(name) !== index
    );
    
    return [...new Set(duplicates)];
  }

  private calculateSimilarity(str1: string, str2: string): number {
    // Simple Levenshtein distance calculation
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1, // deletion
          matrix[j - 1][i] + 1, // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }
    
    const distance = matrix[str2.length][str1.length];
    const maxLength = Math.max(str1.length, str2.length);
    return 1 - (distance / maxLength);
  }

  // Quick validation methods for real-time feedback
  isValidPhoneNumber(phone: string): boolean {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  isValidLinkedInUrl(url: string): boolean {
    const linkedinRegex = /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w\-]+\/?$/;
    return linkedinRegex.test(url);
  }

  isValidWebsiteUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  getPasswordStrength(password: string): { strength: number; suggestions: string[] } {
    // For future user accounts feature
    const suggestions: string[] = [];
    let strength = 0;
    
    if (password.length >= 8) strength += 25;
    else suggestions.push('Use at least 8 characters');
    
    if (/[A-Z]/.test(password)) strength += 25;
    else suggestions.push('Include uppercase letters');
    
    if (/[0-9]/.test(password)) strength += 25;
    else suggestions.push('Include numbers');
    
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    else suggestions.push('Include special characters');
    
    return { strength, suggestions };
  }
} 