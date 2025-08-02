import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy } from '@angular/core';
import { TemplateService, CVTemplate } from '../../services/template.service';
import { PartialCVData } from '../../interfaces/cv-data.interface';

@Component({
  selector: 'app-template-selector',
  templateUrl: './template-selector.component.html',
  styleUrls: ['./template-selector.component.scss']
})
export class TemplateSelectorComponent implements OnInit, OnChanges, OnDestroy {
  @Input() cvData: PartialCVData = {};
  @Input() selectedTemplateId: string = 'professional';
  @Output() templateChange = new EventEmitter<string>();

  templates: CVTemplate[] = [];
  showSelector: boolean = false;
  recommendedTemplate: CVTemplate | null = null;
  private originalBodyOverflow: string = '';

  constructor(private templateService: TemplateService) {}

  ngOnInit() {
    this.templates = this.templateService.getAllTemplates();
    this.updateRecommendedTemplate();
  }

  ngOnChanges() {
    this.updateRecommendedTemplate();
  }

  ngOnDestroy() {
    // Ensure body scroll is unlocked when component is destroyed
    this.unlockBodyScroll();
  }

  updateRecommendedTemplate() {
    if (this.cvData) {
      this.recommendedTemplate = this.templateService.getRecommendedTemplate(this.cvData);
    }
  }

  selectTemplate(templateId: string) {
    this.selectedTemplateId = templateId;
    this.templateChange.emit(templateId);
    this.closeSelector();
  }

  toggleSelector() {
    if (this.showSelector) {
      this.closeSelector();
    } else {
      this.openSelector();
    }
  }

  openSelector() {
    this.showSelector = true;
    this.lockBodyScroll();
  }

  closeSelector() {
    this.showSelector = false;
    this.unlockBodyScroll();
  }

  private lockBodyScroll() {
    if (typeof document !== 'undefined') {
      this.originalBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      
      // Additional fixes for modal stacking
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.classList.add('modal-open');
    }
  }

  private unlockBodyScroll() {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = this.originalBodyOverflow;
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.classList.remove('modal-open');
    }
  }

  getSelectedTemplate(): CVTemplate | undefined {
    return this.templateService.getTemplate(this.selectedTemplateId);
  }

  useRecommended() {
    if (this.recommendedTemplate) {
      this.selectTemplate(this.recommendedTemplate.id);
    }
  }

  onEscapeKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.showSelector) {
      this.closeSelector();
    }
  }

  isRecommended(template: CVTemplate): boolean {
    return this.recommendedTemplate?.id === template.id;
  }
} 