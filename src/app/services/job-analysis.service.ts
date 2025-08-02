import { Injectable } from '@angular/core';
import { PartialCVData } from '../interfaces/cv-data.interface';

export interface JobAnalysis {
  title: string;
  company: string;
  requiredSkills: AnalyzedSkill[];
  preferredSkills: AnalyzedSkill[];
  keywords: string[];
  technologies: string[];
  qualifications: string[];
  responsibilities: string[];
  benefits: string[];
  experience: {
    minYears: number | null;
    maxYears: number | null;
    level: string;
  };
  education: string[];
  certifications: string[];
  softSkills: string[];
  industryTerms: string[];
  actionVerbs: string[];
  matchScore: number;
  suggestions: JobSuggestion[];
}

export interface AnalyzedSkill {
  name: string;
  frequency: number;
  importance: 'critical' | 'important' | 'preferred';
  category: 'technical' | 'soft' | 'tool' | 'framework' | 'language';
  inYourCV: boolean;
}

export interface JobSuggestion {
  type: 'skill' | 'keyword' | 'experience' | 'education' | 'format';
  section: string;
  suggestion: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  impact: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobAnalysisService {

  // Comprehensive skill databases
  private techSkills = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'C++', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
    'React', 'Angular', 'Vue.js', 'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel',
    'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'CI/CD', 'DevOps',
    'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'GraphQL', 'REST API',
    'Git', 'GitHub', 'GitLab', 'Jira', 'Confluence', 'Slack', 'Agile', 'Scrum', 'Kanban',
    'HTML', 'CSS', 'SASS', 'SCSS', 'Bootstrap', 'Tailwind', 'Material-UI', 'Webpack', 'Babel',
    'TensorFlow', 'PyTorch', 'Machine Learning', 'AI', 'Data Science', 'Analytics', 'Power BI', 'Tableau',
    'Salesforce', 'HubSpot', 'WordPress', 'Shopify', 'Magento', 'Adobe', 'Figma', 'Sketch'
  ];

  private softSkills = [
    'Communication', 'Leadership', 'Teamwork', 'Problem Solving', 'Critical Thinking', 'Creativity',
    'Adaptability', 'Time Management', 'Project Management', 'Analytical Skills', 'Attention to Detail',
    'Customer Service', 'Presentation Skills', 'Negotiation', 'Conflict Resolution', 'Mentoring',
    'Strategic Planning', 'Decision Making', 'Innovation', 'Collaboration', 'Cross-functional'
  ];

  private experienceLevels = [
    { keywords: ['entry level', 'junior', 'associate', '0-2 years'], level: 'Entry Level', years: 1 },
    { keywords: ['mid level', 'intermediate', '2-5 years', '3-5 years'], level: 'Mid Level', years: 3 },
    { keywords: ['senior', 'lead', '5+ years', '5-8 years'], level: 'Senior Level', years: 6 },
    { keywords: ['principal', 'staff', 'architect', '8+ years'], level: 'Principal Level', years: 8 },
    { keywords: ['director', 'vp', 'head of', 'chief'], level: 'Executive Level', years: 10 }
  ];

  private actionVerbs = [
    'develop', 'implement', 'design', 'create', 'build', 'manage', 'lead', 'optimize', 'improve',
    'analyze', 'collaborate', 'coordinate', 'execute', 'deliver', 'maintain', 'support', 'integrate',
    'architect', 'scale', 'automate', 'deploy', 'monitor', 'troubleshoot', 'mentor', 'drive'
  ];

  constructor() { }

  analyzeJobDescription(jobDescription: string, currentCV: PartialCVData = {}): JobAnalysis {
    const cleanText = this.cleanText(jobDescription);
    const sentences = this.splitIntoSentences(cleanText);
    
    return {
      title: this.extractJobTitle(cleanText),
      company: this.extractCompany(cleanText),
      requiredSkills: this.extractSkills(cleanText, 'required', currentCV),
      preferredSkills: this.extractSkills(cleanText, 'preferred', currentCV),
      keywords: this.extractKeywords(cleanText),
      technologies: this.extractTechnologies(cleanText),
      qualifications: this.extractQualifications(sentences),
      responsibilities: this.extractResponsibilities(sentences),
      benefits: this.extractBenefits(sentences),
      experience: this.extractExperienceRequirements(cleanText),
      education: this.extractEducationRequirements(cleanText),
      certifications: this.extractCertifications(cleanText),
      softSkills: this.extractSoftSkills(cleanText, currentCV),
      industryTerms: this.extractIndustryTerms(cleanText),
      actionVerbs: this.extractActionVerbs(cleanText),
      matchScore: this.calculateMatchScore(cleanText, currentCV),
      suggestions: this.generateSuggestions(cleanText, currentCV)
    };
  }

