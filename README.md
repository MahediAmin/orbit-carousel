# 🌟 Orbit Carousel

A modern, lightweight carousel/slider component with beautiful orbital animations for React and vanilla JavaScript.

[![NPM Version](https://img.shields.io/npm/v/orbit-carousel.svg)](https://www.npmjs.com/package/orbit-carousel)
[![License](https://img.shields.io/npm/l/orbit-carousel.svg)](https://github.com/MahediAmin/orbit-carousel/blob/main/LICENSE)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/orbit-carousel.svg)](https://bundlephobia.com/package/orbit-carousel)

## ✨ Features

- 🎨 **Multiple Animation Types**: Spring, Slide, and Fade animations
- 📱 **Fully Responsive**: Works perfectly on all device sizes
- ⚛️ **React Support**: Built-in React components
- 🎯 **TypeScript**: Full TypeScript support
- 🚀 **Lightweight**: Minimal bundle size with no dependencies
- ⚙️ **Highly Configurable**: Extensive customization options
- 🔄 **Autoplay**: Smart autoplay with pause on hover
- 📐 **Breakpoints**: Responsive configuration for different screen sizes
- 🎪 **Events**: Rich event system for custom interactions

## Installation

```bash
npm install orbit-carousel
```

or

```bash
yarn add orbit-carousel
```

## Quick Start

### Vanilla JavaScript

```html
<!-- Include CSS -->
<link rel="stylesheet" href="orbit-carousel/css">

<!-- HTML Structure -->
<div id="myCarousel" class="orbit-container">
  <div class="orbit-wrapper">
    <div class="orbit-slide">
      <div class="orbit-slide-thumb">
        <img src="thumb1.jpg" alt="Thumbnail 1">
      </div>
      <div class="orbit-slide-content">
        <h3>Slide 1</h3>
        <p>Content for slide 1</p>
      </div>
    </div>
    <!-- More slides... -->
  </div>
</div>

<!-- Include JS -->
<script src="orbit-carousel"></script>
<script>
  const carousel = new OrbitCarousel('#myCarousel', {
    animation: 'spring',
    autoplay: {
      delay: 3000,
      pauseOnMouseEnter: true
    },
    pagination: {
      el: '.my-pagination',
      clickable: true
    }
  });
</script>
```

### React

```jsx
import { OrbitCarousel } from 'orbit-carousel/react';
import 'orbit-carousel/css';

const slides = [
  {
    thumb: <img src="thumb1.jpg" alt="Thumbnail 1" />,
    content: (
      <div>
        <h3>Slide 1</h3>
        <p>Content for slide 1</p>
      </div>
    )
  },
  // More slides...
];

function App() {
  return (
    <OrbitCarousel
      slides={slides}
      animation="spring"
      autoplay={{ delay: 3000, pauseOnMouseEnter: true }}
      pagination={{ clickable: true }}
    />
  );
}
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `initialSlide` | number | 0 | Index of initial slide |
| `radius` | number | 200 | Radius of the orbit circle |
| `mobileRadius` | number | 130 | Radius on mobile devices |
| `thumbSize` | number | 80 | Size of thumbnail circles |
| `mobileThumbSize` | number | 60 | Thumbnail size on mobile |
| `activeThumbScale` | number | 1.25 | Scale factor for active thumb in static mode |
| `inactiveThumbOpacity` | number | 0.7 | Opacity for inactive thumbs in static mode |
| `animation` | string | 'spring' | Animation preset: 'spring', 'smooth', 'bounce', 'elastic', 'slide', 'fade', 'none' |
| `layout` | string | 'orbit' | Layout mode: 'orbit' or 'static' |
| `loop` | boolean | true | Enable continuous loop mode |
| `speed` | number | 300 | Transition speed in ms |
| `autoplay` | boolean/object | false | Enable autoplay (see autoplay options) |
| `pagination` | object | false | Pagination configuration |
| `navigation` | object | false | Navigation arrows configuration |
| `keyboard` | boolean/object | false | Enable keyboard control |
| `grabCursor` | boolean | false | Show grab cursor on hover |
| `breakpoints` | object | {} | Responsive breakpoints |
| `observer` | boolean | false | Enable mutation observer |

### Autoplay Options

```javascript
autoplay: {
  delay: 3000,              // Delay between transitions (ms)
  pauseOnMouseEnter: true,  // Pause on hover
  stopOnLastSlide: false    // Stop on last slide
}
```

### Pagination Options

```javascript
pagination: {
  el: '.my-pagination',     // Pagination container
  clickable: true,          // Click on bullets to navigate
  type: 'bullets'           // 'bullets', 'fraction', or 'progressbar'
}
```

### Navigation Options

```javascript
navigation: {
  nextEl: '.my-next-btn',   // Next button element
  prevEl: '.my-prev-btn'    // Previous button element
}
```

### Responsive Breakpoints

```javascript
breakpoints: {
  768: {
    radius: 150,
    thumbSize: 70
  },
  1024: {
    radius: 180,
    thumbSize: 75
  }
}
```

## API Methods

### Navigation
- `slideTo(index, speed?, runCallbacks?)` - Slide to specific index
- `slideNext(speed?, runCallbacks?)` - Slide to next
- `slidePrev(speed?, runCallbacks?)` - Slide to previous

### Layout
- `setLayout(layout)` - Switch between 'orbit' and 'static' layouts
- `getLayout()` - Get current layout mode

### Control
- `update()` - Update carousel (useful after adding/removing slides)
- `destroy(deleteInstance?)` - Destroy carousel instance

### Events
- `on(event, handler)` - Add event listener
- `off(event, handler?)` - Remove event listener

### Autoplay Control
- `carousel.autoplay.start()` - Start autoplay
- `carousel.autoplay.stop()` - Stop autoplay
- `carousel.autoplay.pause()` - Pause autoplay
- `carousel.autoplay.resume()` - Resume autoplay

## Events

| Event | Description |
|-------|-------------|
| `init` | Fired after initialization |
| `beforeInit` | Fired before initialization |
| `afterInit` | Fired after initialization complete |
| `slideChange` | Fired when slide changes |
| `slideChangeTransitionStart` | Fired when transition starts |
| `slideChangeTransitionEnd` | Fired when transition ends |
| `resize` | Fired on window resize |
| `update` | Fired after update |
| `destroy` | Fired on destroy |
| `autoplayStart` | Fired when autoplay starts |
| `autoplayStop` | Fired when autoplay stops |

## CSS Customization

Orbit Carousel uses CSS custom properties for easy theming:

```css
:root {
  --orbit-accent: #6366f1;
  --orbit-accent-light: #e0e7ff;
  --orbit-ring-color: rgba(99, 102, 241, 0.3);
  --orbit-thumb-bg: white;
  --orbit-thumb-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  --orbit-text-primary: #1e293b;
  --orbit-text-secondary: #64748b;
  /* See orbit-carousel.css for all variables */
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- iOS Safari (latest)
- Chrome for Android (latest)

## License

MIT License - see LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

- 📧 Email: Contact via GitHub
- 💬 WhatsApp: [+880 1778 235029](https://wa.me/8801778235029)
- 🐛 Issues: [GitHub Issues](https://github.com/MahediAmin/orbit-carousel/issues)

## 🙏 Acknowledgments

- Inspired by modern carousel libraries
- Built with vanilla JavaScript for maximum compatibility
- Designed with developers in mind

---

Made with ❤️ by [Mahedi Amin](https://github.com/MahediAmin)