/**
 * PIXER Producciones — Navegación Horizontal Adaptativa, Portfolio Integrado y Mini WhatsApp
 */

// Polyfill condicional obligatorio si el navegador aún no soporta Popover API nativa
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

const PIXER_CONFIG = {
  whatsappNumber: '5493512712104',
  phoneDisplay: '+54 9 3512 71-2104',
  phoneTel: '+5493512712104'
};

function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${PIXER_CONFIG.whatsappNumber}?text=${encoded}`;
}

/* ==========================================================================
   0. NAVEGACIÓN HORIZONTAL ADAPTATIVA (UNA SOLA FILA EN ESCRITORIO / POPOVER EN MÓVIL)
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

  // Cerrar el menú móvil al tocar cualquier enlace interno
  for (const navLink of siteMenu.querySelectorAll('a')) {
    navLink.addEventListener('click', () => {
      if (!siteHeader.classList.contains('is-wide') && siteMenu.matches(':popover-open')) {
        siteMenu.hidePopover();
      }
    });
  }
}

/* ==========================================================================
   1. SISTEMA DE CATEGORÍAS INTEGRADO EN PORTFOLIO Y SERVICIOS
   ========================================================================== */
const tabs = Array.from(document.querySelectorAll('[role="tab"]:not(.is-staged-hidden)'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]:not(.is-staged-hidden)'));
const categorySquares = Array.from(document.querySelectorAll('.category-square:not(.is-staged-hidden)'));
const waCustomInput = document.getElementById('wa-custom-input');
const waPanel = document.getElementById('wa-interactive-panel');
const waFabToggle = document.getElementById('wa-fab-toggle');

function setWaPresetMessage(text, { openCard = false } = {}) {
  if (waCustomInput && text) {
    waCustomInput.value = text;
  }
  if (openCard && waPanel && waFabToggle) {
    waPanel.hidden = false;
    waFabToggle.setAttribute('aria-expanded', 'true');
    waCustomInput?.focus();
  }
}

function selectCategoryTab(targetTab, { scrollToModule = false, moveFocus = false } = {}) {
  if (!targetTab) return;
  const targetPanelId = targetTab.dataset.panel;

  for (const tab of tabs) {
    const isSelected = tab === targetTab;
    tab.setAttribute('aria-selected', String(isSelected));
    tab.toggleAttribute('focusgroupstart', isSelected);
  }

  for (const panel of panels) {
    const isSelected = panel.id === targetPanelId;
    if (isSelected) {
      panel.removeAttribute('hidden');
      panel.setAttribute('tabindex', '0');
    } else {
      panel.setAttribute('hidden', 'until-found');
      panel.removeAttribute('tabindex');
    }
  }

  for (const sq of categorySquares) {
    sq.classList.toggle('is-active', sq.dataset.targetTab === targetTab.id);
  }

  if (targetTab.dataset.waText) {
    setWaPresetMessage(targetTab.dataset.waText);
  }

  try {
    targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
  } catch {
    targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  if (moveFocus) {
    targetTab.focus();
  }

  if (scrollToModule) {
    const moduleContainer = document.getElementById('modulo-detalle-categoria');
    moduleContainer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    selectCategoryTab(tab);
  });

  tab.addEventListener('keydown', (event) => {
    const idx = tabs.indexOf(tab);
    let nextIdx = -1;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIdx = 0;
    if (event.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== -1) {
      event.preventDefault();
      selectCategoryTab(tabs[nextIdx], { moveFocus: true });
    }
  });
}

for (const panel of panels) {
  panel.addEventListener('beforematch', () => {
    const associatedTab = document.getElementById(panel.getAttribute('aria-labelledby'));
    if (associatedTab) {
      selectCategoryTab(associatedTab);
    }
  });
}

for (const square of categorySquares) {
  square.addEventListener('click', () => {
    const targetTab = document.getElementById(square.dataset.targetTab);
    selectCategoryTab(targetTab, { scrollToModule: true });
  });
}

for (const link of document.querySelectorAll('[data-jump-tab]')) {
  link.addEventListener('click', (event) => {
    const targetTab = document.getElementById(link.dataset.jumpTab);
    if (targetTab) {
      event.preventDefault();
      selectCategoryTab(targetTab, { scrollToModule: true });
    }
  });
}

// Soporte de parámetros URL para campañas de Google Ads (?modulo=15-anos, etc.)
const urlParams = new URLSearchParams(window.location.search);
const requestedModule = urlParams.get('modulo') || window.location.hash.replace('#', '');
const moduleMap = {
  '15-anos': 'tab-15',
  'bodas': 'tab-bodas',
  'egresados': 'tab-egresos',
  'modelaje': 'tab-modelaje',
  'infantil': 'tab-infantil',
  'bautismos': 'tab-bautismos'
};
if (requestedModule && moduleMap[requestedModule]) {
  const initialTab = document.getElementById(moduleMap[requestedModule]);
  if (initialTab) {
    selectCategoryTab(initialTab, { scrollToModule: true });
  }
}

/* ==========================================================================
   2. MINI FORMULARIO DE WHATSAPP (ADAPTADO A COMPU Y CELULAR)
   ========================================================================== */
const waPanelClose = document.getElementById('wa-panel-close');
const waMiniForm = document.getElementById('wa-mini-form');

function toggleWaPanel(forceState) {
  if (!waPanel || !waFabToggle) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : waPanel.hidden;
  waPanel.hidden = !shouldOpen;
  waFabToggle.setAttribute('aria-expanded', String(shouldOpen));
}

// En celular inicia compacto como botón para no tapar las fotos; en escritorio queda visible y discreto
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
   3. MODAL NATIVO <dialog> PARA AGENDAR REUNIÓN O LLAMADA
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
      else if (ctx.includes('presupuesto')) eventTypeSelect.value = 'Asesoramiento / Presupuesto';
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
   4. VISOR LIGHTBOX NATIVO <dialog>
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
