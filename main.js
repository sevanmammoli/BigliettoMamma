/**
 * Christmas Greeting Card
 * Dynamic scattered photo gallery with parallax
 */

(function() {
  'use strict';

  // ============================================
  // CONFIGURATION
  // ============================================
  
  const CONFIG = {
    greetingText: 'Buon Natale mamma',
    messageText: 'Grazie per tutto quello che fai per noi ogni giorno. Sei la persona più speciale del mondo e ti vogliamo un bene infinito. Questo Natale è ancora più bello perché lo passiamo insieme a te.',
    characterStagger: 0.04,
    wordStagger: 0.05,
    parallaxIntensity: 120, // Pixels of vertical movement (increased for more visible effect)
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  // ============================================
  // DOM ELEMENTS
  // ============================================
  
  const elements = {
    hero: document.getElementById('hero'),
    spacer: document.getElementById('spacer'),
    greetingSection: document.getElementById('greeting-section'),
    title: document.getElementById('title'),
    photoGallery: document.getElementById('photo-gallery'),
    photoItems: document.querySelectorAll('.photo-item'),
    messageSection: document.getElementById('message'),
    messageText: document.getElementById('message-text'),
    finalSignature: document.getElementById('final-signature')
  };

  // ============================================
  // TEXT SPLITTING
  // ============================================
  
  function splitTextToChars(text) {
    const words = text.split(' ');
    return words.map((word, wordIndex) => {
      const chars = word.split('').map(char => {
        return `<span class="char-mask"><span class="char">${char}</span></span>`;
      }).join('');
      const space = wordIndex < words.length - 1 ? '<span class="word-space"> </span>' : '';
      return `<span class="word">${chars}</span>${space}`;
    }).join('');
  }

  function splitTextToWords(text) {
    return text.split(' ').map(word => {
      return `<span class="word-mask"><span class="msg-word">${word}</span></span>`;
    }).join(' ');
  }

  function initTextSplitting() {
    if (elements.title) {
      elements.title.innerHTML = splitTextToChars(CONFIG.greetingText);
    }
    if (elements.messageText) {
      elements.messageText.innerHTML = splitTextToWords(CONFIG.messageText);
      elements.messageText.setAttribute('aria-label', CONFIG.messageText);
    }
  }

  // ============================================
  // REDUCED MOTION
  // ============================================
  
  function initReducedMotion() {
    if (elements.hero) elements.hero.style.display = 'none';
    if (elements.spacer) elements.spacer.style.height = '0';
    
    document.querySelectorAll('.char').forEach(char => {
      char.style.transform = 'translateY(0)';
    });
    document.querySelectorAll('.msg-word').forEach(word => {
      word.style.transform = 'translateY(0)';
    });
    
    elements.finalSignature?.classList.add('is-visible');
  }

  // ============================================
  // GSAP ANIMATIONS
  // ============================================
  
  function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);
    
    const chars = elements.title?.querySelectorAll('.char');
    const msgWords = elements.messageText?.querySelectorAll('.msg-word');
    
    // ----------------------------------------
    // HERO: Shrink and Disappear
    // ----------------------------------------
    
    const heroTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: elements.spacer,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      }
    });
    
    heroTimeline.to(elements.hero, {
      scale: 0.1,
      duration: 0.7,
      ease: 'none'
    }).to(elements.hero, {
      opacity: 0,
      scale: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        if (elements.hero) elements.hero.style.visibility = 'hidden';
      }
    });
    
    ScrollTrigger.create({
      trigger: elements.spacer,
      start: 'top 10%',
      onEnterBack: () => {
        if (elements.hero) elements.hero.style.visibility = 'visible';
      }
    });
    
    // ----------------------------------------
    // GREETING: Character reveal
    // ----------------------------------------
    
    if (chars && chars.length > 0) {
      gsap.to(chars, {
        y: '0%',
        duration: 1,
        stagger: { each: CONFIG.characterStagger, from: 'start' },
        ease: 'power2.out',
        scrollTrigger: {
          trigger: elements.greetingSection,
          start: 'top 80%',
          end: 'top 30%',
          scrub: 1,
        }
      });
    }
    
    // ----------------------------------------
    // PARALLAX PHOTO GALLERY
    // Each image moves vertically at different speeds
    // Creates dynamic depth effect
    // ----------------------------------------
    
    if (elements.photoItems.length > 0) {
      elements.photoItems.forEach((item, index) => {
        const speed = parseFloat(item.dataset.speed) || 1;
        
        // Alternate direction: odd items move up, even items move down
        const direction = index % 2 === 0 ? 1 : -1;
        
        // Calculate movement range (larger values = more movement)
        const movement = direction * (speed - 0.9) * CONFIG.parallaxIntensity * 4;
        
        gsap.fromTo(item, 
          { y: -movement * 0.5 },
          {
            y: movement,
            ease: 'none',
            scrollTrigger: {
              trigger: item,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            }
          }
        );
      });
    }
    
    // ----------------------------------------
    // MESSAGE: Word reveal
    // ----------------------------------------
    
    if (msgWords && msgWords.length > 0) {
      gsap.to(msgWords, {
        y: '0%',
        duration: 1,
        stagger: { each: CONFIG.wordStagger, from: 'start' },
        ease: 'power2.out',
        scrollTrigger: {
          trigger: elements.messageSection,
          start: 'top 75%',
          end: 'top 25%',
          scrub: 1,
        }
      });
    }
    
    // ----------------------------------------
    // FINAL SIGNATURE
    // ----------------------------------------
    
    ScrollTrigger.create({
      trigger: elements.finalSignature,
      start: 'top 85%',
      onEnter: () => elements.finalSignature?.classList.add('is-visible'),
      onLeaveBack: () => elements.finalSignature?.classList.remove('is-visible')
    });
  }

  // ============================================
  // INIT
  // ============================================
  
  function init() {
    initTextSplitting();
    
    if (CONFIG.reducedMotion) {
      initReducedMotion();
      return;
    }
    
    initAnimations();
    
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      if (e.matches) window.location.reload();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Resize handler
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (!CONFIG.reducedMotion && typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    }, 250);
  });

})();
