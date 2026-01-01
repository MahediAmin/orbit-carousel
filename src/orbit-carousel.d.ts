declare module 'orbit-carousel' {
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
      el: string | HTMLElement;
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
    el: HTMLElement;
    index: number;
    thumbEl: HTMLElement | null;
    contentEl: HTMLElement | null;
    thumbHTML: string;
    contentHTML: string;
  }

  export interface OrbitCarouselAutoplay {
    running: boolean;
    paused: boolean;
    start: () => void;
    stop: () => void;
    pause: () => void;
    resume: () => void;
  }

  export class OrbitCarousel {
    constructor(element: string | HTMLElement, options?: OrbitCarouselOptions);
    
    // Properties
    el: HTMLElement;
    params: OrbitCarouselOptions;
    activeIndex: number;
    previousIndex: number;
    slides: OrbitCarouselSlide[];
    isAnimating: boolean;
    destroyed: boolean;
    autoplay: OrbitCarouselAutoplay;
    
    // Navigation Methods
    slideTo(index: number, speed?: number, runCallbacks?: boolean): OrbitCarousel;
    slideNext(speed?: number, runCallbacks?: boolean): OrbitCarousel;
    slidePrev(speed?: number, runCallbacks?: boolean): OrbitCarousel;
    
    // Layout Methods
    setLayout(layout: 'orbit' | 'static'): OrbitCarousel;
    getLayout(): 'orbit' | 'static';
    
    // Control Methods
    update(): OrbitCarousel;
    destroy(deleteInstance?: boolean): void;
    
    // Event Methods
    on(event: string, handler: (...args: any[]) => void): OrbitCarousel;
    off(event: string, handler?: (...args: any[]) => void): OrbitCarousel;
    
    // Static Properties & Methods
    static animations: Record<string, {
      name: string;
      duration: number;
      easing: string;
    }>;
    static layouts: {
      orbit: 'orbit';
      static: 'static';
    };
    static registerAnimation(name: string, config: {
      name: string;
      duration: number;
      easing: string;
    }): void;
    static autoInit(selector?: string): void;
  }

  export default OrbitCarousel;
}