import { Injectable } from '@angular/core';
import { PartialCVData, PersonalInfo, WorkExperience, Education, Skill } from '../interfaces/cv-data.interface';

export interface ATSScoreResult {
  overallScore: number;
  categories: {
    [key: string]: {
      score: number;
      maxScore: number;
      suggestions: string[];
    };
  };
  suggestions: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AtsScoreService {

  constructor() { }

  calculateATSScore(cvData: PartialCVData): ATSScoreResult {
    const result: ATSScoreResult = {
      overallScore: 0,
      categories: {},
      suggestions: []
    };

    // Contact Information (20 points)
    result.categories['contact'] = this.evaluateContactInfo(cvData.personalInfo || {});
    
    // Work Experience (25 points)
    result.categories['experience'] = this.evaluateExperience(cvData.experience || []);
    
    // Skills (20 points)
    result.categories['skills'] = this.evaluateSkills(cvData.skills || []);
    
    // Education (15 points)
    result.categories['education'] = this.evaluateEducation(cvData.education || []);
    
    // Professional Summary (10 points)
    result.categories['summary'] = this.evaluateSummary(cvData.personalInfo?.summary || '');
    
    // Format & Structure (10 points)
    result.categories['format'] = this.evaluateFormat(cvData);

    // Calculate overall score
    const totalScore = Object.values(result.categories).reduce((sum, cat) => sum + cat.score, 0);
    const maxPossibleScore = Object.values(result.categories).reduce((sum, cat) => sum + cat.maxScore, 0);
    result.overallScore = Math.round((totalScore / maxPossibleScore) * 100);

    // Compile all suggestions
    result.suggestions = Object.values(result.categories)
      .flatMap(category => category.suggestions)
      .slice(0, 5); // Top 5 suggestions

    return result;
  }

  private evaluateContactInfo(personalInfo: Partial<PersonalInfo>) {
    const result = { score: 0, maxScore: 20, suggestions: [] as string[] };
    
    if (personalInfo.fullName?.trim()) result.score += 5;
    else result.suggestions.push('Add your full name');
    
    if (personalInfo.email?.includes('@')) result.score += 5;
    else result.suggestions.push('Add a professional email address');
    
    if (personalInfo.phone?.trim()) result.score += 3;
    else result.suggestions.push('Add your phone number');
    
    if (personalInfo.location?.trim()) result.score += 3;
    else result.suggestions.push('Add your location (city, state)');
    
    if (personalInfo.linkedin?.includes('linkedin.com')) result.score += 2;
    else result.suggestions.push('Add your LinkedIn profile URL');
    
    if (personalInfo.website?.trim()) result.score += 2;
    else result.suggestions.push('Consider adding a professional website or portfolio');

    return result;
  }

  private evaluateExperience(experience: Partial<WorkExperience>[]) {
    const result = { score: 0, maxScore: 25, suggestions: [] as string[] };
    
    if (experience.length === 0) {
      result.suggestions.push('Add at least one work experience entry');
      return result;
    }

    // Check for complete experience entries
    const completeEntries = experience.filter(exp => 
      exp.title?.trim() && exp.company?.trim() && exp.startDate?.trim()
    );
    
    result.score += Math.min(completeEntries.length * 5, 15); // Up to 3 entries
    
    if (completeEntries.length < 2) {
      result.suggestions.push('Add more work experience entries for better ATS score');
    }

    // Check for quantified achievements
    const hasQuantifiedAchievements = experience.some(exp => 
      exp.description && /\d+/.test(exp.description)
    );
    
    if (hasQuantifiedAchievements) result.score += 5;
    else result.suggestions.push('Add quantified achievements with numbers and percentages');

    // Check for action verbs
    const actionVerbs = ['led', 'managed', 'developed', 'implemented', 'improved', 'increased', 'reduced', 'created', 'designed', 'optimized'];
    const hasActionVerbs = experience.some(exp => 
      exp.description && actionVerbs.some(verb => exp.description!.toLowerCase().includes(verb))
    );
    
    if (hasActionVerbs) result.score += 5;
    else result.suggestions.push('Use strong action verbs in your experience descriptions');

    return result;
  }

  private evaluateSkills(skills: Partial<Skill>[]) {
    const result = { score: 0, maxScore: 20, suggestions: [] as string[] };
    
    if (skills.length === 0) {
      result.suggestions.push('Add technical and professional skills');
      return result;
    }

    const validSkills = skills.filter(skill => skill.name?.trim());
    result.score += Math.min(validSkills.length * 2, 15); // Up to 7-8 skills
    
    if (validSkills.length < 5) {
      result.suggestions.push('Add more relevant skills (aim for 8-12 skills)');
    }

    // Check for skill levels
    const hasLevels = validSkills.some(skill => skill.level?.trim());
    if (hasLevels) result.score += 5;
    else result.suggestions.push('Add proficiency levels to your skills');

    return result;
  }

  private evaluateEducation(education: Partial<Education>[]) {
    const result = { score: 0, maxScore: 15, suggestions: [] as string[] };
    
    if (education.length === 0) {
      result.suggestions.push('Add your educational background');
      return result;
    }

    const completeEntries = education.filter(edu => 
      edu.degree?.trim() && edu.institution?.trim()
    );
    
    result.score += Math.min(completeEntries.length * 10, 15);
    
    if (completeEntries.length === 0) {
      result.suggestions.push('Complete your education entries with degree and institution');
    }

    return result;
  }

  private evaluateSummary(summary: string) {
    const result = { score: 0, maxScore: 10, suggestions: [] as string[] };
    
    if (!summary?.trim()) {
      result.suggestions.push('Add a professional summary section');
      return result;
    }

    const wordCount = summary.trim().split(/\s+/).length;
    
    if (wordCount >= 30 && wordCount <= 80) {
      result.score += 5;
    } else if (wordCount < 30) {
      result.suggestions.push('Expand your professional summary (aim for 30-80 words)');
    } else {
      result.suggestions.push('Shorten your professional summary (aim for 30-80 words)');
    }

    // Check for industry keywords
    const techKeywords = ['software', 'development', 'engineering', 'programming', 'technical', 'systems', 'applications', 'technologies'];
    const hasKeywords = techKeywords.some(keyword => 
      summary.toLowerCase().includes(keyword)
    );
    
    if (hasKeywords) result.score += 5;
    else result.suggestions.push('Include relevant industry keywords in your summary');

    return result;
  }

  private evaluateFormat(cvData: PartialCVData) {
    const result = { score: 0, maxScore: 10, suggestions: [] as string[] };
    
    // Check for standard sections
    const hasSummary = cvData.personalInfo?.summary?.trim();
    const hasExperience = (cvData.experience?.length ?? 0) > 0;
    const hasEducation = (cvData.education?.length ?? 0) > 0;
    const hasSkills = (cvData.skills?.length ?? 0) > 0;
    
    const sectionCount = [hasSummary, hasExperience, hasEducation, hasSkills].filter(Boolean).length;
    result.score += sectionCount * 2; // 2 points per section

    if (sectionCount < 4) {
      result.suggestions.push('Include all standard sections: Summary, Experience, Education, Skills');
    }

    // Check for consistent date formats
    const experiences = cvData.experience || [];
    const hasConsistentDates = experiences.every(exp => 
      exp?.startDate?.match(/^\d{4}-\d{2}$/) || !exp?.startDate
    );
    
    if (hasConsistentDates || experiences.length === 0) result.score += 2;
    else result.suggestions.push('Use consistent date formats (YYYY-MM)');

    return result;
  }

  getScoreColor(score: number): string {
    if (score >= 80) return '#10b981'; // Green
    if (score >= 60) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  }

  getScoreDescription(score: number): string {
    if (score >= 80) return 'Excellent ATS Compatibility';
    if (score >= 60) return 'Good ATS Compatibility';
    if (score >= 40) return 'Fair ATS Compatibility';
    return 'Needs Improvement';
  }
} 