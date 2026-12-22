/* ==========================================================================
   Strong Line Fencing — Interactive Behavior
   ========================================================================== */

(() => {
  // Sticky header shadow on scroll
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile navigation drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeMobileMenu = () => {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.hidden = true;
  };

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  // Services category filter tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  const serviceCards = document.querySelectorAll('.service-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });

      serviceCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // Pre-select service & scroll to contact form
  const serviceSelect = document.getElementById('service');
  const detailsInput = document.getElementById('details');
  const contactSection = document.getElementById('contact');

  const scrollToForm = () => {
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  document.querySelectorAll('[data-service-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.serviceSelect;
      if (serviceSelect && chosen) {
        serviceSelect.value = chosen;
      }
      scrollToForm();
      setTimeout(() => {
        document.getElementById('fullName')?.focus({ preventScroll: true });
      }, 500);
    });
  });

  // Interactive Ballpark Fence Estimator
  const materialPills = document.querySelectorAll('#materialPills .pill');
  const calcFeet = document.getElementById('calcFeet');
  const feetDisplay = document.getElementById('feetDisplay');
  const calcHeight = document.getElementById('calcHeight');
  const calcGates = document.getElementById('calcGates');
  const calcPrice = document.getElementById('calcPrice');
  const lockEstimateBtn = document.getElementById('lockEstimateBtn');

  let activeMaterial = {
    key: 'wood',
    label: 'Wood Privacy Fencing',
    low: 28,
    high: 42,
  };

  const materialMap = {
    wood: 'Wood Privacy Fencing',
    iron: 'Wrought Iron & Metal Fencing',
    vinyl: 'Vinyl Fencing',
    chain: 'Chain Link Fencing',
  };

  const gateAddons = {
    '0': { low: 0, high: 0, label: 'No gates' },
    '1': { low: 350, high: 550, label: '1 walk gate' },
    '2': { low: 700, high: 1100, label: '2 walk gates' },
    '3': { low: 1150, high: 1800, label: '1 walk + 1 double gate' },
  };

  const roundHundred = (n) => Math.round(n / 100) * 100;
  const formatUSD = (n) => '$' + n.toLocaleString('en-US');

  const updateEstimate = () => {
    if (!calcFeet || !feetDisplay || !calcHeight || !calcGates || !calcPrice) return;
    const feet = Number(calcFeet.value);
    const heightMult = Number(calcHeight.value);
    const gate = gateAddons[calcGates.value] || gateAddons['0'];

    feetDisplay.textContent = String(feet);

    const low = roundHundred(feet * activeMaterial.low * heightMult + gate.low);
    const high = roundHundred(feet * activeMaterial.high * heightMult + gate.high);

    calcPrice.textContent = `${formatUSD(low)} – ${formatUSD(high)}`;
    return { feet, heightLabel: calcHeight.options[calcHeight.selectedIndex].text, gateLabel: gate.label, range: `${formatUSD(low)} – ${formatUSD(high)}` };
  };

  materialPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      materialPills.forEach((p) => p.classList.toggle('active', p === pill));
      const key = pill.dataset.material || 'wood';
      activeMaterial = {
        key,
        label: materialMap[key] || 'Wood Privacy Fencing',
        low: Number(pill.dataset.low || 28),
        high: Number(pill.dataset.high || 42),
      };
      updateEstimate();
    });
  });

  [calcFeet, calcHeight, calcGates].forEach((el) => {
    el?.addEventListener('input', updateEstimate);
    el?.addEventListener('change', updateEstimate);
  });

  updateEstimate();

  if (lockEstimateBtn) {
    lockEstimateBtn.addEventListener('click', () => {
      const est = updateEstimate();
      if (serviceSelect) {
        serviceSelect.value = activeMaterial.label;
      }
      if (detailsInput && est) {
        detailsInput.value = `Estimator specs: ${activeMaterial.label}, ~${est.feet} linear ft, ${est.heightLabel}, ${est.gateLabel} (Ballpark shown: ${est.range}). Please schedule a free on-site walkthrough.`;
      }
      scrollToForm();
      setTimeout(() => {
        document.getElementById('fullName')?.focus({ preventScroll: true });
      }, 500);
    });
  }

  // Gallery Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const openLightbox = (imgSrc, imgAlt, caption) => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = imgSrc;
    lightboxImg.alt = imgAlt;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.gallery-item').forEach((item) => {
    const img = item.querySelector('img');
    if (!img) return;
    const handleOpen = () => openLightbox(img.src, img.alt, item.dataset.caption || img.alt);
    item.addEventListener('click', handleOpen);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  // Contact / Free Estimate Form
  const estimateForm = document.getElementById('estimateForm');
  const formSuccess = document.getElementById('formSuccess');
  const successSummary = document.getElementById('successSummary');
  const mailtoFallback = document.getElementById('mailtoFallback');
  const resetFormBtn = document.getElementById('resetFormBtn');

  if (estimateForm && formSuccess && successSummary && mailtoFallback) {
    estimateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const requiredFields = estimateForm.querySelectorAll('[required]');
      requiredFields.forEach((field) => {
        const empty = !field.value.trim();
        field.classList.toggle('is-invalid', empty);
        if (empty) valid = false;
      });

      if (!valid) {
        const firstInvalid = estimateForm.querySelector('.is-invalid');
        firstInvalid?.focus();
        return;
      }

      const data = new FormData(estimateForm);
      const name = String(data.get('fullName') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const email = String(data.get('email') || '').trim();
      const city = String(data.get('city') || '').trim();
      const service = String(data.get('service') || '').trim();
      const propertyType = String(data.get('propertyType') || 'Residential').trim();
      const details = String(data.get('details') || '').trim();

      const subject = encodeURIComponent(`Free Estimate Request: ${service} (${name})`);
      const bodyLines = [
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : null,
        city ? `City/Neighborhood: ${city}` : null,
        `Property Type: ${propertyType}`,
        `Service: ${service}`,
        details ? `\nProject Details:\n${details}` : null,
      ].filter(Boolean);
      const body = encodeURIComponent(bodyLines.join('\n'));

      mailtoFallback.href = `mailto:Daniel@StrongLineFencing.com?subject=${subject}&body=${body}`;
      successSummary.textContent = `Thanks, ${name}! Your request for ${service} (${propertyType}) is ready to send to Daniel@StrongLineFencing.com. Click below to open it in your email app, or call (281) 299-1750 directly.`;

      estimateForm.hidden = true;
      formSuccess.hidden = false;
    });

    estimateForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => field.classList.remove('is-invalid'));
      field.addEventListener('change', () => field.classList.remove('is-invalid'));
    });

    resetFormBtn?.addEventListener('click', () => {
      estimateForm.reset();
      estimateForm.hidden = false;
      formSuccess.hidden = true;
    });
  }
})();
