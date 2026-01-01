import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

// Dynamic import to handle different environments
let OrbitCarouselCore: any;
if (typeof window !== 'undefined') {
  OrbitCarouselCore = require('../orbit-carousel.js');
}

// Import CSS - will be handled by bundler
import '../orbit-carousel.css';

// Types
export interface OrbitCarouselOptions {
  initialSlide?: number;
  radius?: number;
  mobileRadius?: number;
  thumbSize?: number;
  mobileThumbSize?: number;
  activeThumbScale?: number;
  inactiveThumbOpacity?: number;
  animation?: 'spring' | 'smooth' | 'bounce' | 'elastic' | 'slide' | 'fade' | 'none';
  layout?: 'orbit' | 'static';
  loop?: boolean;
  speed?: number;
  autoplay?: boolean | {
    delay?: number;
    pauseOnMouseEnter?: boolean;
    stopOnLastSlide?: boolean;
  };
  pagination?: {
    el?: string | HTMLElement;
    clickable?: boolean;
    type?: 'bullets' | 'fraction' | 'progressbar';
  };
  navigation?: {
    nextEl?: string | HTMLElement;
    prevEl?: string | HTMLElement;
  };
  keyboard?: boolean | {
    enabled?: boolean;
    onlyInViewport?: boolean;
  };
  grabCursor?: boolean;
  wrapperClass?: string;
  slideClass?: string;
  slideActiveClass?: string;
  thumbSelector?: string;
  contentSelector?: string;
  on?: {
    [key: string]: (...args: any[]) => void;
  };
  breakpoints?: {
    [key: number]: Partial<OrbitCarouselOptions>;
  };
  observer?: boolean;
  observeParents?: boolean;
}

export interface OrbitCarouselSlide {
  thumb: React.ReactNode;
  content: React.ReactNode;
}

export interface OrbitCarouselInstance {
  slideTo: (index: number, speed?: number, runCallbacks?: boolean) => void;
  slideNext: (speed?: number, runCallbacks?: boolean) => void;
  slidePrev: (speed?: number, runCallbacks?: boolean) => void;
  setLayout: (layout: 'orbit' | 'static') => void;
  getLayout: () => 'orbit' | 'static';
  update: () => void;
  destroy: (deleteInstance?: boolean) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
  off: (event: string, handler?: (...args: any[]) => void) => void;
  activeIndex: number;
  previousIndex: number;
  slides: any[];
  autoplay: {
    running: boolean;
    paused: boolean;
    start: () => void;
    stop: () => void;
    pause: () => void;
    resume: () => void;
  };
}

interface OrbitCarouselProps extends OrbitCarouselOptions {
  slides: OrbitCarouselSlide[];
  className?: string;
  paginationRef?: React.RefObject<HTMLDivElement>;
  navigationNextRef?: React.RefObject<HTMLButtonElement>;
  navigationPrevRef?: React.RefObject<HTMLButtonElement>;
}

const OrbitCarousel = forwardRef<OrbitCarouselInstance | null, OrbitCarouselProps>(
  ({ 
    slides, 
    className = '', 
    paginationRef,
    navigationNextRef,
    navigationPrevRef,
    pagination,
    navigation,
    ...options 
  }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const instanceRef = useRef<any>(null);
    const slidesRefs = useRef<(HTMLDivElement | null)[]>([]);

    useImperativeHandle(ref, () => instanceRef.current, []);

    useEffect(() => {
      if (!containerRef.current) return;

      // Wait for React to render the slides
      setTimeout(() => {
        // Update options with refs if provided
        const updatedOptions = { ...options };
        
        if (paginationRef?.current) {
          updatedOptions.pagination = {
            ...pagination,
            el: paginationRef.current
          };
        }
        
        if (navigationNextRef?.current || navigationPrevRef?.current) {
          updatedOptions.navigation = {
            ...navigation,
            nextEl: navigationNextRef?.current || navigation?.nextEl,
            prevEl: navigationPrevRef?.current || navigation?.prevEl
          };
        }

        // Initialize carousel
        instanceRef.current = new OrbitCarouselCore(containerRef.current, updatedOptions);
      }, 0);

      return () => {
        if (instanceRef.current) {
          instanceRef.current.destroy();
        }
      };
    }, []); // Empty dependency array - only run once

    // Update options when they change
    useEffect(() => {
      if (!instanceRef.current) return;
      
      // Update relevant options that can be changed dynamically
      if (options.autoplay !== undefined) {
        if (options.autoplay) {
          instanceRef.current.autoplay.start();
        } else {
          instanceRef.current.autoplay.stop();
        }
      }
      
      if (options.layout !== undefined) {
        instanceRef.current.setLayout(options.layout);
      }
    }, [options.autoplay, options.layout]);

    return (
      <div ref={containerRef} className={`orbit-container ${className}`}>
        <div className={options.wrapperClass || 'orbit-wrapper'}>
          {slides.map((slide, index) => (
            <div 
              key={index}
              ref={el => slidesRefs.current[index] = el}
              className={options.slideClass || 'orbit-slide'}
            >
              <div className={options.thumbSelector?.replace('.', '') || 'orbit-slide-thumb'}>
                {slide.thumb}
              </div>
              <div className={options.contentSelector?.replace('.', '') || 'orbit-slide-content'}>
                {slide.content}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
);

OrbitCarousel.displayName = 'OrbitCarousel';

export default OrbitCarousel;