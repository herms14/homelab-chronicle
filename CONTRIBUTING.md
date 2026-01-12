# Contributing to Homelab Chronicle

Thank you for your interest in contributing to Homelab Chronicle! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

This project follows a simple code of conduct: be respectful, be helpful, and be patient. We're all here to build something useful for the homelab community.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/your-username/homelab-chronicle.git
   cd homelab-chronicle
   ```
3. **Add the upstream remote**:
   ```bash
   git remote add upstream https://github.com/original-owner/homelab-chronicle.git
   ```

## Development Setup

### Prerequisites

- Node.js 18 or later
- npm or yarn
- Git

### Installation

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Initialize database
npx prisma generate
npx prisma db push

# Seed with sample data (optional)
npx prisma db seed

# Start development server
npm run dev
```

### Project Structure

```
homelab-chronicle/
├── src/
│   ├── app/           # Next.js pages and API routes
│   ├── components/    # React components
│   └── lib/           # Utilities and configurations
├── prisma/            # Database schema and migrations
├── public/            # Static assets
├── docs/              # Documentation
└── tests/             # Test files
```

## Making Changes

### Branch Naming

Use descriptive branch names:
- `feature/add-dark-mode` - New features
- `fix/upload-error` - Bug fixes
- `docs/api-reference` - Documentation updates
- `refactor/timeline-component` - Code refactoring

### Commit Messages

Follow conventional commit format:

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Formatting, no code change
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance

Examples:
```
feat(upload): add drag-and-drop image upload
fix(api): handle empty search queries
docs(readme): add deployment instructions
```

## Pull Request Process

1. **Update your fork** with the latest upstream changes:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes** and commit them

4. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

5. **Open a Pull Request** on GitHub

### PR Requirements

- [ ] Code follows the project's coding standards
- [ ] All tests pass
- [ ] Documentation is updated if needed
- [ ] Commit messages follow conventions
- [ ] PR description explains the changes

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define interfaces for data structures
- Avoid `any` type when possible

```typescript
// Good
interface Event {
  id: string;
  title: string;
  date: Date;
}

// Avoid
const event: any = {...};
```

### React Components

- Use functional components with hooks
- Keep components focused and small
- Use meaningful prop names

```typescript
// Good
export function EventCard({ event, onEdit }: EventCardProps) {
  // ...
}

// Avoid
export function Card({ data, fn }: any) {
  // ...
}
```

### CSS/Styling

- Use Tailwind CSS utility classes
- Follow the existing component patterns
- Use CSS variables for theming

### API Routes

- Return consistent response formats
- Handle errors gracefully
- Validate input data

```typescript
// Good
export async function GET(request: NextRequest) {
  try {
    const data = await getData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}
```

## Reporting Bugs

When reporting bugs, please include:

1. **Description** - Clear description of the issue
2. **Steps to Reproduce** - How to trigger the bug
3. **Expected Behavior** - What should happen
4. **Actual Behavior** - What actually happens
5. **Environment** - Browser, OS, Node version
6. **Screenshots** - If applicable

Use the bug report template when creating an issue.

## Suggesting Features

Feature suggestions are welcome! Please:

1. **Search existing issues** first to avoid duplicates
2. **Describe the use case** - Why is this feature needed?
3. **Propose a solution** - How might it work?
4. **Consider alternatives** - Are there other ways to solve this?

Use the feature request template when creating an issue.

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

### Writing Tests

- Write tests for new features
- Update tests when changing existing code
- Aim for meaningful coverage, not just high percentages

## Documentation

- Update README.md for user-facing changes
- Update docs/ for detailed documentation
- Add JSDoc comments for complex functions
- Include examples where helpful

## Questions?

If you have questions, feel free to:
- Open a GitHub issue
- Start a discussion in the Discussions tab

Thank you for contributing!
