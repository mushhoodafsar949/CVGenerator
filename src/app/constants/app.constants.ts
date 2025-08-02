// Application Configuration Constants
export const APP_CONSTANTS = {
  // Validation limits
  JOB_DESCRIPTION: {
    MIN_WORDS: 10,
    MAX_WORDS: 5000,
  },
  
  // Notification settings
  NOTIFICATION: {
    AUTO_HIDE_DELAY: 5000, // 5 seconds
  },
  
  // PDF Generation settings
  PDF: {
    IMG_WIDTH: 210, // A4 width in mm
    PAGE_HEIGHT: 295, // A4 height in mm
    CANVAS_SCALE: 2,
  },
  
  // Template settings
  TEMPLATE: {
    DEFAULT_ID: 'professional',
    CACHE_DURATION: 300000, // 5 minutes
  },
  
  // CV Validation
  CV_LIMITS: {
    MIN_SKILLS: 3,
    MIN_EXPERIENCE_ENTRIES: 1,
    MIN_SUMMARY_LENGTH: 50,
    MIN_DESCRIPTION_LENGTH: 50,
  },
  
  // ATS Score thresholds
  ATS_SCORE: {
    EXCELLENT_THRESHOLD: 80,
    GOOD_THRESHOLD: 60,
    FAIR_THRESHOLD: 40,
  },
  
  // File size limits
  FILE_LIMITS: {
    MAX_CV_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    MAX_IMAGE_SIZE: 2 * 1024 * 1024, // 2MB
  },
  
  // UI Settings
  UI: {
    DEBOUNCE_DELAY: 300, // ms
    ANIMATION_DURATION: 200, // ms
    LOADING_DELAY: 100, // ms
  },
  
  // Form validation
  FORM_VALIDATION: {
    EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE_PATTERN: /^[\+]?[1-9][\d]{0,15}$/,
    DATE_PATTERN: /^\d{4}-\d{2}$/,
    LINKEDIN_PATTERN: /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w\-]+\/?$/,
  },
  
  // Performance settings
  PERFORMANCE: {
    MAX_SKILL_SUGGESTIONS: 15,
    MAX_KEYWORD_DISPLAY: 20,
    SIMILARITY_THRESHOLD: 0.8,
  },
  
  // Error messages
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    PDF_GENERATION_ERROR: 'Error generating PDF. Please try again.',
    TEMPLATE_LOAD_ERROR: 'Error loading template. Using default template.',
  },
  
  // Success messages
  SUCCESS_MESSAGES: {
    SKILL_ADDED: 'Skill added successfully',
    CV_UPDATED: 'CV updated successfully',
    PDF_GENERATED: 'PDF generated successfully',
    ANALYSIS_COMPLETE: 'Job analysis completed successfully',
  },
  
  // Local storage keys
  STORAGE_KEYS: {
    CV_DATA: 'cv_generator_data',
    TEMPLATE_ID: 'selected_template_id',
    USER_PREFERENCES: 'user_preferences',
    ANALYSIS_CACHE: 'job_analysis_cache',
  },
  
  // API endpoints (for future use)
  API: {
    BASE_URL: 'https://api.cvgenerator.com',
    TIMEOUT: 10000, // 10 seconds
    RETRY_ATTEMPTS: 3,
  },
};

// Type-safe constant access
export type AppConstants = typeof APP_CONSTANTS; 