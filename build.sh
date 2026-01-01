#!/bin/bash

echo "Building Orbit Carousel package..."

# Clean dist directory
rm -rf dist
mkdir -p dist/react

# Copy JavaScript files
echo "Copying JavaScript files..."
cp src/orbit-carousel.js dist/index.js
cp src/orbit-carousel.esm.js dist/index.esm.js
cp src/index.esm.js dist/

# Copy TypeScript definitions
echo "Copying TypeScript definitions..."
cp src/orbit-carousel.d.ts dist/index.d.ts

# Copy CSS
echo "Copying CSS..."
cp src/orbit-carousel.css dist/

# Build React component
echo "Building React component..."
npx tsc --project tsconfig.react.json

# Copy React files
cp src/react/index.ts dist/react/

echo "Build complete!"