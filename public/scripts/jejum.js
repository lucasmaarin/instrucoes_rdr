import { database, ref, get } from './firebase-config.js';

// Funcao executada quando o DOM estiver completamente carregado
document.addEventListener('DOMContentLoaded', function () {
    inicializarPagina();
    setupMobileMenu();
});

// Funcao principal para inicializar a pagina
async function inicializarPagina() {
    try {
        // Carregar dados do Firebase
        await carregarDadosDoFirebase();
        await carregarTopicosOracao();

        // Esconder skeleton e mostrar conteudo real
        mostrarConteudo();

        // Configurar interacoes
        setupPrayerButton();
        addCardAnimations();
    } catch (erro) {
        console.error("Erro ao inicializar pagina:", erro);
        // Em caso de erro, ainda mostra o conteudo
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
        // Pequeno delay para a transicao
        setTimeout(() => {
            realContent.classList.add('show');
        }, 50);
    }
}

// Funcao para carregar dados do Firebase
async function carregarDadosDoFirebase() {
    try {
        const eventosRef = ref(database, 'jejum');
        const snapshot = await get(eventosRef);

        if (snapshot.exists()) {
            const dados = snapshot.val();

            const variaveis = {
                mes: dados.mes || "",
                primeiro_dia: dados.primeiro_dia + `/${dados.mes || ""}` || "",
                segundo_dia: dados.segundo_dia + `/${dados.mes || ""}` || "",
                ultimo_dia: dados.ultimo_dia + `/${dados.mes || ""}` || "",
                diaSemanaInicio: dados.dia_semana_i || "",
                diaSemanFim: dados.dia_semana_f || "",
                horasJovens1: dados.horas_jovens_1 || "",
                horasJovens2: dados.horas_jovens_2 || "",
                horasAdultos1: dados.horas_adultos_1 || "",
                horasAdultos2: dados.horas_adultos_2 || ""
            };

            populateDateFields(variaveis);
            return variaveis;
        } else {
            console.log("Nenhum dado encontrado no no 'jejum'");
            throw new Error("Dados nao encontrados");
        }
    } catch (erro) {
        console.error("Erro ao carregar variaveis:", erro);
        throw erro;
    }
}

// Funcao para preencher os elementos na pagina com os dados carregados
function populateDateFields(dados) {
    const dateFields = {
        "mes": dados.mes,
        "dataInicio": dados.primeiro_dia,
        "dataInicio2": dados.primeiro_dia,
        "dataInicio3": dados.primeiro_dia,
        "dataIntermediaria": dados.segundo_dia,
        "dataIntermediaria2": dados.segundo_dia,
        "dataFim": dados.ultimo_dia,
        "dataFim2": dados.ultimo_dia,
        "dataFim3": dados.ultimo_dia,
        "diaSemanaInicio": dados.diaSemanaInicio,
        "diaSemanFim": dados.diaSemanFim,
        "horasJovens1": dados.horasJovens1,
        "horasJovens2": dados.horasJovens2,
        "horasAdultos1": dados.horasAdultos1,
        "horasAdultos2": dados.horasAdultos2
    };

    for (const [id, value] of Object.entries(dateFields)) {
        const element = document.getElementById(id);
        if (element) {
            if (element.tagName === 'SELECT') {
                element.value = value;
            } else {
                element.textContent = value;
            }
        }
    }
}

// Funcao para carregar topicos de oracao do Firebase
async function carregarTopicosOracao() {
    try {
        const topicosRef = ref(database, 'topicos_jejum');
        const snapshot = await get(topicosRef);

        const prayerGrid = document.getElementById('prayerGrid');

        if (snapshot.exists()) {
            const topicos = [];
            snapshot.forEach((child) => {
                topicos.push(child.val());
            });

            prayerGrid.innerHTML = topicos.map(topico => `
                <div class="prayer-item">
                    <i class="fas ${topico.icone}"></i>
                    <span>${topico.texto}</span>
                </div>
            `).join('');
        } else {
            // Topicos padrao caso nao existam no Firebase
            prayerGrid.innerHTML = `
                <div class="prayer-item">
                    <i class="fas fa-home"></i>
                    <span>Sua familia</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-unlock"></i>
                    <span>Libertacao de pecados</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-book"></i>
                    <span>Constancia devocional</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-brain"></i>
                    <span>Sabedoria para tomar decisoes</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-users"></i>
                    <span>Por aqueles que voce conhece que nao aceitaram Jesus</span>
                </div>
                <div class="prayer-item">
                    <i class="fas fa-heart"></i>
                    <span>Livre</span>
                </div>
            `;
        }

        // Adicionar evento de clique aos itens
        setupPrayerItemClick();
    } catch (erro) {
        console.error("Erro ao carregar topicos:", erro);
    }
}

// Funcao para configurar botao de topicos de oracao
function setupPrayerButton() {
    const showPrayer = document.getElementById("showPrayer");
    const prayerTopics = document.getElementById("prayerTopics");
    const buttonText = document.getElementById("buttonText");
    const buttonIcon = document.getElementById("buttonIcon");

    if (!showPrayer) return;

    showPrayer.addEventListener("click", function () {
        const isVisible = prayerTopics.style.display === "block";

        prayerTopics.style.display = isVisible ? "none" : "block";
        buttonText.textContent = isVisible ? "Ver Topicos de Oracao" : "Esconder Topicos de Oracao";
        buttonIcon.className = isVisible ? "fas fa-chevron-down" : "fas fa-chevron-up";

        if (!isVisible) {
            prayerTopics.classList.add("fade-in");
            setTimeout(() => {
                prayerTopics.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }
    });
}

// Funcao para adicionar animacoes aos cards
function addCardAnimations() {
    const cards = document.querySelectorAll('#realContent .card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    cards.forEach(card => {
        observer.observe(card);
    });
}

// Funcao para configurar clique nos itens de oracao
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

// Funcao para configurar menu mobile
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
