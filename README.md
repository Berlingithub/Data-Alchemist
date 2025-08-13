# Data Alchemist

An AI-powered web application for handling messy spreadsheet data containing information about clients, workers, and tasks. Built with Next.js, TypeScript, and Material-UI.

## Features

### Core Functionality
- **Data Ingestion**: Upload CSV/XLSX files for Clients, Workers, and Tasks
- **Editable Data Grids**: View and edit data in real-time with validation
- **Real-time Validation**: Immediate feedback on data errors and inconsistencies
- **Natural Language Interaction**: Search and modify data using plain English
- **AI-Powered Suggestions**: Get intelligent recommendations for data corrections and rules
- **Business Rules Builder**: Create and manage allocation rules
- **Prioritization System**: Set weights for different allocation criteria
- **Export Functionality**: Download cleaned data and business rules

### Validation Features
- Missing required columns validation
- Duplicate ID detection
- Malformed data structure checking
- Out-of-range value validation
- JSON format validation
- Reference integrity checking
- Circular dependency detection
- Business rule conflict detection

### AI Integration
- Natural language search and filtering
- AI-based data correction suggestions
- Plain English rule generation
- Intelligent validation recommendations

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd data-alchemist
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:4001`

## Sample Data

The application includes sample data files in the `public/sample-data/` directory:

- **`clients.csv`** - 21 sample clients with various priority levels and task requests
- **`workers.csv`** - 20 sample workers with different skills and availability
- **`tasks.csv`** - 52 sample tasks covering various categories and requirements

### Using Sample Data
1. Start the application
2. Click on the file upload buttons for Clients, Workers, and Tasks
3. Select the corresponding CSV files from `public/sample-data/`
4. The data will be loaded and displayed in editable grids
5. Explore the validation features and AI suggestions

### Sample Data Structure

**Clients.csv:**
- ClientID, ClientName, PriorityLevel, RequestedTaskIDs, GroupTag, AttributesJSON

**Workers.csv:**
- WorkerID, WorkerName, Skills, AvailableSlots, MaxLoadPerPhase, WorkerGroup, QualificationLevel

**Tasks.csv:**
- TaskID, TaskName, Category, Duration, RequiredSkills, PreferredPhases, MaxConcurrent

## Usage Guide

### 1. Data Upload
- Use the file upload buttons to upload your CSV/XLSX files
- Supported formats: CSV, XLSX
- Files are automatically parsed and validated

### 2. Data Validation
- Errors are highlighted in red in the data grids
- Hover over error cells to see detailed error messages
- Use the validation panel to see all errors at once

### 3. Natural Language Interaction
- Type queries like "Show all tasks with duration > 2"
- Use commands like "Change Task T1 priority to 3"
- Get AI suggestions for data improvements

### 4. Business Rules
- Create rules using the structured form or plain English
- Define co-run rules, slot restrictions, load limits, etc.
- Export rules as JSON for use in other systems

### 5. Prioritization
- Set weights for different allocation criteria
- Choose from preset profiles or create custom weights
- Use sliders to adjust importance levels

### 6. Export
- Download cleaned CSV files for each data type
- Export business rules and prioritization settings as JSON
- Use exported data in your allocation systems

## Project Structure

```
data-alchemist/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with MUI setup
│   │   ├── page.tsx            # Main application page
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── FileUploader.tsx    # File upload component
│   │   ├── EditableDataGrid.tsx # Editable data grid
│   │   ├── NaturalLanguageBar.tsx # AI interaction bar
│   │   ├── AISuggestionsPanel.tsx # AI suggestions display
│   │   ├── RuleBuilder.tsx     # Business rules builder
│   │   ├── PrioritizationPanel.tsx # Weights and prioritization
│   │   ├── ExportPanel.tsx     # Data export functionality
│   │   └── ErrorBoundary.tsx   # Error handling
│   ├── types/
│   │   ├── client.ts           # Client data type definitions
│   │   ├── worker.ts           # Worker data type definitions
│   │   ├── task.ts             # Task data type definitions
│   │   └── rule.ts             # Business rule type definitions
│   ├── utils/
│   │   └── validation.ts       # Data validation utilities
│   └── ai/
│       └── openaiHelpers.ts    # OpenAI API integration
├── public/
│   └── sample-data/            # Sample CSV files for testing
├── package.json
├── README.md
└── SETUP.md
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_OPENAI_API_KEY` | Your OpenAI API key for AI features | Yes |

## API Integration

The application integrates with OpenAI's API for:
- Natural language processing
- Data validation suggestions
- Rule generation
- Error correction recommendations

Make sure to set up your OpenAI API key in the environment variables.

## Troubleshooting

### Common Issues

1. **"Functions cannot be passed directly to Client Components"**
   - This is a Next.js App Router issue with MUI theme serialization
   - The application has been configured to avoid this issue

2. **"Module not found" errors**
   - Run `npm install` to ensure all dependencies are installed
   - Check that all required packages are in package.json

3. **OpenAI API errors**
   - Verify your API key is correctly set in `.env.local`
   - Ensure you have sufficient API credits
   - Check the API key format and permissions

4. **Port already in use**
   - The app runs on port 4001 by default
   - Change the port in package.json if needed

### Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the README and documentation
3. Open an issue on GitHub

---

**Data Alchemist** - Transform your messy data into clean, validated, and actionable insights with AI assistance.
