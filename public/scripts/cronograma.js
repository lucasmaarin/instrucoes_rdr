import { database, ref, get } from './firebase-config.js';

// Variaveis globais - usa data atual automaticamente
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let eventos = [];

// Nome dos meses
const monthNames = [
    "Janeiro", "Fevereiro", "Marco", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

// Nome dos dias da semana
const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];

function parseIsoDateToLocal(isoDate) {
    if (!isoDate) return null;
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const [year, month, day] = parts;
    return new Date(year, month - 1, day);
}

// Inicializar o calendario
document.addEventListener('DOMContentLoaded', function () {
    inicializarPagina();
    setupMobileMenu();
});

// Funcao principal para inicializar a pagina
async function inicializarPagina() {
    try {
        await carregarEventos();

        // Gerar calendarios
        generateGridCalendar(currentMonth, currentYear);
        generateVerticalCalendar(currentMonth, currentYear);
        updateMonthYearDisplay();

        // Configurar navegacao
        document.getElementById('prev-month').addEventListener('click', function () {
            navigateMonth(-1);
        });

        document.getElementById('next-month').addEventListener('click', function () {
            navigateMonth(1);
        });

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);

        // Esconder skeleton e mostrar conteudo real
        mostrarConteudo();
    } catch (erro) {
        console.error("Erro ao inicializar pagina:", erro);
        mostrarConteudo();
    }
}

// Funcao para mostrar conteudo real e esconder skeleton
function mostrarConteudo() {
    const skeletonContainer = document.getElementById('skeletonContainer');
    const realContent = document.getElementById('realContent');

    if (skeletonContainer) {
        skeletonContainer.style.display = 'none';
    }

    if (realContent) {
        realContent.style.display = 'block';
        setTimeout(() => {
            realContent.classList.add('show');
        }, 50);
    }
}

// Carregar eventos do Firebase
async function carregarEventos() {
    try {
        const eventosRef = ref(database, 'eventos');
        const snapshot = await get(eventosRef);

        eventos = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                const evento = child.val();
                const data = parseIsoDateToLocal(evento.data);
                eventos.push({
                    id: child.key,
                    data: data,
                    dia: data ? data.getDate() : null,
                    mes: data ? data.getMonth() : null,
                    ano: data ? data.getFullYear() : null,
                    titulo: evento.titulo,
                    tipo: evento.tipo
                });
            });
        }
    } catch (error) {
        console.error("Erro ao carregar eventos:", error);
    }
}

function checkScreenSize() {
    const isMobile = window.innerWidth <= 767;
    const calendarGrid = document.querySelector('#realContent .calendar-grid');
    const calendarDays = document.querySelector('#realContent .calendar-days');

    if (calendarGrid) calendarGrid.style.display = isMobile ? 'none' : 'block';
    if (calendarDays) calendarDays.style.display = isMobile ? 'block' : 'none';
}

function navigateMonth(direction) {
    currentMonth += direction;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    generateGridCalendar(currentMonth, currentYear);
    generateVerticalCalendar(currentMonth, currentYear);
    updateMonthYearDisplay();
}

function updateMonthYearDisplay() {
    const display = document.getElementById('month-year-display');
    if (display) {
        display.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    }
}

// Funcao para gerar o calendario em formato de tabela (desktop)
function generateGridCalendar(month, year) {
    const calendarBody = document.getElementById('calendar-body');
    if (!calendarBody) return;

    calendarBody.innerHTML = '';

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    let startingDay = firstDay.getDay();
    const today = new Date();

    let date = 1;

    for (let i = 0; i < 6; i++) {
        if (date <= daysInMonth) {
            const row = document.createElement('tr');

            for (let j = 0; j < 7; j++) {
                const cell = document.createElement('td');

                if (i === 0 && j < startingDay) {
                    cell.innerHTML = '';
                } else if (date > daysInMonth) {
                    cell.innerHTML = '';
                } else {
                    const dateDiv = document.createElement('div');
                    dateDiv.className = 'date-number';
                    dateDiv.textContent = date;

                    // Destacar dia atual
                    if (date === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                        cell.classList.add('today');
                        dateDiv.style.backgroundColor = 'var(--primary-color)';
                        dateDiv.style.color = 'white';
                        dateDiv.style.borderRadius = '50%';
                        dateDiv.style.width = '28px';
                        dateDiv.style.height = '28px';
                        dateDiv.style.display = 'flex';
                        dateDiv.style.alignItems = 'center';
                        dateDiv.style.justifyContent = 'center';
                        dateDiv.style.marginLeft = 'auto';
                    }

                    cell.appendChild(dateDiv);

                    const dayEvents = getEventsForDate(date, month, year);
                    if (dayEvents && dayEvents.length > 0) {
                        dayEvents.forEach(event => {
                            const eventDiv = document.createElement('div');
                            eventDiv.className = `event ${event.tipo}`;
                            eventDiv.textContent = event.titulo;
                            cell.appendChild(eventDiv);
                        });
                    }

                    date++;
                }

                row.appendChild(cell);
            }

            calendarBody.appendChild(row);
        }
    }
}

// Funcao para gerar o calendario em formato vertical (mobile)
function generateVerticalCalendar(month, year) {
    const calendarDays = document.getElementById('calendar-days');
    if (!calendarDays) return;

    calendarDays.innerHTML = '';

    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const today = new Date();

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();
        const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

        const dayRow = document.createElement('div');
        dayRow.className = 'day-row';
        if (isToday) {
            dayRow.style.borderColor = 'var(--primary-color)';
            dayRow.style.borderWidth = '2px';
        }

        const dayLabel = document.createElement('div');
        dayLabel.className = 'day-label';
        dayLabel.innerHTML = `${weekDays[dayOfWeek]}<span class="day-number" ${isToday ? 'style="background-color: var(--primary-dark);"' : ''}>${day}</span>`;
        dayRow.appendChild(dayLabel);

        const dayContent = document.createElement('div');
        dayContent.className = 'day-content';

        const dayEvents = getEventsForDate(day, month, year);
        if (dayEvents && dayEvents.length > 0) {
            dayEvents.forEach(event => {
                const eventDiv = document.createElement('div');
                eventDiv.className = `event ${event.tipo}`;
                eventDiv.textContent = event.titulo;
                dayContent.appendChild(eventDiv);
            });
        }

        dayRow.appendChild(dayContent);
        calendarDays.appendChild(dayRow);
    }
}

function getEventsForDate(day, month, year) {
    return eventos.filter(e =>
        e.dia === day &&
        e.mes === month &&
        e.ano === year
    );
}

function setupMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    const overlay = document.getElementById('overlay');

    if (!menuToggle) return;

    menuToggle.addEventListener('click', function () {
        menuToggle.classList.toggle('active');
        mainNav.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.style.overflow = mainNav.classList.contains('active') ? 'hidden' : '';
    });

    overlay.addEventListener('click', function () {
        menuToggle.classList.remove('active');
        mainNav.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    });

    const navLinks = mainNav.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            menuToggle.classList.remove('active');
            mainNav.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 768 && mainNav.classList.contains('active')) {
            menuToggle.classList.remove('active');
            mainNav.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}
