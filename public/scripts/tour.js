const TOUR_STORAGE_KEY = 'rdr_tour_done_v1';
const TOUR_START_DELAY_MS = 200;

function safeGetStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function safeSetStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        // Ignorar se storage estiver bloqueado
    }
}

function getTourSteps() {
    const elements = Array.from(document.querySelectorAll('[data-tour-step]'));
    return elements
        .map(el => ({
            el,
            step: parseInt(el.dataset.tourStep, 10),
            title: el.dataset.tourTitle || 'Dica',
            text: el.dataset.tourText || ''
        }))
        .filter(step => Number.isFinite(step.step))
        .sort((a, b) => a.step - b.step);
}

function buildTourUI() {
    const overlay = document.createElement('div');
    overlay.className = 'tour-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    const tooltip = document.createElement('div');
    tooltip.className = 'tour-tooltip';
    tooltip.setAttribute('role', 'dialog');
    tooltip.setAttribute('aria-live', 'polite');

    tooltip.innerHTML = `
        <div class="tour-step" id="tourStepLabel"></div>
        <div class="tour-title" id="tourTitle"></div>
        <div class="tour-text" id="tourText"></div>
        <div class="tour-actions">
            <button class="tour-btn tour-skip" type="button" id="tourSkip">Pular</button>
            <div class="tour-actions-right">
                <button class="tour-btn tour-prev" type="button" id="tourPrev">Anterior</button>
                <button class="tour-btn tour-next" type="button" id="tourNext">Proximo</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(tooltip);

    return { overlay, tooltip };
}

function positionTooltip(tooltip, target) {
    const rect = target.getBoundingClientRect();
    const padding = 12;

    const tooltipRect = tooltip.getBoundingClientRect();

    let top = rect.bottom + padding;
    if (top + tooltipRect.height > window.innerHeight - 8) {
        top = rect.top - tooltipRect.height - padding;
    }
    if (top < 8) top = 8;

    let left = rect.left;
    if (left + tooltipRect.width > window.innerWidth - 8) {
        left = window.innerWidth - tooltipRect.width - 8;
    }
    if (left < 8) left = 8;

    tooltip.style.top = `${Math.round(top)}px`;
    tooltip.style.left = `${Math.round(left)}px`;
}

function startTour() {
    if (safeGetStorage(TOUR_STORAGE_KEY) === '1') return;

    const steps = getTourSteps();
    if (steps.length === 0) return;

    const { overlay, tooltip } = buildTourUI();
    const stepLabel = tooltip.querySelector('#tourStepLabel');
    const titleEl = tooltip.querySelector('#tourTitle');
    const textEl = tooltip.querySelector('#tourText');
    const btnPrev = tooltip.querySelector('#tourPrev');
    const btnNext = tooltip.querySelector('#tourNext');
    const btnSkip = tooltip.querySelector('#tourSkip');

    let currentIndex = 0;
    let activeEl = null;

    function cleanup(markDone) {
        if (activeEl) activeEl.classList.remove('tour-highlight');
        overlay.remove();
        tooltip.remove();
        document.removeEventListener('keydown', handleKeydown);
        window.removeEventListener('resize', handleResize);
        if (markDone) safeSetStorage(TOUR_STORAGE_KEY, '1');
    }

    function handleResize() {
        const step = steps[currentIndex];
        if (step) positionTooltip(tooltip, step.el);
    }

    function handleKeydown(event) {
        if (event.key === 'Escape') {
            cleanup(true);
            return;
        }
        if (event.key === 'ArrowRight') {
            goNext();
        }
        if (event.key === 'ArrowLeft') {
            goPrev();
        }
    }

    function renderStep() {
        const step = steps[currentIndex];
        if (!step) return;

        if (activeEl) activeEl.classList.remove('tour-highlight');
        activeEl = step.el;
        activeEl.classList.add('tour-highlight');
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });

        stepLabel.textContent = `Passo ${currentIndex + 1} de ${steps.length}`;
        titleEl.textContent = step.title;
        textEl.textContent = step.text;

        btnPrev.disabled = currentIndex === 0;
        btnNext.textContent = currentIndex === steps.length - 1 ? 'Concluir' : 'Proximo';

        setTimeout(() => positionTooltip(tooltip, activeEl), 150);
    }

    function goNext() {
        if (currentIndex < steps.length - 1) {
            currentIndex += 1;
            renderStep();
        } else {
            cleanup(true);
        }
    }

    function goPrev() {
        if (currentIndex > 0) {
            currentIndex -= 1;
            renderStep();
        }
    }

    btnNext.addEventListener('click', goNext);
    btnPrev.addEventListener('click', goPrev);
    btnSkip.addEventListener('click', () => cleanup(true));
    overlay.addEventListener('click', () => cleanup(true));

    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('resize', handleResize);

    renderStep();
}

function startWhenReady() {
    if (safeGetStorage(TOUR_STORAGE_KEY) === '1') return;

    const realContent = document.getElementById('realContent');
    if (!realContent) {
        setTimeout(startTour, TOUR_START_DELAY_MS);
        return;
    }

    const isVisible = () => {
        const style = window.getComputedStyle(realContent);
        return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
    };

    if (isVisible()) {
        setTimeout(startTour, TOUR_START_DELAY_MS);
        return;
    }

    const observer = new MutationObserver(() => {
        if (isVisible()) {
            observer.disconnect();
            setTimeout(startTour, TOUR_START_DELAY_MS);
        }
    });

    observer.observe(realContent, { attributes: true, attributeFilter: ['style', 'class'] });

    setTimeout(() => {
        observer.disconnect();
        startTour();
    }, 4000);
}

document.addEventListener('DOMContentLoaded', startWhenReady);
