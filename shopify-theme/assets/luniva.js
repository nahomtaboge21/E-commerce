(() => {
  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());

  /* Mobile menu */
  function initMenu() {
    const button = document.querySelector('[data-menu-toggle]');
    const menu = document.getElementById('MobileMenu');
    if (!button || !menu) return;
    const setOpen = (open) => {
      button.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    };
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        button.focus();
      }
    });
    window.matchMedia('(min-width: 781px)').addEventListener('change', (event) => event.matches && setOpen(false));
  }

  /* Selects that submit their form on change (collection sort) */
  function initAutoSubmit() {
    document.querySelectorAll('[data-auto-submit]').forEach((select) => {
      select.addEventListener('change', () => select.form && select.form.submit());
    });
  }

  /* +/- quantity buttons */
  function initQuantitySteppers() {
    document.querySelectorAll('[data-quantity-step]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = button.parentElement.querySelector('input[type="number"]');
        if (!input) return;
        const min = Number(input.min || 1);
        const next = (Number(input.value) || min) + Number(button.dataset.quantityStep);
        input.value = String(Math.max(min, next));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  }

  /* Product gallery */
  function showMedia(button) {
    const image = document.querySelector('.product-feature-image');
    if (!image || !button) return;
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.src = button.dataset.galleryImage;
    if (button.dataset.alt) image.alt = button.dataset.alt;
    document.querySelectorAll('.product-thumbnail').forEach((thumb) => {
      thumb.classList.toggle('is-active', thumb === button);
      if (thumb === button) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
  }

  function initGallery() {
    document.querySelectorAll('[data-gallery-image]').forEach((button) => {
      button.addEventListener('click', () => showMedia(button));
    });
  }

  /* Variant selector: price, compare-at, availability, URL and image */
  function initVariantSelect() {
    document.querySelectorAll('[data-variant-select]').forEach((select) => {
      select.addEventListener('change', () => {
        const option = select.options[select.selectedIndex];
        const section = select.closest('[data-product-section]') || document;
        const price = section.querySelector('[data-product-price]');
        const compare = section.querySelector('[data-compare-price]');
        const addButton = section.querySelector('[data-add-button]');

        if (price && option.dataset.priceText) price.textContent = option.dataset.priceText;
        if (compare) {
          const onSale = Number(option.dataset.compare) > Number(option.dataset.price);
          compare.hidden = !onSale;
          if (onSale) compare.textContent = option.dataset.compareText || '';
        }
        if (addButton) {
          const available = option.dataset.available === 'true';
          addButton.disabled = !available;
          addButton.textContent = available ? 'カートに追加' : '売り切れ';
        }
        if (option.dataset.mediaId) {
          showMedia(section.querySelector(`[data-media-id="${option.dataset.mediaId}"]`));
        }
        const url = new URL(window.location.href);
        url.searchParams.set('variant', option.value);
        window.history.replaceState({}, '', url.toString());
      });
    });
  }

  /* Cart: update quantities automatically */
  function initCart() {
    const form = document.querySelector('[data-cart-form]');
    if (!form) return;
    let timer;
    form.querySelectorAll('[data-cart-quantity]').forEach((input) => {
      input.addEventListener('change', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const update = document.createElement('input');
          update.type = 'hidden';
          update.name = 'update';
          update.value = '1';
          form.appendChild(update);
          form.submit();
        }, 400);
      });
    });
  }

  /* Address forms: populate the prefecture/province list for the chosen country */
  function initAddressForms() {
    document.querySelectorAll('[data-address-form]').forEach((wrapper) => {
      const country = wrapper.querySelector('[data-country-select]');
      const province = wrapper.querySelector('[data-province-select]');
      const provinceWrapper = wrapper.querySelector('[data-province-wrapper]');
      if (!country || !province) return;

      const defaultCountry = country.dataset.default;
      if (defaultCountry) {
        const match = Array.from(country.options).find((o) => o.value === defaultCountry || o.textContent === defaultCountry);
        if (match) country.value = match.value;
      }

      const fill = (selected) => {
        const option = country.options[country.selectedIndex];
        let provinces = [];
        try {
          provinces = JSON.parse((option && option.dataset.provinces) || '[]');
        } catch (error) {
          provinces = [];
        }
        province.innerHTML = '';
        if (provinceWrapper) provinceWrapper.hidden = provinces.length === 0;
        province.disabled = provinces.length === 0;
        const placeholder = new Option('選択してください', '');
        province.add(placeholder);
        provinces.forEach(([value, label]) => {
          const item = new Option(label, value);
          if (selected && (selected === value || selected === label)) item.selected = true;
          province.add(item);
        });
        province.required = provinces.length > 0;
      };

      fill(province.dataset.default);
      country.addEventListener('change', () => fill(''));
    });
  }

  /* Forms that need a confirmation (address delete) */
  function initConfirmForms() {
    document.querySelectorAll('form[data-confirm]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        if (!window.confirm(form.dataset.confirm)) event.preventDefault();
      });
    });
  }

  /* Open a <details> when the URL hash matches (password recovery) */
  function initHashDetails() {
    document.querySelectorAll('details[data-open-on-hash]').forEach((details) => {
      if (window.location.hash === details.dataset.openOnHash) details.open = true;
    });
  }

  /* Product recommendations */
  function initRecommendations() {
    const container = document.querySelector('[data-recommendations]');
    if (!container || !container.dataset.url || !('fetch' in window)) return;
    const load = () => {
      fetch(container.dataset.url)
        .then((response) => (response.ok ? response.text() : ''))
        .then((text) => {
          if (!text) return;
          const html = new DOMParser().parseFromString(text, 'text/html');
          const fresh = html.querySelector('[data-recommendations]');
          if (fresh && fresh.innerHTML.trim()) container.innerHTML = fresh.innerHTML;
        })
        .catch(() => {});
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      }, { rootMargin: '0px 0px 400px 0px' });
      observer.observe(container);
    } else {
      load();
    }
  }

  ready(() => {
    initMenu();
    initAutoSubmit();
    initQuantitySteppers();
    initGallery();
    initVariantSelect();
    initCart();
    initAddressForms();
    initConfirmForms();
    initHashDetails();
    initRecommendations();
  });
})();
