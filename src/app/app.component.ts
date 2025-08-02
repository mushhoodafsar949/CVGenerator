import { Component } from '@angular/core';
import { PartialCVData } from './interfaces/cv-data.interface';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'CV Generator';
  cvData: PartialCVData = {};
  selectedTemplateId: string = 'professional';

  onCvDataChange(data: PartialCVData) {
    this.cvData = { ...data };
  }

  onTemplateChange(templateId: string) {
    this.selectedTemplateId = templateId;
  }
} 