import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CvFormComponent } from './components/cv-form/cv-form.component';
import { CvPreviewComponent } from './components/cv-preview/cv-preview.component';
import { AtsScoreComponent } from './components/ats-score/ats-score.component';
import { JobAnalyzerComponent } from './components/job-analyzer/job-analyzer.component';
import { TemplateSelectorComponent } from './components/template-selector/template-selector.component';

@NgModule({
  declarations: [
    AppComponent,
    CvFormComponent,
    CvPreviewComponent,
    AtsScoreComponent,
    JobAnalyzerComponent,
    TemplateSelectorComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { } 