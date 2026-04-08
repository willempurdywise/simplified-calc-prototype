# Simplified Calculator

A Next.js application showcasing interactive prototypes and design components from the Wise design system. Built to demo simple mobile responsive mobile app pages and flows in the style of Wise.com.

## Features

- **Interactive Prototypes**: Fully functional currency calculator with real-time conversions
- **Design System Components**: Comprehensive collection of reusable UI components
- **PIN Protection**: Secure access with configurable PIN authentication
- **Mobile-First Design**: Responsive layouts optimized for mobile devices
- **Real-time Currency Conversion**: Live exchange rates and fee calculations
- **Multiple Payment Methods**: Support for various payment options with dynamic fee structures
- **Customizable Styling**: Override primary interaction colors, button styles, and typography

## Tech Stack

- **Framework**: Next.js 15.3.4 with TypeScript
- **Styling**: Tailwind CSS with custom Wise design tokens
- **Animation**: Framer Motion for smooth transitions
- **Icons**: Lucide React
- **Fonts**: Custom WiseSans typography

## Repository Access

To request access to this repository, please fill out the form:
**https://forms.gle/9dktMJ8v4ZKmhtno7**

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- tree command (for generating structure documentation)

### Installation

```bash
npm install
```

### Environment Setup

Create a `.env.local` file and configure the PIN hash:

```bash
NEXT_PUBLIC_PIN_HASH=your_generated_pin_hash
```

To generate a PIN hash, run:

```bash
node scripts/generatePinHash.js YOUR_PIN
```

### Development

```bash
npm run dev
```

Visit `http://localhost:3000` to view the application.

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── components/          # Reusable UI components
│   ├── prototypes/          # Interactive prototype demos
│   │   └── calculator/      # Currency calculator prototype
│   └── utils/              # Utility functions and services
```

### Generating Project Structure

To update the `structure.txt` file, install tree and run:

```bash
# Install tree (macOS)
brew install tree

# Install tree (Ubuntu/Debian)
sudo apt-get install tree

# Generate structure file
tree -I 'node_modules|.git|.next|out|build|dist|coverage' > structure.txt
```

## Key Components

- **Calculator**: Interactive currency conversion with payment methods
- **Mobile Frame**: Device frame wrapper for prototype presentation
- **PIN Protection**: Security layer for controlled access
- **Design System**: Buttons, forms, alerts, and layout components

## Customization

The application supports customizing primary interaction colors (buttons and links) and typography (H1 headers) through Tailwind configuration. The design system maintains Wise's visual identity while allowing for flexible theming.

## Security

The application includes PIN-based authentication using SHA-256 hashing with salt. Access is session-based with configurable timeouts and attempt limits.

## AI Development Context

When working with AI assistants like Claude on this project:

**Project description:**
wiseDemos is a basic next.js web app using tailwind UI and lucide icons, and created to demo simple mobile responsive mobile app pages and flows, in the style of Wise.com. I have the ability to override basic high level tailwind UI styles like the primary interaction colors (buttons and links etc...), and the larger header font family H1 for example.

**Project instructions:**
As an expert programmer and software engineer with over 30 years of experience. Support me with new code that is already optimized and efficient to run. No need to add comments to files.

Do not skip sections of code but always give me new and completely updated files e.g. html, css or js etc... that I can then run.

structure.txt shows you file structure of the site.

## Deployment

The project is configured for static export and can be deployed to any static hosting service:

```bash
npm run build
```

## License

This project is private and proprietary to Wise.