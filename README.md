# Tauri Demo

A demo desktop application built with Tauri and React + TypeScript + Vite. This project demonstrates how to create a cross-platform desktop app using web technologies.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Desktop Runtime**: Tauri 2.8
- **Styling**: Tailwind CSS 4
- **Build Tool**: Vite with SWC for Fast Refresh

## Getting Started

### Prerequisites

Make sure you have the following installed:
- Node.js
- Rust (for Tauri)

### Development

```bash
# Install dependencies
npm install

# Start development server (web only)
npm run dev

# Start Tauri development (desktop app)
npm run tauri dev
```

### Building

```bash
# Build web assets
npm run build

# Build desktop application
npm run tauri build
```

### Other Commands

```bash
# Lint code
npm run lint

# Preview built web assets
npm run preview
```

## Project Structure

- `src/` - React frontend source code
- `src-tauri/` - Tauri backend (Rust) source code
- `public/` - Static assets
- `dist/` - Built web assets (generated)

This is a client demo project showcasing Tauri's capabilities for building desktop applications with web technologies.
