document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Dynamic Particles Canvas (Hero Section)
  // ==========================================
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let animationId = null;

    // Adjust canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', () => {
      resizeCanvas();
      initParticles();
    });

    // Particle color based on theme
    const getParticleColors = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      return {
        primary: isLight ? 'rgba(79, 70, 229, 0.15)' : 'rgba(99, 102, 241, 0.2)',
        secondary: isLight ? 'rgba(13, 148, 136, 0.15)' : 'rgba(6, 182, 212, 0.2)',
        line: isLight ? 'rgba(79, 70, 229, 0.05)' : 'rgba(99, 102, 241, 0.06)'
      };
    };

    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.colorType = Math.random() > 0.5 ? 'primary' : 'secondary';
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Bounce back from boundaries
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      }

      draw(colors) {
        ctx.fillStyle = colors[this.colorType];
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const initParticles = () => {
      particlesArray = [];
      const numberOfParticles = Math.min(Math.floor((canvas.width * canvas.height) / 14000), 100);
      for (let i = 0; i < numberOfParticles; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particlesArray.push(new Particle(x, y));
      }
    };

    const drawLines = (colors) => {
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          const dist = ((particlesArray[a].x - particlesArray[b].x) ** 2) +
                       ((particlesArray[a].y - particlesArray[b].y) ** 2);
          
          if (dist < 15000) { // Approx 120px range
            const opacity = 1 - (dist / 15000);
            ctx.strokeStyle = colors.line.replace('0.06', (opacity * 0.08).toString());
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const colors = getParticleColors();

      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw(colors);
      }
      
      drawLines(colors);
      animationId = requestAnimationFrame(animateParticles);
    };

    initParticles();
    animateParticles();

    // Re-initialize particles on theme changes to capture new color values
    window.addEventListener('themeChanged', () => {
      // Small pause to allow styles to settle
      setTimeout(initParticles, 50);
    });
  }

  // ==========================================
  // 2. Typing Effect (Hero Section)
  // ==========================================
  const typingTextEl = document.getElementById('typing-text');
  if (typingTextEl) {
    const words = ["Experiences", "Applications", "Systems", "Interfaces"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeDelay = 150;

    const type = () => {
      const currentWord = words[wordIndex];
      
      if (isDeleting) {
        typingTextEl.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        typeDelay = 60;
      } else {
        typingTextEl.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        typeDelay = 120;
      }

      if (!isDeleting && charIndex === currentWord.length) {
        // Pause at full word
        typeDelay = 2200;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        // Small pause before typing next word
        typeDelay = 500;
      }

      setTimeout(type, typeDelay);
    };

    // Start typing after initial delay
    setTimeout(type, 1000);
  }

  // ==========================================
  // 3. Theme Toggle & Persistent Color Theme
  // ==========================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  // Set default theme or load saved theme
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      
      // Dispatch custom event to notify canvas
      window.dispatchEvent(new Event('themeChanged'));
    });
  }

  // ==========================================
  // 4. Mobile Navigation Drawer Menu
  // ==========================================
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const navLinkItems = document.querySelectorAll('.nav-link');

  if (menuToggle && navLinks) {
    const toggleMenu = () => {
      menuToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.classList.toggle('overflow-hidden'); // Stop page scrolling when open
    };

    menuToggle.addEventListener('click', toggleMenu);

    navLinkItems.forEach(item => {
      item.addEventListener('click', () => {
        if (navLinks.classList.contains('active')) {
          toggleMenu();
        }
      });
    });
  }

  // ==========================================
  // 5. Navigation Spy & Sticky Backdrop
  // ==========================================
  const header = document.getElementById('header');
  const sections = document.querySelectorAll('section');

  const scrollHandler = () => {
    // Add blurred glass backdrop after scrolling past 50px
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scroll Spy active navigation highlight
    let currentActive = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentActive = section.getAttribute('id');
      }
    });

    if (currentActive) {
      navLinkItems.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentActive}`) {
          link.classList.add('active');
        }
      });
    }
  };

  window.addEventListener('scroll', scrollHandler);
  scrollHandler(); // Invoke immediately to set states

  // ==========================================
  // 6. Portfolio Showcase Filter Grid
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        // Fade out transition
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
          if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
            card.classList.remove('hidden');
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'scale(1)';
            }, 50);
          } else {
            card.classList.add('hidden');
          }
        }, 300);
      });
    });
  });

  // ==========================================
  // 7. Interactive Project Modals Content
  // ==========================================
  const projectsData = {
    quantum: {
      title: "Quantum Performance Analytics Console",
      tags: ["React", "Go", "gRPC", "InfluxDB"],
      desc: "Quantum is a state-of-the-art telemetry and diagnostics engine structured to parse high-frequency metrics streams. Built using a specialized Go broker communicating over high-speed gRPC buffers, the console processes up to 2 million concurrent time-series inputs. The UI offers customized real-time charts featuring dynamic zooming, threshold alerting, and localized visual diagnostics built via custom Canvas APIs.",
      client: "ByteCraft Consulting & Analytics",
      category: "Web Application / Big Data Systems",
      highlight: "Processed 2M+ Metrics Streams with &lt;10ms Render Pipeline",
      liveUrl: "https://quantum.morgan.dev",
      codeUrl: "https://github.com/alex-morgan/quantum-telemetry",
      image: "assets/quantum.png"
    },
    nova: {
      title: "Nova Glassmorphic Component UI Framework",
      tags: ["CSS Modules", "HTML5", "Figma", "Vanilla JS"],
      desc: "Nova Glass UI is an open-source Design Tokens and components suite designed to streamline complex glassmorphism user experiences. Nova implements native CSS Custom Properties, hardware-accelerated Backdrop Filters, and dynamic layout templates. Designed from scratch inside Figma and translated to zero-dependency clean styling elements, Nova enables developers to spawn beautiful blur frosted pages in seconds.",
      client: "Glyph UI Foundation",
      category: "Design System & CSS Infrastructure",
      highlight: "15k+ Downloads and 4.8★ Rating on Developer Repos",
      liveUrl: "https://nova.glyph.design",
      codeUrl: "https://github.com/alex-morgan/nova-glassmorphic-ui",
      image: "assets/nova.png"
    },
    aether: {
      title: "Aether WebGL Sound Particle Synthesizer",
      tags: ["Three.js", "GLSL Shaders", "Web Audio API"],
      desc: "Aether Synthesis is an experimental web-based interactive installation translating ambient audio streams into magnificent mathematical particles. Implementing custom fragment and vertex shaders, Aether spawns a swirling matrix of 200,000 particle coordinates modulated by audio decibel frequencies. The system uses high-performance frame loop interpolations, ensuring smooth 60fps renders even on modest hardware platforms.",
      client: "SoundArt Gallery San Francisco",
      category: "Creative Technology / WebGL Art",
      highlight: "Winner of SoundArt SF 2025 Creative Engineering Award",
      liveUrl: "https://aether.morgan.dev",
      codeUrl: "https://github.com/alex-morgan/aether-sound-webgl",
      image: "assets/aether.png"
    }
  };

  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalTags = document.getElementById('modal-tags');
  const modalClient = document.getElementById('modal-client');
  const modalCategory = document.getElementById('modal-category');
  const modalHighlight = document.getElementById('modal-highlight');
  const modalLiveBtn = document.getElementById('modal-live-btn');
  const modalCodeBtn = document.getElementById('modal-code-btn');

  const openModal = (projectId) => {
    const data = projectsData[projectId];
    if (!data) return;

    modalImg.src = data.image;
    modalImg.alt = data.title;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalClient.textContent = data.client;
    modalCategory.textContent = data.category;
    modalHighlight.innerHTML = data.highlight; // innerHTML to preserve &lt;
    
    // Set URLs
    modalLiveBtn.href = data.liveUrl;
    modalCodeBtn.href = data.codeUrl;

    // Populate tags
    modalTags.innerHTML = '';
    data.tags.forEach(tag => {
      const span = document.createElement('span');
      span.className = 'project-tag';
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.classList.add('active');
    document.body.classList.add('overflow-hidden'); // Prevent background scroll
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.classList.remove('overflow-hidden');
  };

  // Add click events to portfolio elements
  const cards = document.querySelectorAll('.project-card');
  cards.forEach(card => {
    const projId = card.getAttribute('data-project-id');
    
    // Main card click
    card.addEventListener('click', (e) => {
      openModal(projId);
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  // Click outside to close modal
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  // Escape key to close modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // ==========================================
  // 8. High-End Contact Form Controller
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Show Sending State
      submitBtn.disabled = true;
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.innerHTML = `
        Sending Message...
        <span class="btn-arrow" style="animation: spin 1s linear infinite;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="2" x2="12" y2="6"></line>
            <line x1="12" y1="18" x2="12" y2="22"></line>
            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
            <line x1="2" y1="12" x2="6" y2="12"></line>
            <line x1="18" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="19.78" x2="7.76" y2="16.93"></line>
            <line x1="16.24" y1="9.76" x2="19.07" y2="6.93"></line>
          </svg>
        </span>
      `;

      // CSS keyframe spin style injection if not present
      if (!document.getElementById('spin-keyframes')) {
        const style = document.createElement('style');
        style.id = 'spin-keyframes';
        style.textContent = '@keyframes spin { 100% { transform: rotate(360deg); } }';
        document.head.appendChild(style);
      }

      formStatus.className = 'form-status';
      formStatus.textContent = '';

      // Simulate API post with setTimeout
      setTimeout(() => {
        // Success condition simulation
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;

        formStatus.classList.add('success');
        formStatus.textContent = 'Thank you! Your message has been sent successfully. I will get back to you shortly.';
        
        // Clear Form inputs and trigger labels reset
        contactForm.reset();
        
      }, 1800);
    });
  }

  // ==========================================
  // 9. Intersection Observer (Reveal Scroll)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          // Once animated, we can stop observing this element
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -50px 0px" // Trigger slightly before element enters viewport fully
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach(el => el.classList.add('active'));
  }

  // ==========================================
  // 10. Dynamic Current Year (Footer)
  // ==========================================
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
