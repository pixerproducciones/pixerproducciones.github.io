/**
 * PIXER Producciones — UX Mobile-First, Navegación Adaptativa y Enrutamiento por Nicho
 */

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

const PIXER_CONFIG = {
  whatsappNumber: '5493516821985',
  phoneDisplay: '+54 9 351 682-1985',
  phoneTel: '+5493516821985'
};

function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${PIXER_CONFIG.whatsappNumber}?text=${encoded}`;
}

/* ==========================================================================
   1. NAVEGACIÓN HORIZONTAL ADAPTATIVA (1 FILA EN PC / MENÚ POPOVER EN CELULAR)
   ========================================================================== */
const siteHeader = document.querySelector('.site-header');
const siteHeaderInner = document.querySelector('.site-header__inner');
const siteMenu = document.getElementById('site-menu');

if (siteHeader && siteHeaderInner && siteMenu) {
  let lastCollapsedHeaderWidth = 0;

  const syncHeaderLayout = () => {
    const currentlyWide = siteHeader.classList.contains('is-wide');
    const currentWidth = siteHeaderInner.clientWidth;

    if (!currentlyWide && currentWidth <= lastCollapsedHeaderWidth && lastCollapsedHeaderWidth !== 0) {
      return;
    }

    const wasOpen = !currentlyWide && siteMenu.matches(':popover-open');

    siteHeader.classList.add('is-measuring', 'is-wide');
    siteMenu.removeAttribute('popover');

    const fitsInline = siteHeaderInner.scrollWidth <= siteHeaderInner.clientWidth;

    if (fitsInline) {
      lastCollapsedHeaderWidth = 0;
    } else {
      siteHeader.classList.remove('is-wide');
      siteMenu.setAttribute('popover', 'auto');
      lastCollapsedHeaderWidth = currentWidth;
      if (wasOpen) {
        try {
          siteMenu.showPopover();
        } catch {
          // Ignorar si aún no está listo
        }
      }
    }

    requestAnimationFrame(() => {
      siteHeader.classList.remove('is-measuring');
    });
  };

  const navResizeObserver = new ResizeObserver(() => {
    syncHeaderLayout();
  });
  navResizeObserver.observe(siteHeaderInner);
  navResizeObserver.observe(siteMenu);
  syncHeaderLayout();

  for (const navLink of siteMenu.querySelectorAll('a')) {
    navLink.addEventListener('click', () => {
      if (!siteHeader.classList.contains('is-wide') && siteMenu.matches(':popover-open')) {
        siteMenu.hidePopover();
      }
    });
  }
}

/* ==========================================================================
   2. REDIRECCIÓN COMPATIBLE PARA ?modulo= HACIA SU PÁGINA EXCLUSIVA
   ========================================================================== */
const urlParams = new URLSearchParams(window.location.search);
const requestedModule = urlParams.get('modulo');
const exclusivePageMap = {
  '15-anos': '15-anos.html',
  'bodas': 'bodas.html',
  'egresados': 'egresados.html',
  'modelaje': 'modelaje.html',
  'infantil': 'infantil.html',
  'bautismos': 'bautismos.html'
};
if (requestedModule && exclusivePageMap[requestedModule]) {
  window.location.replace(exclusivePageMap[requestedModule]);
}

/* ==========================================================================
   3. MINI FORMULARIO DE WHATSAPP (ADAPTADO A COMPU Y CELULAR)
   ========================================================================== */
const waCustomInput = document.getElementById('wa-custom-input');
const waPanel = document.getElementById('wa-interactive-panel');
const waFabToggle = document.getElementById('wa-fab-toggle');
const waPanelClose = document.getElementById('wa-panel-close');
const waMiniForm = document.getElementById('wa-mini-form');

function toggleWaPanel(forceState) {
  if (!waPanel || !waFabToggle) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : waPanel.hidden;
  waPanel.hidden = !shouldOpen;
  waFabToggle.setAttribute('aria-expanded', String(shouldOpen));
}

function setWaPresetMessage(text, { openCard = false } = {}) {
  if (waCustomInput && text) {
    waCustomInput.value = text;
  }
  if (openCard) {
    toggleWaPanel(true);
    waCustomInput?.focus();
  }
}

// En celular inicia contraído en una pastilla discreta para dejar todo el protagonismo al contenido
if (waPanel && waFabToggle && window.matchMedia('(max-width: 768px)').matches) {
  toggleWaPanel(false);
}

waFabToggle?.addEventListener('click', () => toggleWaPanel());
waPanelClose?.addEventListener('click', () => toggleWaPanel(false));

for (const btn of document.querySelectorAll('.js-open-wa-widget')) {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.waPreset || 'Hola, necesito asesoramiento para un evento';
    setWaPresetMessage(preset, { openCard: true });
  });
}

waMiniForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const msg = waCustomInput?.value || 'Hola, necesito asesoramiento para un evento';
  window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
});

/* ==========================================================================
   4. MODAL NATIVO <dialog> PARA AGENDAR REUNIÓN O LLAMADA
   ========================================================================== */
const meetingDialog = document.getElementById('meeting-dialog');
const meetingForm = document.getElementById('meeting-form');
const eventTypeSelect = document.getElementById('event-type');

for (const trigger of document.querySelectorAll('.js-open-meeting-modal')) {
  trigger.addEventListener('click', () => {
    const ctx = trigger.dataset.context || '';
    if (eventTypeSelect) {
      if (ctx.includes('15')) eventTypeSelect.value = '15 Años';
      else if (ctx.includes('Boda')) eventTypeSelect.value = 'Boda / Casamiento';
      else if (ctx.includes('Egresados')) eventTypeSelect.value = 'Egresados / Recibidas (Secundario o Universitario)';
      else if (ctx.includes('Book') || ctx.includes('Modelaje')) eventTypeSelect.value = 'Book de Modelaje / Personal';
      else if (ctx.includes('Infantil')) eventTypeSelect.value = 'Infantil / Cumpleaños';
      else if (ctx.includes('Bautismo')) eventTypeSelect.value = 'Bautismo / Comunión';
      else if (ctx.includes('Deportiva')) eventTypeSelect.value = 'Fotografía Deportiva';
    }
    meetingDialog?.showModal();
  });
}

meetingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(meetingForm);
  const name = formData.get('name') || '';
  const eventType = formData.get('eventType') || '';
  const city = formData.get('city') || 'Consultar fecha';
  const pref = formData.get('pref') || 'Llamada por WhatsApp';

  const message =
    `Hola Pixer! Soy ${name}. ` +
    `Quiero coordinar una ${pref} para pedir asesoramiento sobre ${eventType} (${city}).`;

  meetingDialog?.close('confirm');
  window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
});

/* ==========================================================================
   5. VISOR LIGHTBOX NATIVO <dialog>
   ========================================================================== */
const lightboxDialog = document.getElementById('lightbox-dialog');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');

for (const photoTrigger of document.querySelectorAll('.js-open-lightbox')) {
  photoTrigger.addEventListener('click', () => {
    const src = photoTrigger.dataset.src;
    const caption = photoTrigger.dataset.caption || '';
    const innerImg = photoTrigger.querySelector('img');
    if (lightboxImg && src) {
      lightboxImg.src = src;
      lightboxImg.alt = innerImg?.alt || caption;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = caption;
    }
    lightboxDialog?.showModal();
  });
}

for (const dlg of [meetingDialog, lightboxDialog]) {
  dlg?.addEventListener('click', (event) => {
    if (event.target === dlg) {
      dlg.close('backdrop');
    }
  });
}

/* ==========================================================================
   6. META PIXEL — TRACKING POR NICHO, PERSISTENCIA UTM Y CONVERSIONES
   ========================================================================== */
(function initPixerMetaTracking() {
  const track = (eventName, params = {}, isCustom = false) => {
    if (typeof window.fbq !== 'function') return;
    window.fbq(isCustom ? 'trackCustom' : 'track', eventName, params);
  };

  // 1. Capturar y persistir UTMs en la sesión para no perder atribución entre páginas
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const currentParams = new URLSearchParams(window.location.search);
  let storedUtms = {};
  try {
    storedUtms = JSON.parse(sessionStorage.getItem('pixer_utms') || '{}');
  } catch {
    storedUtms = {};
  }
  let utmUpdated = false;

  for (const key of utmKeys) {
    const val = currentParams.get(key);
    if (val) {
      storedUtms[key] = val;
      utmUpdated = true;
    }
  }
  if (utmUpdated) {
    try {
      sessionStorage.setItem('pixer_utms', JSON.stringify(storedUtms));
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }

  // 2. Detectar el nicho actual según la URL
  const path = window.location.pathname.toLowerCase();
  const nicheRegistry = [
    { match: 'bodas.html', id: 'pixer-bodas', category: 'Bodas', name: 'Fotografía y Video de Bodas' },
    { match: '15-anos.html', id: 'pixer-15-anos', category: '15 Años', name: 'Fotografía y Video de 15 Años' },
    { match: 'egresados.html', id: 'pixer-egresados', category: 'Egresos y Recibidas', name: 'Egresos y Recibidas' },
    { match: 'modelaje.html', id: 'pixer-modelaje', category: 'Modelaje y Books', name: 'Modelaje y Books' },
    { match: 'infantil.html', id: 'pixer-infantil', category: 'Infantil', name: 'Infantil y Cumpleaños' },
    { match: 'bautismos.html', id: 'pixer-bautismos', category: 'Bautismos y Comunión', name: 'Bautismos y Comunión' },
    { match: 'fotografia-deportiva.html', id: 'pixer-deportiva', category: 'Fotografía Deportiva', name: 'Fotografía Deportiva' }
  ];

  const activeNiche = nicheRegistry.find((item) => path.includes(item.match)) || {
    id: 'pixer-home',
    category: 'General',
    name: 'PIXER Producciones Inicio'
  };

  // 3. Disparar ViewContent automático en las páginas exclusivas de nicho
  if (activeNiche.id !== 'pixer-home') {
    track('ViewContent', {
      content_ids: [activeNiche.id],
      content_name: activeNiche.name,
      content_category: activeNiche.category,
      content_type: 'product_group',
      ...storedUtms
    });
  }

  // 4. Evento Contact al enviar el mini-formulario de WhatsApp (#wa-mini-form)
  const waFormEl = document.getElementById('wa-mini-form');
  const waInputEl = document.getElementById('wa-custom-input');
  waFormEl?.addEventListener('submit', () => {
    const presetText = (waInputEl?.value || '').slice(0, 120);
    track('Contact', {
      content_category: activeNiche.category,
      contact_channel: 'whatsapp_widget_form',
      message_preview: presetText,
      ...storedUtms
    });
  });

  // 5. Evento Contact en enlaces directos wa.me y llamadas tel:
  for (const link of document.querySelectorAll('a[href*="wa.me/"], a[href^="tel:"]')) {
    link.addEventListener('click', () => {
      const isTel = link.getAttribute('href')?.startsWith('tel:');
      track('Contact', {
        content_category: activeNiche.category,
        contact_channel: isTel ? 'phone_call' : 'whatsapp_direct_link',
        ...storedUtms
      });
    });
  }

  // 6. Eventos Schedule + Contact al confirmar llamada de 10 minutos (#meeting-form)
  const meetingFormEl = document.getElementById('meeting-form');
  meetingFormEl?.addEventListener('submit', () => {
    const fd = new FormData(meetingFormEl);
    const selectedService = String(fd.get('eventType') || activeNiche.category);
    const modality = String(fd.get('pref') || 'Llamada por WhatsApp');
    track('Schedule', {
      content_category: selectedService,
      preferred_modality: modality,
      ...storedUtms
    });
    track('Contact', {
      content_category: selectedService,
      contact_channel: 'meeting_10min_whatsapp',
      ...storedUtms
    });
  });

  // 7. Evento personalizado GalleryHighIntent (3+ fotos vistas en Lightbox)
  let viewedPhotosCount = 0;
  let highIntentFired = false;
  for (const trigger of document.querySelectorAll('.js-open-lightbox')) {
    trigger.addEventListener('click', () => {
      viewedPhotosCount += 1;
      if (!highIntentFired && viewedPhotosCount >= 3) {
        highIntentFired = true;
        track('GalleryHighIntent', {
          content_category: activeNiche.category,
          photos_viewed: viewedPhotosCount,
          ...storedUtms
        }, true);
      }
    });
  }
})();
