import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { PartialCVData, WorkExperience, Education, Skill, Language } from '../../interfaces/cv-data.interface';
import { TemplateService } from '../../services/template.service';
import { APP_CONSTANTS } from '../../constants/app.constants';

// Extend window interface to include our libraries
declare global {
  interface Window {
    jsPDF: any;
    html2canvas: any;
  }
}

@Component({
  selector: 'app-cv-preview',
  templateUrl: './cv-preview.component.html',
  styleUrls: ['./cv-preview.component.scss']
})
export class CvPreviewComponent implements OnChanges {
  @Input() cvData: PartialCVData = {};
  @Input() selectedTemplateId: string = 'professional';
  
  templateStyles: { [key: string]: string } = {};

  constructor(private templateService: TemplateService) {
    this.updateTemplateStyles();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedTemplateId']) {
      this.updateTemplateStyles();
    }
  }

  updateTemplateStyles() {
    this.templateStyles = this.templateService.applyTemplateStyles(this.selectedTemplateId);
  }

  get personalInfo() {
    return this.cvData.personalInfo || {};
  }

  get experience(): Partial<WorkExperience>[] {
    return this.cvData.experience || [];
  }

  get education(): Partial<Education>[] {
    return this.cvData.education || [];
  }

  get skills(): Partial<Skill>[] {
    return this.cvData.skills || [];
  }

  get languages(): Partial<Language>[] {
    return this.cvData.languages || [];
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  }

  printCV() {
    window.print();
  }

  downloadPDF() {
    // Check if libraries are available
    if (typeof (window as any).jsPDF === 'undefined' || typeof (window as any).html2canvas === 'undefined') {
      alert('PDF generation libraries are not loaded. Please refresh the page and try again.');
      return;
    }

    const element = document.getElementById('cv-document');
    if (!element) {
      alert('CV document not found. Please make sure you have filled in some information.');
      return;
    }

    // Use global html2canvas and jsPDF
    (window as any).html2canvas(element, {
      scale: APP_CONSTANTS.PDF.CANVAS_SCALE,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: element.scrollWidth,
      height: element.scrollHeight
    }).then((canvas: any) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new (window as any).jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = APP_CONSTANTS.PDF.IMG_WIDTH;
      const pageHeight = APP_CONSTANTS.PDF.PAGE_HEIGHT;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = this.personalInfo.fullName ? 
        `${this.personalInfo.fullName.replace(/\s+/g, '_')}_CV.pdf` : 
        'CV.pdf';
      
      pdf.save(fileName);
    }).catch((error: any) => {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    });
  }

  formatDescription(description: string): string[] {
    if (!description) return [];
    return description.split('\n').filter(line => line.trim() !== '');
  }

  hasValidData(): boolean {
    return !!this.personalInfo.fullName || 
           this.experience.some(exp => exp?.title || exp?.company) ||
           this.education.some(edu => edu?.degree || edu?.institution);
  }

  hasExperienceData(): boolean {
    return this.experience.length > 0 && this.experience.some(exp => exp?.title || exp?.company);
  }

  hasEducationData(): boolean {
    return this.education.length > 0 && this.education.some(edu => edu?.degree || edu?.institution);
  }

  hasSkillsData(): boolean {
    return this.skills.length > 0 && this.skills.some(skill => skill?.name);
  }

  hasLanguagesData(): boolean {
    return this.languages.length > 0 && this.languages.some(lang => lang?.name);
  }
} 