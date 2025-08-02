import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { JobAnalysisService, JobAnalysis, AnalyzedSkill } from '../../services/job-analysis.service';
import { CvValidationService } from '../../services/cv-validation.service';
import { PartialCVData } from '../../interfaces/cv-data.interface';
import { APP_CONSTANTS } from '../../constants/app.constants';

@Component({
  selector: 'app-job-analyzer',
  templateUrl: './job-analyzer.component.html',
  styleUrls: ['./job-analyzer.component.scss']
})
export class JobAnalyzerComponent implements OnInit, OnChanges {
  @Input() cvData: PartialCVData = {};
  @Output() cvUpdate = new EventEmitter<PartialCVData>();
  @Output() skillSuggestions = new EventEmitter<string[]>();

  jobDescription: string = '';
  analysis: JobAnalysis | null = null;
  isAnalyzing: boolean = false;
  showResults: boolean = false;
  selectedTab: 'overview' | 'skills' | 'suggestions' | 'match' = 'overview';
  
  // Notification system
  notification: { message: string; type: 'success' | 'error' | 'warning' | 'info' } | null = null;

  // Sample job description for demo
  sampleJobDescription = `Senior Software Engineer - Full Stack Development

We are looking for an experienced Senior Software Engineer to join our growing engineering team. You will be responsible for designing, developing, and maintaining scalable web applications using modern technologies.

Key Responsibilities:
• Develop and maintain full-stack web applications using React and Node.js
• Design and implement RESTful APIs and microservices architecture
• Collaborate with cross-functional teams including product managers and designers
• Lead code reviews and mentor junior developers
• Optimize application performance and ensure scalability
• Implement automated testing and CI/CD pipelines
• Participate in agile development processes and sprint planning

Required Qualifications:
• 5+ years of experience in software development
• Strong proficiency in JavaScript, TypeScript, and modern frameworks (React, Angular)
• Experience with Node.js, Express, and RESTful API development
• Proficient in database technologies (MySQL, PostgreSQL, MongoDB)
• Experience with cloud platforms (AWS, Azure, or Google Cloud)
• Knowledge of containerization technologies (Docker, Kubernetes)
• Familiarity with version control systems (Git) and CI/CD tools
• Strong problem-solving skills and attention to detail
• Excellent communication and teamwork abilities

Preferred Qualifications:
• Experience with GraphQL and modern state management libraries
• Knowledge of microservices architecture and distributed systems
• Experience with DevOps practices and infrastructure as code
• Familiarity with Agile/Scrum methodologies
• Bachelor's degree in Computer Science or related field

What We Offer:
• Competitive salary and equity package
• Comprehensive health insurance
• Flexible work arrangements and remote work options
• Professional development opportunities
• Modern office environment with latest technology`;

