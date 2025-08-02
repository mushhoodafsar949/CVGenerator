import { Injectable } from '@angular/core';
import { PartialCVData } from '../interfaces/cv-data.interface';

export interface CVTemplate {
  id: string;
  name: string;
  description: string;
  industry: string[];
  atsScore: number;
  preview: string;
  styles: TemplateStyles;
  features: string[];
}

export interface TemplateStyles {
  // Header styles
  headerBackground: string;
  headerColor: string;
  nameSize: string;
  nameFontWeight: string;
  
  // Section styles
  sectionTitleColor: string;
  sectionTitleSize: string;
  sectionBorder: string;
  
  // Content styles
  textColor: string;
  fontSize: string;
  lineHeight: string;
  fontFamily: string;
  
  // Layout
  layout: 'single-column' | 'two-column' | 'modern-split';
  spacing: 'compact' | 'normal' | 'spacious';
}

@Injectable({
  providedIn: 'root'
})
export class TemplateService {

  private templates: CVTemplate[] = [
    {
      id: 'professional',
      name: 'Professional Classic',
      description: 'Clean, traditional layout perfect for corporate environments',
      industry: ['Technology', 'Finance', 'Consulting', 'Healthcare'],
      atsScore: 95,
      preview: '/assets/templates/professional-preview.png',
      features: ['ATS Optimized', 'Clean Layout', 'Professional Fonts', 'Standard Sections'],
      styles: {
        headerBackground: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
        headerColor: '#ffffff',
        nameSize: '24pt',
        nameFontWeight: 'bold',
        sectionTitleColor: '#1f2937',
        sectionTitleSize: '14pt',
        sectionBorder: '2px solid #2563eb',
        textColor: '#374151',
        fontSize: '11pt',
        lineHeight: '1.5',
        fontFamily: 'Arial, sans-serif',
        layout: 'single-column',
        spacing: 'normal'
      }
    },
    {
      id: 'modern',
      name: 'Modern Tech',
      description: 'Contemporary design with subtle colors, ideal for tech roles',
      industry: ['Technology', 'Startups', 'Design', 'Digital Marketing'],
      atsScore: 88,
      preview: '/assets/templates/modern-preview.png',
      features: ['Modern Design', 'Tech-Focused', 'Clean Typography', 'Subtle Colors'],
      styles: {
        headerBackground: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        headerColor: '#ffffff',
        nameSize: '22pt',
        nameFontWeight: '600',
        sectionTitleColor: '#10b981',
        sectionTitleSize: '13pt',
        sectionBorder: '1px solid #10b981',
        textColor: '#1f2937',
        fontSize: '11pt',
        lineHeight: '1.6',
        fontFamily: 'Helvetica, Arial, sans-serif',
        layout: 'single-column',
        spacing: 'normal'
      }
    },
    {
      id: 'executive',
      name: 'Executive Premium',
      description: 'Sophisticated layout for senior positions and leadership roles',
      industry: ['Executive', 'Management', 'Finance', 'Consulting'],
      atsScore: 92,
      preview: '/assets/templates/executive-preview.png',
      features: ['Premium Design', 'Executive Focus', 'Sophisticated Layout', 'Leadership Optimized'],
      styles: {
        headerBackground: 'linear-gradient(135deg, #6b46c1 0%, #553c9a 100%)',
        headerColor: '#ffffff',
        nameSize: '26pt',
        nameFontWeight: 'bold',
        sectionTitleColor: '#6b46c1',
        sectionTitleSize: '15pt',
        sectionBorder: '2px solid #6b46c1',
        textColor: '#374151',
        fontSize: '11pt',
        lineHeight: '1.5',
        fontFamily: 'Times New Roman, serif',
        layout: 'single-column',
        spacing: 'spacious'
      }
    },
    {
      id: 'minimal',
      name: 'Minimal Clean',
      description: 'Minimalist design focusing on content clarity and readability',
      industry: ['Design', 'Writing', 'Research', 'Academia'],
      atsScore: 90,
      preview: '/assets/templates/minimal-preview.png',
      features: ['Minimal Design', 'Content Focus', 'High Readability', 'Clean Structure'],
      styles: {
        headerBackground: '#ffffff',
        headerColor: '#1f2937',
        nameSize: '20pt',
        nameFontWeight: '700',
        sectionTitleColor: '#4b5563',
        sectionTitleSize: '12pt',
        sectionBorder: '1px solid #e5e7eb',
        textColor: '#374151',
        fontSize: '11pt',
        lineHeight: '1.6',
        fontFamily: 'Arial, sans-serif',
        layout: 'single-column',
        spacing: 'compact'
      }
    }
  ];

  constructor() { }

  getAllTemplates(): CVTemplate[] {
    return [...this.templates];
  }

  getTemplate(id: string): CVTemplate | undefined {
    return this.templates.find(template => template.id === id);
  }

  getTemplatesForIndustry(industry: string): CVTemplate[] {
    return this.templates.filter(template => 
      template.industry.includes(industry)
    );
  }

  getHighestRatedTemplates(count: number = 3): CVTemplate[] {
    return this.templates
      .sort((a, b) => b.atsScore - a.atsScore)
      .slice(0, count);
  }

  applyTemplateStyles(templateId: string): { [key: string]: string } {
    const template = this.getTemplate(templateId);
    if (!template) return {};

    return {
      '--header-bg': template.styles.headerBackground,
      '--header-color': template.styles.headerColor,
      '--name-size': template.styles.nameSize,
      '--name-weight': template.styles.nameFontWeight,
      '--section-title-color': template.styles.sectionTitleColor,
      '--section-title-size': template.styles.sectionTitleSize,
      '--section-border': template.styles.sectionBorder,
      '--text-color': template.styles.textColor,
      '--font-size': template.styles.fontSize,
      '--line-height': template.styles.lineHeight,
      '--font-family': template.styles.fontFamily
    };
  }

  getRecommendedTemplate(cvData: PartialCVData): CVTemplate {
    // Simple recommendation logic - can be enhanced with AI
    const skills = cvData.skills || [];
    const experience = cvData.experience || [];
    
    // Check for tech-related skills
    const techSkills = ['JavaScript', 'Python', 'React', 'Node.js', 'Docker', 'AWS'];
    const hasTechSkills = skills.some((skill: any) => 
      techSkills.some(techSkill => 
        skill.name?.toLowerCase().includes(techSkill.toLowerCase())
      )
    );

    // Check for senior experience
    const hasSeniorTitle = experience.some((exp: any) => 
      exp.title?.toLowerCase().includes('senior') || 
      exp.title?.toLowerCase().includes('lead') ||
      exp.title?.toLowerCase().includes('manager')
    );

    if (hasSeniorTitle) {
      return this.getTemplate('executive') || this.templates[0];
    } else if (hasTechSkills) {
      return this.getTemplate('modern') || this.templates[0];
    } else {
      return this.getTemplate('professional') || this.templates[0];
    }
  }
} 