  private cleanText(text: string): string {
    return text
      .replace(/[^\w\s\-\.]/gi, ' ')
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .trim();
  }

  private splitIntoSentences(text: string): string[] {
    return text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  }

  private extractJobTitle(text: string): string {
    const titlePatterns = [
      /job title[:\s]+([^,\n.]{3,50})/i,
      /position[:\s]+([^,\n.]{3,50})/i,
      /role[:\s]+([^,\n.]{3,50})/i,
      /^([^,\n.]*engineer[^,\n.]{0,20})/im,
      /^([^,\n.]*developer[^,\n.]{0,20})/im,
      /^([^,\n.]*manager[^,\n.]{0,20})/im,
      /^([^,\n.]*analyst[^,\n.]{0,20})/im,
      /^([^,\n.]*specialist[^,\n.]{0,20})/im,
      // Try to extract from the beginning of sentences
      /\b(senior|junior|lead|principal|staff)?\s*([a-z\s]+(?:engineer|developer|manager|analyst|specialist|designer|architect))\b/i
    ];

    for (const pattern of titlePatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        let title = match[1].trim();
        // Ensure title is reasonable length (3-50 characters)
        if (title.length >= 3 && title.length <= 50) {
          return title;
        }
      }
    }
    
    // If no pattern matches, try to extract from the first few words
    const words = text.split(/\s+/).slice(0, 8);
    const firstLine = words.join(' ');
    
    // Look for common job-related keywords in the first line
    const jobKeywords = ['engineer', 'developer', 'manager', 'analyst', 'specialist', 'designer', 'architect', 'lead', 'senior', 'junior'];
    if (jobKeywords.some(keyword => firstLine.toLowerCase().includes(keyword))) {
      return firstLine.length > 50 ? firstLine.substring(0, 50) + '...' : firstLine;
    }
    
