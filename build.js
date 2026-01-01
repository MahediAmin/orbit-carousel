const fs = require('fs');
const path = require('path');

// Create dist directory if it doesn't exist
const distDir = path.join(__dirname, 'dist');
const distReactDir = path.join(__dirname, 'dist', 'react');

// Clean dist directory
if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
}

// Create directories
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(distReactDir, { recursive: true });

// Copy files
const filesToCopy = [
    { src: 'src/orbit-carousel.js', dest: 'dist/index.js' },
    { src: 'src/orbit-carousel.esm.js', dest: 'dist/index.esm.js' },
    { src: 'src/index.esm.js', dest: 'dist/index.esm.js' },
    { src: 'src/orbit-carousel.d.ts', dest: 'dist/index.d.ts' },
    { src: 'src/orbit-carousel.css', dest: 'dist/orbit-carousel.css' }
];

filesToCopy.forEach(file => {
    const srcPath = path.join(__dirname, file.src);
    const destPath = path.join(__dirname, file.dest);
    
    if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath);
        console.log(`✓ Copied ${file.src} to ${file.dest}`);
    } else {
        console.warn(`⚠ Warning: ${file.src} not found`);
    }
});

// Copy React files if they exist
const reactSrcDir = path.join(__dirname, 'src', 'react');
if (fs.existsSync(reactSrcDir)) {
    const reactFiles = fs.readdirSync(reactSrcDir);
    reactFiles.forEach(file => {
        if (file.endsWith('.js') || file.endsWith('.ts') || file.endsWith('.tsx')) {
            const srcPath = path.join(reactSrcDir, file);
            const destPath = path.join(distReactDir, file);
            fs.copyFileSync(srcPath, destPath);
            console.log(`✓ Copied react/${file}`);
        }
    });
}

console.log('\n✨ Build completed successfully!');