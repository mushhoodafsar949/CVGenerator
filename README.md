# CV Generator

A professional CV Generator built with Angular that allows users to create beautiful, printable CVs in minutes.

## Features

- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Preview**: See your CV update as you type
- **Professional Templates**: Clean, modern CV layout
- **Print Ready**: Optimized for printing with print-specific styles
- **Form Validation**: Ensures required fields are filled
- **Dynamic Sections**: Add multiple work experiences, education entries, skills, and languages
- **Modern UI**: Built with SCSS and modern design principles

## Sections Included

- **Personal Information**: Name, contact details, professional summary
- **Work Experience**: Job title, company, dates, location, and descriptions
- **Education**: Degree, institution, graduation date, GPA
- **Skills**: Technical and soft skills with proficiency levels
- **Languages**: Languages spoken with proficiency indicators

## Technology Stack

- **Frontend**: Angular 18+
- **Styling**: SCSS
- **Forms**: Angular Reactive Forms
- **Icons**: Material Icons
- **Typography**: Inter font family

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm (comes with Node.js)

### Installation

1. Clone the repository or download the project files
2. Navigate to the project directory:
   ```bash
   cd CVGenerator
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Development

To start the development server:

```bash
npm start
```

The application will be available at `http://localhost:4200`

### Building for Production

To build the project for production:

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── cv-form/           # Form component for CV input
│   │   └── cv-preview/        # Preview component for CV display
│   ├── app.component.*        # Root component
│   ├── app.module.ts          # Main module
│   └── app-routing.module.ts  # Routing configuration
├── assets/                    # Static assets
├── styles.scss               # Global styles
├── main.ts                   # Application entry point
└── index.html                # Main HTML file
```

## Usage

1. **Fill Personal Information**: Start by entering your basic contact information and professional summary
2. **Add Work Experience**: Click "Add Experience" to include your work history
3. **Include Education**: Add your educational background
4. **List Skills**: Include your technical and soft skills with proficiency levels
5. **Add Languages**: Specify languages you speak and your proficiency
6. **Preview & Print**: Use the real-time preview to see your CV and print when ready

## Customization

### Styling
- Modify `src/styles.scss` for global style changes
- Component-specific styles can be found in respective `.scss` files
- Color scheme can be customized by updating CSS custom properties

### Adding Sections
To add new sections to the CV:
1. Update the form structure in `cv-form.component.ts`
2. Add corresponding HTML in `cv-form.component.html`
3. Update the preview component to display the new section

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Future Enhancements

- Multiple CV templates
- PDF export functionality
- Save/load CV data
- Photo upload support
- Additional sections (projects, certifications, etc.)
- Theme customization
- Cloud storage integration

## Support

For support and questions, please open an issue in the project repository. 