    return 'Software Engineer'; // Default fallback
  }

  private extractCompany(text: string): string {
    const companyPatterns = [
      /company[:\s]+([^,\n]+)/i,
      /at ([A-Z][a-zA-Z\s]+(?:Inc|LLC|Corp|Company|Ltd))/i,
      /([A-Z][a-zA-Z\s]+(?:Inc|LLC|Corp|Company|Ltd))/i
    ];

    for (const pattern of companyPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    return 'Company';
  }

  private extractSkills(text: string, type: 'required' | 'preferred', currentCV: PartialCVData): AnalyzedSkill[] {
    const skills: AnalyzedSkill[] = [];
    const currentSkills = (currentCV.skills || [])
      .map(s => s?.name?.toLowerCase())
      .filter(Boolean) as string[];

    // Extract technical skills
    this.techSkills.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        skills.push({
          name: skill,
          frequency: matches.length,
          importance: this.determineImportance(skill, text, type),
          category: this.categorizeSkill(skill),
          inYourCV: currentSkills.includes(skill.toLowerCase())
        });
      }
    });

    return skills.sort((a, b) => b.frequency - a.frequency).slice(0, 15);
  }

  private extractSoftSkills(text: string, currentCV: PartialCVData): string[] {
    const foundSkills: string[] = [];
    
    this.softSkills.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      if (regex.test(text)) {
        foundSkills.push(skill);
      }
    });

    return foundSkills.slice(0, 8);
  }

  private extractTechnologies(text: string): string[] {
    const technologies: string[] = [];
    const techPatterns = [
      /technologies?[:\s]+([^.]+)/gi,
      /tools?[:\s]+([^.]+)/gi,
      /platforms?[:\s]+([^.]+)/gi,
      /frameworks?[:\s]+([^.]+)/gi
    ];

    techPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const techs = match.split(/[,;]+/).map(t => t.trim()).filter(t => t.length > 2);
          technologies.push(...techs);
        });
      }
    });

    return [...new Set(technologies)].slice(0, 10);
  }

  private extractKeywords(text: string): string[] {
    const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'an', 'a', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'can', 'may', 'might', 'must', 'shall'];
    
    const words = text.toLowerCase()
      .split(/\s+/)
      .filter(word => 
        word.length > 3 && 
        !commonWords.includes(word) &&
        /^[a-z]+$/i.test(word)
      );

    const wordFreq: { [key: string]: number } = {};
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });

    return Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([word]) => word);
  }

  private extractExperienceRequirements(text: string): { minYears: number | null; maxYears: number | null; level: string } {
    const yearsPattern = /(\d+)[\s\-+to]*(\d+)?\s*years?\s*(of\s*)?(experience|exp)/gi;
    const match = text.match(yearsPattern);
    
    let minYears: number | null = null;
    let maxYears: number | null = null;
    let level = 'Not Specified';

    if (match) {
      const numbers = match[0].match(/\d+/g);
      if (numbers) {
        minYears = parseInt(numbers[0]);
        if (numbers.length > 1) {
          maxYears = parseInt(numbers[1]);
        }
      }
    }

    // Determine level based on keywords
    for (const levelInfo of this.experienceLevels) {
      for (const keyword of levelInfo.keywords) {
        if (text.includes(keyword)) {
          level = levelInfo.level;
          if (!minYears) minYears = levelInfo.years;
          break;
        }
      }
      if (level !== 'Not Specified') break;
    }

    return { minYears, maxYears, level };
  }

  private extractQualifications(sentences: string[]): string[] {
    const qualificationKeywords = ['require', 'must have', 'essential', 'mandatory', 'needed'];
    return sentences
      .filter(sentence => 
        qualificationKeywords.some(keyword => sentence.includes(keyword))
      )
      .slice(0, 5);
  }

  private extractResponsibilities(sentences: string[]): string[] {
    const responsibilityKeywords = ['responsible', 'duties', 'will', 'role involves', 'you will'];
    return sentences
      .filter(sentence => 
        responsibilityKeywords.some(keyword => sentence.includes(keyword)) ||
        this.actionVerbs.some(verb => sentence.includes(verb))
      )
      .slice(0, 8);
  }

  private extractBenefits(sentences: string[]): string[] {
    const benefitKeywords = ['benefits', 'offer', 'package', 'perks', 'compensation'];
    return sentences
      .filter(sentence => 
        benefitKeywords.some(keyword => sentence.includes(keyword))
      )
      .slice(0, 5);
  }

  private extractEducationRequirements(text: string): string[] {
    const educationKeywords = ['degree', 'bachelor', 'master', 'phd', 'diploma', 'certification', 'graduate'];
    const requirements: string[] = [];
    
    educationKeywords.forEach(keyword => {
      const regex = new RegExp(`([^.]*${keyword}[^.]*\\.?)`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        requirements.push(...matches);
      }
    });

    return [...new Set(requirements)].slice(0, 3);
  }

  private extractCertifications(text: string): string[] {
    const certPatterns = [
      /AWS Certified/gi, /Azure Certified/gi, /Google Cloud/gi,
      /PMP/gi, /Scrum Master/gi, /Agile/gi,
      /Salesforce/gi, /Microsoft Certified/gi, /Oracle Certified/gi,
      /CISSP/gi, /CompTIA/gi, /Cisco/gi
    ];

    const certs: string[] = [];
    certPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        certs.push(...matches);
      }
    });

    return [...new Set(certs)];
  }

  private extractIndustryTerms(text: string): string[] {
    const industryTerms = [
      'agile', 'scrum', 'devops', 'ci/cd', 'microservices', 'cloud native',
      'full stack', 'frontend', 'backend', 'api', 'restful', 'graphql',
      'machine learning', 'artificial intelligence', 'data science', 'analytics',
      'cybersecurity', 'blockchain', 'iot', 'mobile development'
    ];

    return industryTerms.filter(term => text.includes(term));
  }

  private extractActionVerbs(text: string): string[] {
    return this.actionVerbs.filter(verb => text.includes(verb)).slice(0, 10);
  }

  private determineImportance(skill: string, text: string, type: string): 'critical' | 'important' | 'preferred' {
    const criticalKeywords = ['required', 'must', 'essential', 'mandatory'];
    const importantKeywords = ['important', 'strong', 'solid', 'proficient'];
    
    const skillContext = this.getSkillContext(skill, text);
    
    if (criticalKeywords.some(keyword => skillContext.includes(keyword))) {
      return 'critical';
    } else if (importantKeywords.some(keyword => skillContext.includes(keyword))) {
      return 'important';
    }
    return 'preferred';
  }

  private getSkillContext(skill: string, text: string): string {
    const regex = new RegExp(`(.{50}${skill}.{50})`, 'gi');
    const match = text.match(regex);
    return match ? match[0] : '';
  }

  private categorizeSkill(skill: string): 'technical' | 'soft' | 'tool' | 'framework' | 'language' {
    const frameworks = ['React', 'Angular', 'Vue.js', 'Django', 'Spring', 'Laravel'];
    const languages = ['JavaScript', 'Python', 'Java', 'C#', 'PHP', 'Ruby', 'Go'];
    const tools = ['Git', 'Docker', 'Jenkins', 'Jira', 'AWS', 'Azure'];
    
    if (languages.some(lang => skill.includes(lang))) return 'language';
    if (frameworks.some(fw => skill.includes(fw))) return 'framework';
    if (tools.some(tool => skill.includes(tool))) return 'tool';
    return 'technical';
  }

  private calculateMatchScore(jobText: string, currentCV: PartialCVData): number {
    let score = 0;
    let maxScore = 0;

    // Check skill matches
    const currentSkills = (currentCV.skills || [])
      .map(s => s?.name?.toLowerCase())
      .filter(Boolean) as string[];
    this.techSkills.forEach(skill => {
      if (jobText.includes(skill.toLowerCase())) {
        maxScore += 2;
        if (currentSkills.includes(skill.toLowerCase())) {
          score += 2;
        }
      }
    });

    // Check experience level
    const experience = this.extractExperienceRequirements(jobText);
    const currentExperience = this.calculateCurrentExperience(currentCV);
    if (experience.minYears && currentExperience >= experience.minYears) {
      score += 10;
    }
    maxScore += 10;

    return maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  }

  private calculateCurrentExperience(cv: PartialCVData): number {
    const experiences = cv.experience || [];
    let totalMonths = 0;

    experiences.forEach(exp => {
      if (exp?.startDate) {
        const startDate = new Date(exp.startDate + '-01');
        const endDate = exp.current ? new Date() : new Date((exp.endDate || exp.startDate) + '-01');
        const months = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
        totalMonths += Math.max(0, months);
      }
    });

    return Math.round(totalMonths / 12);
  }

  private generateSuggestions(jobText: string, currentCV: PartialCVData): JobSuggestion[] {
    const suggestions: JobSuggestion[] = [];

    // Skill suggestions
    const requiredSkills = this.extractSkills(jobText, 'required', currentCV);
    const missingSkills = requiredSkills.filter(skill => !skill.inYourCV);

    missingSkills.slice(0, 5).forEach(skill => {
      suggestions.push({
        type: 'skill',
        section: 'Skills',
        suggestion: `Add "${skill.name}" to your skills section`,
        reason: `This skill appears ${skill.frequency} time(s) in the job description`,
        priority: skill.importance === 'critical' ? 'high' : 'medium',
        impact: 'Increases ATS matching and recruiter appeal'
      });
    });

    // Keyword suggestions
    const keywords = this.extractKeywords(jobText);
    const actionVerbs = this.extractActionVerbs(jobText);

    if (actionVerbs.length > 0) {
      suggestions.push({
        type: 'experience',
        section: 'Work Experience',
        suggestion: `Use action verbs like: ${actionVerbs.slice(0, 3).join(', ')}`,
        reason: 'These verbs appear frequently in the job description',
        priority: 'medium',
        impact: 'Makes your experience descriptions more impactful'
      });
    }

    return suggestions;
  }

  // Public method to apply job analysis suggestions to CV
  applySuggestionsToCV(analysis: JobAnalysis, currentCV: PartialCVData): PartialCVData {
    const updatedCV = { ...currentCV };

    // Add missing critical skills
    const criticalSkills = analysis.requiredSkills
      .filter(skill => skill.importance === 'critical' && !skill.inYourCV)
      .slice(0, 3);

    if (criticalSkills.length > 0) {
      const currentSkills = updatedCV.skills || [];
      criticalSkills.forEach(skill => {
        currentSkills.push({
          name: skill.name,
          level: 'Intermediate' // Default level
        });
      });
      updatedCV.skills = currentSkills;
    }

    return updatedCV;
  }
} 