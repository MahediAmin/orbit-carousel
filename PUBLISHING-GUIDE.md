# 📚 Complete Publishing Guide: GitHub & NPM

This guide will walk you through publishing your Orbit Carousel package to GitHub and NPM step by step.

## 🎯 Prerequisites

Before starting, make sure you have:
- [x] Git installed on your computer
- [x] Node.js and npm installed
- [x] GitHub account created
- [x] NPM account created (sign up at [npmjs.com](https://npmjs.com))

## 📋 Publishing Order (IMPORTANT!)

**Do GitHub FIRST, then NPM** - this ensures your repository URL is accessible when people install your package.

---

## 🐙 STEP 1: GitHub Repository Setup

### 1.1 Create GitHub Repository

1. **Go to GitHub:**
   - Visit [github.com](https://github.com)
   - Click the green "New" button or go to [github.com/new](https://github.com/new)

2. **Repository Settings:**
   ```
   Repository name: orbit-carousel
   Description: A modern carousel component with orbital animations
   Visibility: ✅ Public (required for NPM)
   ❌ Do NOT check "Add a README file"
   ❌ Do NOT add .gitignore
   ❌ Do NOT choose a license (you already have one)
   ```

3. **Click "Create repository"**

### 1.2 Initialize Local Git Repository

Open Command Prompt/Terminal and run these commands:

```bash
# Navigate to your project
cd "C:\Users\HP\OneDrive\Desktop\orbit-main\orbit-carousel-package"

# Initialize git repository
git init

# Add all files
git add .

# Make first commit
git commit -m "Initial commit: Orbit Carousel v1.0.1

✨ Features:
- Multiple animation types (Spring, Slide, Fade)
- Interactive playground with live settings
- Complete documentation with demos
- React support with TypeScript
- Responsive design with breakpoints
- Autoplay with hover controls"
```

### 1.3 Connect to GitHub and Push

```bash
# Add GitHub remote (replace MahediAmin with your username if different)
git remote add origin https://github.com/MahediAmin/orbit-carousel.git

# Set main branch
git branch -M main

# Push to GitHub
git push -u origin main
```

### 1.4 Verify GitHub Upload

1. **Go to your repository:** https://github.com/MahediAmin/orbit-carousel
2. **Check that all files are uploaded**
3. **Verify the README displays properly**

---

## 📦 STEP 2: NPM Package Publishing

### 2.1 NPM Account Setup

```bash
# Login to NPM (you'll be prompted for username, password, and email)
npm login

# Verify you're logged in
npm whoami
```

### 2.2 Package Preparation

```bash
# Still in your project directory
cd "C:\Users\HP\OneDrive\Desktop\orbit-main\orbit-carousel-package"

# Build the package
npm run build

# Check what will be published
npm pack --dry-run
```

### 2.3 Version Check

```bash
# Check if package name is available
npm view orbit-carousel

# If it returns an error, the name is available ✅
# If it shows package info, the name is taken ❌ (you'll need to change it)
```

### 2.4 Publish to NPM

```bash
# Publish the package
npm publish

# If successful, you'll see something like:
# + orbit-carousel@1.0.1
```

### 2.5 Verify NPM Publication

1. **Check NPM website:** https://www.npmjs.com/package/orbit-carousel
2. **Test installation:**
   ```bash
   # In a different folder, test installing your package
   mkdir test-install
   cd test-install
   npm init -y
   npm install orbit-carousel
   ```

---

## 🌐 STEP 3: GitHub Pages Demo (Optional)

### 3.1 Setup Demo Page

```bash
# Go back to your project
cd "C:\Users\HP\OneDrive\Desktop\orbit-main\orbit-carousel-package"

# Create gh-pages branch
git checkout -b gh-pages

# Copy demo to root (GitHub Pages serves from root)
cp demos/html-demo/index.html index.html
cp -r src .
cp -r demos .

# Commit demo
git add .
git commit -m "Add GitHub Pages demo"

# Push gh-pages branch
git push origin gh-pages

# Go back to main branch
git checkout main
```

### 3.2 Enable GitHub Pages

1. **Go to your repository settings:** https://github.com/MahediAmin/orbit-carousel/settings
2. **Scroll to "Pages" section**
3. **Select source:** Deploy from a branch
4. **Select branch:** gh-pages
5. **Click Save**

Your demo will be available at: `https://mahediamin.github.io/orbit-carousel`

---

## 🏷️ STEP 4: Create Release Tags

### 4.1 Create Git Tag

```bash
# Create and push tag for v1.0.1
git tag -a v1.0.1 -m "Release v1.0.1: Initial public release"
git push origin v1.0.1
```

### 4.2 Create GitHub Release

1. **Go to releases:** https://github.com/MahediAmin/orbit-carousel/releases
2. **Click "Create a new release"**
3. **Fill out the form:**
   ```
   Tag version: v1.0.1
   Release title: Orbit Carousel v1.0.1
   Description:
   🎉 Initial public release of Orbit Carousel!
   
   ✨ **Features:**
   - Multiple animation types (Spring, Slide, Fade)
   - Interactive playground with live settings
   - Complete documentation with demos  
   - React support with TypeScript
   - Responsive design with breakpoints
   - Autoplay with hover controls
   
   📦 **Installation:**
   ```bash
   npm install orbit-carousel
   ```
   
   📖 **Documentation:** See README for complete usage guide
   🎮 **Live Demo:** https://mahediamin.github.io/orbit-carousel
   ```

4. **Click "Publish release"**

---

## ✅ STEP 5: Verification Checklist

### GitHub ✅
- [ ] Repository created and files uploaded
- [ ] README displays correctly with badges
- [ ] Demo files are accessible
- [ ] Release v1.0.1 is published
- [ ] GitHub Pages demo works (if enabled)

### NPM ✅
- [ ] Package published successfully
- [ ] Package page shows correct information
- [ ] Installation works: `npm install orbit-carousel`
- [ ] Files are included in package (check with `npm pack`)

### Test Installation ✅
```bash
# Create test project
mkdir test-project
cd test-project
npm init -y

# Install your package
npm install orbit-carousel

# Check if files exist
ls node_modules/orbit-carousel/
```

---

## 🔄 STEP 6: Future Updates

### 6.1 Updating NPM Package

```bash
# 1. Make your changes
# 2. Update version in package.json
npm version patch  # 1.0.1 → 1.0.2 (for bug fixes)
npm version minor  # 1.0.1 → 1.1.0 (for new features)
npm version major  # 1.0.1 → 2.0.0 (for breaking changes)

# 3. Build and publish
npm run build
npm publish

# 4. Push changes to GitHub
git add .
git commit -m "Release v1.0.2: Bug fixes and improvements"
git push origin main
git push origin --tags
```

### 6.2 Updating GitHub

```bash
# Push any changes
git add .
git commit -m "Update documentation"
git push origin main

# Create new release on GitHub website if it's a major update
```

---

## 🎉 SUCCESS! 

Once completed, people can:

### Install your package:
```bash
npm install orbit-carousel
```

### View your repository:
https://github.com/MahediAmin/orbit-carousel

### See NPM page:
https://www.npmjs.com/package/orbit-carousel

### Try the demo:
https://mahediamin.github.io/orbit-carousel (if you set up GitHub Pages)

---

## 🆘 Troubleshooting

### Common Issues:

**1. NPM Login Issues:**
```bash
npm logout
npm login
```

**2. Package Name Taken:**
- Change "name" in package.json to something like "orbit-carousel-mahedi"
- Update all references in README

**3. Git Push Rejected:**
```bash
git pull origin main --rebase
git push origin main
```

**4. NPM Publish Fails:**
```bash
# Check if you're logged in
npm whoami

# Check package.json syntax
npm run build
```

**5. GitHub Pages Not Working:**
- Ensure index.html is in gh-pages branch root
- Check GitHub repository settings > Pages
- Wait 5-10 minutes for deployment

---

## 📞 Need Help?

If you encounter any issues:
1. Check the error messages carefully
2. Google the specific error
3. Ask on Stack Overflow with tags: [npm], [git], [github]
4. Contact support: NPM Support or GitHub Support

**Good luck with your publishing! 🚀**