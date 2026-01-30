import { database, ref, get } from './firebase-config.js';

// Funcao executada quando o DOM estiver completamente carregado
document.addEventListener('DOMContentLoaded', function () {
    inicializarPagina();
    setupMobileMenu();
});

// Funcao principal para inicializar a pagina
async function inicializarPagina() {
    try {
        await carregarPeriodoOracao();
        await carregarSugestoesOracao();

        // Esconder skeleton e mostrar conteudo real
        mostrarConteudo();

        // Configurar interacoes
        setupPrayerButton();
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

// Carregar periodo de oracao
async function carregarPeriodoOracao() {
    try {
        const oracaoRef = ref(database, 'oracao');
        const snapshot = await get(oracaoRef);

        if (snapshot.exists()) {
            const dados = snapshot.val();

            if (dados.data_inicio) {
                const dataInicio = new Date(dados.data_inicio);
                document.getElementById('dataInicio').textContent = dataInicio.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            }

            if (dados.data_fim) {
                const dataFim = new Date(dados.data_fim);
                document.getElementById('dataFim').textContent = dataFim.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            }
        }
    } catch (erro) {
        console.error("Erro ao carregar periodo:", erro);
    }
}

// Carregar sugestoes de oracao do Firebase
async function carregarSugestoesOracao() {
    try {
        const sugestoesRef = ref(database, 'sugestoes_oracao');
        const snapshot = await get(sugestoesRef);

        const prayerGrid = document.getElementById('prayerGrid');

        if (snapshot.exists()) {
            const sugestoes = [];
            snapshot.forEach((child) => {
                sugestoes.push(child.val());
            });

            prayerGrid.innerHTML = sugestoes.map(sugestao => `
                <div class="prayer-item">
                    <i class="fas ${sugestao.icone}"></i>
                    <span>${sugestao.texto}</span>
                </div>
            `).join('');
        } else {
            // Sugestoes padrao
            prayerGrid.innerHTML = `
                <div class="prayer-item">
                    <i class="fas fa-home"></i>
                    <span>Sua familia</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-heart"></i>
                    <span>Agradecimento</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-hands-helping"></i>
                    <span>Pedidos pessoais</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-church"></i>
                    <span>Sua igreja</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-users"></i>
                    <span>Amigos e conhecidos</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-globe-americas"></i>
                    <span>Situacoes no mundo</span>
                </div>
            `;
        }

        setupPrayerItemClick();
    } catch (erro) {
        console.error("Erro ao carregar sugestoes:", erro);
    }
}

function setupPrayerButton() {
    const showPrayer = document.getElementById("showPrayer");
    const prayerTopics = document.getElementById("prayerTopics");
    const buttonText = document.getElementById("buttonText");
    const buttonIcon = document.getElementById("buttonIcon");

    if (!showPrayer) return;

    showPrayer.addEventListener("click", function () {
        const isVisible = prayerTopics.style.display === "block";

        prayerTopics.style.display = isVisible ? "none" : "block";
        buttonText.textContent = isVisible ? "Ver Sugestoes de Oracao" : "Ocultar Sugestoes de Oracao";
        buttonIcon.className = isVisible ? "fas fa-chevron-down" : "fas fa-chevron-up";

        if (!isVisible) {
            prayerTopics.classList.add("fade-in");
        }
    });
}

function setupPrayerItemClick() {
    const prayerItems = document.querySelectorAll('.prayer-item');

    prayerItems.forEach(item => {
        item.addEventListener('click', function () {
            this.style.backgroundColor = 'var(--primary-dark)';
            this.style.color = 'white';

            setTimeout(() => {
                this.style.backgroundColor = '';
                this.style.color = '';
            }, 300);
        });
    });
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
