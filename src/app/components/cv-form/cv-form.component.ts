import { Component, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PartialCVData } from '../../interfaces/cv-data.interface';

@Component({
  selector: 'app-cv-form',
  templateUrl: './cv-form.component.html',
  styleUrls: ['./cv-form.component.scss']
})
export class CvFormComponent implements OnInit, OnDestroy {
  @Output() cvDataChange = new EventEmitter<PartialCVData>();
  
  cvForm: FormGroup;
  private subscription: Subscription = new Subscription();

  constructor(private fb: FormBuilder) {
    this.cvForm = this.createForm();
  }

  ngOnInit() {
    this.loadSampleData();
    
    // Properly manage subscription to prevent memory leaks
    this.subscription.add(
      this.cvForm.valueChanges.subscribe(value => {
        this.cvDataChange.emit(value);
      })
    );
  }

  ngOnDestroy() {
    // Clean up subscriptions to prevent memory leaks
    this.subscription.unsubscribe();
  }

  loadSampleData() {
    const sampleData = {
      personalInfo: {
        fullName: 'Sarah Chen',
        email: 'sarah.chen@email.com',
        phone: '+1 (555) 123-4567',
        location: 'San Francisco, CA',
        linkedin: 'https://linkedin.com/in/sarahchen',
        website: 'https://sarahchen.dev',
        summary: 'Experienced Full-Stack Software Engineer with 5+ years developing scalable web applications using React, Node.js, and Python. Proven track record of leading cross-functional teams and delivering high-quality software solutions that improve user experience and drive business growth. Expertise in cloud technologies, microservices architecture, and agile development methodologies.'
      },
      experience: [
        {
          title: 'Senior Software Engineer',
          company: 'TechCorp Inc.',
          location: 'San Francisco, CA',
          startDate: '2022-03',
          endDate: '',
          current: true,
          description: '• Led development of customer-facing React application serving 50,000+ daily active users\n• Implemented microservices architecture using Node.js and Docker, reducing system latency by 40%\n• Mentored 3 junior developers and conducted code reviews to maintain high code quality standards\n• Collaborated with product managers and designers to deliver 15+ features in agile sprints'
        },
        {
          title: 'Software Engineer',
          company: 'StartupXYZ',
          location: 'San Francisco, CA',
          startDate: '2020-06',
          endDate: '2022-03',
          current: false,
          description: '• Developed and maintained RESTful APIs using Python Flask and PostgreSQL database\n• Built responsive web interfaces using React and TypeScript, improving user engagement by 25%\n• Implemented automated testing suite with Jest and Cypress, achieving 90% code coverage\n• Optimized database queries and caching strategies, reducing page load times by 60%'
        },
        {
          title: 'Junior Software Developer',
          company: 'Digital Solutions Ltd.',
          location: 'San Jose, CA',
          startDate: '2019-01',
          endDate: '2020-06',
          current: false,
          description: '• Developed web applications using JavaScript, HTML5, and CSS3\n• Participated in code reviews and debugging sessions to improve software quality\n• Worked with senior developers to implement new features and fix production issues\n• Gained experience with version control systems (Git) and CI/CD pipelines'
        }
      ],
      education: [
        {
          degree: 'Bachelor of Science in Computer Science',
          institution: 'University of California, Berkeley',
          location: 'Berkeley, CA',
          graduationDate: '2018-12',
          gpa: '3.8/4.0'
        }
      ],
      skills: [
        { name: 'JavaScript', level: 'Expert' },
        { name: 'React', level: 'Expert' },
        { name: 'Node.js', level: 'Advanced' },
        { name: 'Python', level: 'Advanced' },
        { name: 'TypeScript', level: 'Advanced' },
        { name: 'SQL', level: 'Advanced' },
        { name: 'Docker', level: 'Intermediate' },
        { name: 'AWS', level: 'Intermediate' },
        { name: 'MongoDB', level: 'Intermediate' },
        { name: 'Git', level: 'Expert' }
      ],
      languages: [
        { name: 'English', proficiency: 'Native' },
        { name: 'Mandarin', proficiency: 'Fluent' },
        { name: 'Spanish', proficiency: 'Conversational' }
      ]
    };

    this.cvForm.patchValue(sampleData);
  }

  createForm(): FormGroup {
    return this.fb.group({
      personalInfo: this.fb.group({
        fullName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', Validators.required],
        location: [''],
        linkedin: [''],
        website: [''],
        summary: ['']
      }),
      experience: this.fb.array([this.createExperienceItem()]),
      education: this.fb.array([this.createEducationItem()]),
      skills: this.fb.array([this.createSkillItem()]),
      languages: this.fb.array([this.createLanguageItem()])
    });
  }

  createExperienceItem(): FormGroup {
    return this.fb.group({
      title: [''],
      company: [''],
      location: [''],
      startDate: [''],
      endDate: [''],
      current: [false],
      description: ['']
    });
  }

  createEducationItem(): FormGroup {
    return this.fb.group({
      degree: [''],
      institution: [''],
      location: [''],
      graduationDate: [''],
      gpa: ['']
    });
  }

  createSkillItem(): FormGroup {
    return this.fb.group({
      name: [''],
      level: ['']
    });
  }

  createLanguageItem(): FormGroup {
    return this.fb.group({
      name: [''],
      proficiency: ['']
    });
  }

  get experience(): FormArray {
    return this.cvForm.get('experience') as FormArray;
  }

  get education(): FormArray {
    return this.cvForm.get('education') as FormArray;
  }

  get skills(): FormArray {
    return this.cvForm.get('skills') as FormArray;
  }

  get languages(): FormArray {
    return this.cvForm.get('languages') as FormArray;
  }

  addExperience() {
    this.experience.push(this.createExperienceItem());
  }

  removeExperience(index: number) {
    this.experience.removeAt(index);
  }

  addEducation() {
    this.education.push(this.createEducationItem());
  }

  removeEducation(index: number) {
    this.education.removeAt(index);
  }

  addSkill() {
    this.skills.push(this.createSkillItem());
  }

  removeSkill(index: number) {
    this.skills.removeAt(index);
  }

  addLanguage() {
    this.languages.push(this.createLanguageItem());
  }

  removeLanguage(index: number) {
    this.languages.removeAt(index);
  }

  clearForm() {
    this.cvForm.reset();
    // Reset arrays to have at least one empty item
    while (this.experience.length > 1) {
      this.experience.removeAt(1);
    }
    while (this.education.length > 1) {
      this.education.removeAt(1);
    }
    while (this.skills.length > 1) {
      this.skills.removeAt(1);
    }
    while (this.languages.length > 1) {
      this.languages.removeAt(1);
    }
  }
} 