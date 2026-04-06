/**
 * Horse Trailer Dealers - Custom UX Enhancements
 * Injected via DIRECTIFY Settings > Custom Codes > Custom JavaScript
 *
 * Features:
 * 1. Header scroll shadow effect
 * 2. Card fade-in animations (Intersection Observer)
 * 3. Broken image fallback handling
 * 4. Smooth scroll for anchor links
 * 5. Active sidebar category highlighting
 * 6. Search input enhancements
 * 7. Back-to-top button
 * 8. Listing count badge
 */
(function () {
  'use strict';

  function onReady(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  onReady(function () {

    // ========================================
    // 1. HEADER SCROLL SHADOW
    // ========================================
    var header = document.querySelector('header.sticky');
    if (header) {
      var ticking = false;

      function updateHeader() {
        var scrollY = window.scrollY || window.pageYOffset;
        if (scrollY > 10) {
          header.classList.add('htd-scrolled');
        } else {
          header.classList.remove('htd-scrolled');
        }
        ticking = false;
      }

      window.addEventListener('scroll', function () {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      }, { passive: true });

      updateHeader();
    }


    // ========================================
    // 2. CARD FADE-IN ANIMATIONS
    // ========================================
    if ('IntersectionObserver' in window) {
      var cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('htd-visible');
            cardObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.05,
        rootMargin: '0px 0px -40px 0px'
      });

      function observeCards() {
        var cards = document.querySelectorAll('article.group.relative:not(.htd-visible)');
        cards.forEach(function (card) {
          cardObserver.observe(card);
        });
      }

      observeCards();

      // Re-observe after Livewire updates (pagination, search)
      var contentArea = document.querySelector('.drawer-content');
      if (contentArea) {
        var mutationObserver = new MutationObserver(function () {
          setTimeout(observeCards, 100);
        });
        mutationObserver.observe(contentArea, {
          childList: true,
          subtree: true
        });
      }
    } else {
      document.querySelectorAll('article.group.relative').forEach(function (card) {
        card.classList.add('htd-visible');
      });
    }


    // ========================================
    // 3. BROKEN IMAGE FALLBACK
    // ========================================
    var PLACEHOLDER_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120' viewBox='0 0 200 120'%3E%3Crect fill='%23F5F0EB' width='200' height='120'/%3E%3Ctext x='100' y='55' text-anchor='middle' fill='%23B8A99A' font-family='Inter,sans-serif' font-size='12' font-weight='600'%3ENo Image%3C/text%3E%3Ctext x='100' y='72' text-anchor='middle' fill='%23C8B9AA' font-family='Inter,sans-serif' font-size='10'%3EAvailable%3C/text%3E%3C/svg%3E";

    function handleBrokenImages() {
      var images = document.querySelectorAll('img');
      images.forEach(function (img) {
        if (img.dataset.htdChecked) return;
        img.dataset.htdChecked = 'true';

        img.addEventListener('error', function () {
          this.classList.add('htd-broken-img');
          this.alt = this.alt || 'Image unavailable';
          this.src = PLACEHOLDER_SVG;
        });

        // Check already-broken images
        if (img.complete && img.naturalWidth === 0 && img.src && !img.src.startsWith('data:')) {
          img.classList.add('htd-broken-img');
          img.src = PLACEHOLDER_SVG;
        }
      });
    }

    handleBrokenImages();
    document.addEventListener('livewire:navigated', handleBrokenImages);


    // ========================================
    // 4. SMOOTH SCROLL FOR ANCHOR LINKS
    // ========================================
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var targetId = link.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var headerHeight = header ? header.offsetHeight : 0;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 16;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });


    // ========================================
    // 5. ACTIVE SIDEBAR CATEGORY HIGHLIGHT
    // ========================================
    var currentPath = window.location.pathname.replace(/\/$/, '');
    var sidebarLinks = document.querySelectorAll('.categories-sidebar a');
    sidebarLinks.forEach(function (link) {
      var linkPath = link.getAttribute('href');
      if (linkPath) {
        linkPath = linkPath.replace(/\/$/, '');
        if (linkPath === currentPath) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
          setTimeout(function () {
            link.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }, 300);
        }
      }
    });


    // ========================================
    // 6. SEARCH INPUT ENHANCEMENTS
    // ========================================
    var searchInput = document.querySelector('input[placeholder="Search for a listing"]');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        if (this.value.length > 0) {
          this.style.borderColor = '#6B4C3B';
          this.style.boxShadow = '0 0 0 3px rgba(107, 76, 59, 0.08)';
        } else {
          this.style.borderColor = '';
          this.style.boxShadow = '';
        }
      });

      // Keyboard shortcut: "/" to focus search
      document.addEventListener('keydown', function (e) {
        if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
          e.preventDefault();
          searchInput.focus();
          searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }


    // ========================================
    // 7. BACK-TO-TOP BUTTON
    // ========================================
    var backToTop = document.createElement('button');
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.id = 'htd-back-to-top';

    // Build SVG icon using safe DOM methods
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    var path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M18 15l-6-6-6 6');
    svg.appendChild(path);
    backToTop.appendChild(svg);

    Object.assign(backToTop.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: '40',
      width: '44px',
      height: '44px',
      borderRadius: '12px',
      background: '#6B4C3B',
      color: '#fff',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 12px rgba(107, 76, 59, 0.3)',
      opacity: '0',
      transform: 'translateY(12px)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      pointerEvents: 'none'
    });

    document.body.appendChild(backToTop);

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    backToTop.addEventListener('mouseenter', function () {
      this.style.background = '#4A3428';
      this.style.transform = 'translateY(-2px)';
      this.style.boxShadow = '0 6px 20px rgba(107, 76, 59, 0.4)';
    });

    backToTop.addEventListener('mouseleave', function () {
      this.style.background = '#6B4C3B';
      this.style.transform = 'translateY(0)';
      this.style.boxShadow = '0 4px 12px rgba(107, 76, 59, 0.3)';
    });

    var bttTicking = false;
    window.addEventListener('scroll', function () {
      if (!bttTicking) {
        window.requestAnimationFrame(function () {
          var scrollY = window.scrollY || window.pageYOffset;
          if (scrollY > 400) {
            backToTop.style.opacity = '1';
            backToTop.style.transform = 'translateY(0)';
            backToTop.style.pointerEvents = 'auto';
          } else {
            backToTop.style.opacity = '0';
            backToTop.style.transform = 'translateY(12px)';
            backToTop.style.pointerEvents = 'none';
          }
          bttTicking = false;
        });
        bttTicking = true;
      }
    }, { passive: true });


    // ========================================
    // 8. LISTING COUNT BADGE IN HERO
    // ========================================
    if (window.location.pathname === '/' || window.location.pathname === '') {
      var grid = document.querySelector('.grid.grid-cols-1');
      if (grid) {
        var cardCount = grid.querySelectorAll('article.group.relative').length;
        var heroDesc = document.querySelector('.directory-description');
        if (heroDesc && cardCount > 0) {
          var badge = document.createElement('span');
          badge.style.cssText = 'display:inline-block;margin-left:8px;padding:2px 10px;background:rgba(107,76,59,0.08);color:#6B4C3B;border-radius:20px;font-size:0.8rem;font-weight:700;vertical-align:middle;';
          badge.textContent = cardCount + '+ dealers';
          heroDesc.appendChild(badge);
        }
      }
    }

  });
})();
