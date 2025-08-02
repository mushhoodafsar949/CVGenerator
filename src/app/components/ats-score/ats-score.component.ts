import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { AtsScoreService, ATSScoreResult } from '../../services/ats-score.service';
import { PartialCVData } from '../../interfaces/cv-data.interface';

@Component({
  selector: 'app-ats-score',
  templateUrl: './ats-score.component.html',
  styleUrls: ['./ats-score.component.scss']
})
export class AtsScoreComponent implements OnChanges {
  @Input() cvData: PartialCVData = {};
  
  atsScore: ATSScoreResult | null = null;
  showDetails: boolean = false;

  constructor(private atsScoreService: AtsScoreService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['cvData'] && this.cvData) {
      this.calculateScore();
    }
  }

  calculateScore() {
    this.atsScore = this.atsScoreService.calculateATSScore(this.cvData);
  }

  getScoreColor(): string {
    if (!this.atsScore) return '#6b7280';
    return this.atsScoreService.getScoreColor(this.atsScore.overallScore);
  }

  getScoreDescription(): string {
    if (!this.atsScore) return 'No data';
    return this.atsScoreService.getScoreDescription(this.atsScore.overallScore);
  }

  toggleDetails() {
    this.showDetails = !this.showDetails;
  }

  getProgressWidth(category: any): number {
    return Math.round((category.score / category.maxScore) * 100);
  }

  getCategoryColor(category: any): string {
    const percentage = this.getProgressWidth(category);
    return this.atsScoreService.getScoreColor(percentage);
  }

  getCategoryDisplayName(key: string): string {
    const displayNames: { [key: string]: string } = {
      'contact': 'Contact Information',
      'experience': 'Work Experience',
      'skills': 'Skills & Technologies',
      'education': 'Education',
      'summary': 'Professional Summary',
      'format': 'Format & Structure'
    };
    return displayNames[key] || key;
  }
} 