  constructor(
    private jobAnalysisService: JobAnalysisService,
    private validationService: CvValidationService
  ) {}

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['cvData'] && this.cvData && this.analysis) {
      // Re-analyze with updated CV data to refresh match scores
      this.analysis = this.jobAnalysisService.analyzeJobDescription(this.jobDescription, this.cvData);
    }
  }

  analyzeJob() {
    // Validate job description
    const validation = this.validationService.validateJobDescription(this.jobDescription);
    
    if (!validation.isValid) {
      this.showNotification(validation.errors[0], 'warning');
      return;
    }

    this.isAnalyzing = true;
    
    // Use requestAnimationFrame for better performance
    requestAnimationFrame(() => {
      try {
        this.analysis = this.jobAnalysisService.analyzeJobDescription(this.jobDescription, this.cvData);
        this.showResults = true;
        this.selectedTab = 'overview';
        this.showNotification('Job analysis completed successfully!', 'success');
      } catch (error) {
        this.showNotification('Error analyzing job description. Please try again.', 'error');
        console.error('Job analysis error:', error);
      } finally {
        this.isAnalyzing = false;
      }
    });
  }

  loadSampleJob() {
    this.jobDescription = this.sampleJobDescription;
  }

  clearAnalysis() {
    this.jobDescription = '';
    this.analysis = null;
    this.showResults = false;
  }

  selectTab(tab: 'overview' | 'skills' | 'suggestions' | 'match') {
    this.selectedTab = tab;
  }

  applySuggestion(suggestion: any) {
    if (!this.analysis) return;

    if (suggestion.type === 'skill') {
      // Extract skill name from suggestion
      const skillMatch = suggestion.suggestion.match(/Add "([^"]+)"/);
      if (skillMatch) {
        const skillName = skillMatch[1];
        this.addSkillToCV(skillName);
      }
    }
  }

  addSkillToCV(skillName: string) {
    const updatedCV: PartialCVData = { ...this.cvData };
    const currentSkills = updatedCV.skills || [];
    
    // Check for conflicts using validation service
    const conflictCheck = this.validationService.validateSkillConflicts(currentSkills, skillName);
    
    if (conflictCheck.hasConflict) {
      this.showNotification(conflictCheck.suggestion || 'Skill conflict detected', 'warning');
      return;
    }
    
    // Add the skill
    currentSkills.push({
      name: skillName,
      level: 'Intermediate'
    });
    updatedCV.skills = currentSkills;
    this.cvUpdate.emit(updatedCV);
    
    // Update analysis to reflect the change
    if (this.analysis) {
      this.analysis = this.jobAnalysisService.analyzeJobDescription(this.jobDescription, updatedCV);
    }
    
    this.showNotification(`Added "${skillName}" to your skills`, 'success');
  }

  addAllCriticalSkills() {
    if (!this.analysis) return;

    const criticalSkills = this.analysis.requiredSkills
      .filter(skill => skill.importance === 'critical' && !skill.inYourCV)
      .slice(0, 5);

    criticalSkills.forEach(skill => {
      this.addSkillToCV(skill.name);
    });
  }

  getMatchScoreColor(): string {
    if (!this.analysis) return '#6b7280';
    
    const score = this.analysis.matchScore;
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#ef4444';
    return '#6b7280';
  }

  getMatchScoreDescription(): string {
    if (!this.analysis) return '';
    
    const score = this.analysis.matchScore;
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Needs Improvement';
  }

  getSkillColor(skill: AnalyzedSkill): string {
    if (skill.inYourCV) return '#10b981';
    
    switch (skill.importance) {
      case 'critical': return '#ef4444';
      case 'important': return '#f59e0b';
      default: return '#6b7280';
    }
  }

  getSkillIcon(skill: AnalyzedSkill): string {
    if (skill.inYourCV) return 'check_circle';
    
    switch (skill.importance) {
      case 'critical': return 'error';
      case 'important': return 'warning';
      default: return 'help';
    }
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      default: return '#6b7280';
    }
  }

  formatJobTitle(): string {
    let title = this.analysis?.title || 'Job Position';
    
    // Limit title length to prevent overflow
    if (title.length > 60) {
      title = title.substring(0, 60) + '...';
    }
    
    // Clean up the title - capitalize first letter of each word
    return title
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  formatCompanyName(): string {
    let company = this.analysis?.company || 'Technology Company';
    
    // Limit company name length
    if (company.length > 40) {
      company = company.substring(0, 40) + '...';
    }
    
    // Clean up the company name
    return company
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  exportAnalysis() {
    if (!this.analysis) return;

    const exportData = {
      jobTitle: this.analysis.title,
      company: this.analysis.company,
      analysisDate: new Date().toISOString(),
      matchScore: this.analysis.matchScore,
      requiredSkills: this.analysis.requiredSkills,
      suggestions: this.analysis.suggestions,
      keywords: this.analysis.keywords
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], 
      { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `job-analysis-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Helper methods for template
  hasCriticalMissingSkills(): boolean {
    if (!this.analysis) return false;
    return this.analysis.requiredSkills.some(s => s.importance === 'critical' && !s.inYourCV);
  }

  getSkillsYouHave(): number {
    if (!this.analysis) return 0;
    return this.analysis.requiredSkills.filter(s => s.inYourCV).length;
  }

  getMissingSkillsCount(): number {
    if (!this.analysis) return 0;
    return this.analysis.requiredSkills.filter(s => !s.inYourCV).length;
  }

  getTopKeywords(): string {
    if (!this.analysis) return '';
    return this.analysis.keywords.slice(0, 5).join(', ');
  }

  getTopTechnologies(): string {
    if (!this.analysis) return '';
    return this.analysis.technologies.slice(0, 5).join(', ');
  }

  getTopSoftSkills(): string {
    if (!this.analysis) return '';
    return this.analysis.softSkills.slice(0, 4).join(', ');
  }

  getTopKeywordsForDisplay(): string[] {
    if (!this.analysis) return [];
    return this.analysis.keywords.slice(0, 15);
  }

  hasKeywords(): boolean {
    if (!this.analysis) return false;
    return this.analysis.keywords.length > 0;
  }

  hasTechnologies(): boolean {
    if (!this.analysis) return false;
    return this.analysis.technologies.length > 0;
  }

  hasSoftSkills(): boolean {
    if (!this.analysis) return false;
    return this.analysis.softSkills.length > 0;
  }

  hasActionVerbs(): boolean {
    if (!this.analysis) return false;
    return this.analysis.actionVerbs.length > 0;
  }

  hasIndustryTerms(): boolean {
    if (!this.analysis) return false;
    return this.analysis.industryTerms.length > 0;
  }

  hasExperienceRequirement(): boolean {
    if (!this.analysis) return false;
    return this.analysis.experience.minYears !== null;
  }

  getExperienceRange(): string {
    if (!this.analysis || !this.analysis.experience.minYears) return '';
    return this.analysis.experience.maxYears ? 
      `${this.analysis.experience.minYears}-${this.analysis.experience.maxYears}` :
      `${this.analysis.experience.minYears}+`;
  }

  // Notification methods
  showNotification(message: string, type: 'success' | 'error' | 'warning' | 'info') {
    this.notification = { message, type };
    // Auto-hide after configured delay
    setTimeout(() => {
      this.notification = null;
    }, APP_CONSTANTS.NOTIFICATION.AUTO_HIDE_DELAY);
  }

  hideNotification() {
    this.notification = null;
  }
} 