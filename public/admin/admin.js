import {
    database,
    auth,
    ref,
    get,
    set,
    push,
    remove,
    update,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from '../scripts/firebase-config.js';

// ============================================
// VARIAVEIS GLOBAIS
// ============================================
let currentUser = null;
let topicosJejum = [];
let sugestoesOracao = [];
let eventos = [];

// ============================================
// ELEMENTOS DOM
// ============================================
const loginContainer = document.getElementById('loginContainer');
const adminContainer = document.getElementById('adminContainer');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const userEmailSpan = document.getElementById('userEmail');

// Tabs
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Modals
const topicoModal = document.getElementById('topicoModal');
const eventoModal = document.getElementById('eventoModal');

function parseIsoDateToLocal(isoDate) {
    if (!isoDate) return null;
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const [year, month, day] = parts;
    return new Date(year, month - 1, day);
}

// ============================================
// AUTENTICACAO
// ============================================
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        showAdminPanel();
        loadAllData();
    } else {
        currentUser = null;
        showLoginForm();
    }
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        showAlert('loginAlert', 'Login realizado com sucesso!', 'success');
    } catch (error) {
        console.error('Erro no login:', error);
        let message = 'Erro ao fazer login.';
        if (error.code === 'auth/invalid-credential') {
            message = 'Email ou senha incorretos.';
        } else if (error.code === 'auth/too-many-requests') {
            message = 'Muitas tentativas. Tente novamente mais tarde.';
        }
        showAlert('loginAlert', message, 'danger');
    }
});

logoutBtn.addEventListener('click', async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error('Erro ao fazer logout:', error);
    }
});

function showLoginForm() {
    loginContainer.style.display = 'flex';
    adminContainer.style.display = 'none';
}

function showAdminPanel() {
    loginContainer.style.display = 'none';
    adminContainer.style.display = 'block';
    userEmailSpan.textContent = currentUser.email;
}

// ============================================
// TABS
// ============================================
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;

        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(`tab-${tabId}`).classList.add('active');
    });
});

// ============================================
// CARREGAR DADOS
// ============================================
async function loadAllData() {
    await Promise.all([
        loadJejumData(),
        loadTopicosJejum(),
        loadOracaoData(),
        loadSugestoesOracao(),
        loadEventos()
    ]);
}

// Jejum - Periodo
async function loadJejumData() {
    try {
        const snapshot = await get(ref(database, 'jejum'));
        if (snapshot.exists()) {
            const data = snapshot.val();
            document.getElementById('jejum_mes').value = data.mes || '04';
            document.getElementById('jejum_primeiro_dia').value = data.primeiro_dia || '';
            document.getElementById('jejum_segundo_dia').value = data.segundo_dia || '';
            document.getElementById('jejum_ultimo_dia').value = data.ultimo_dia || '';
            document.getElementById('jejum_dia_semana_i').value = data.dia_semana_i || 'Segunda';
            document.getElementById('jejum_dia_semana_f').value = data.dia_semana_f || 'Segunda';
            document.getElementById('jejum_horas_jovens_1').value = data.horas_jovens_1 || '';
            document.getElementById('jejum_horas_jovens_2').value = data.horas_jovens_2 || '';
            document.getElementById('jejum_horas_adultos_1').value = data.horas_adultos_1 || '';
            document.getElementById('jejum_horas_adultos_2').value = data.horas_adultos_2 || '';
        }
    } catch (error) {
        console.error('Erro ao carregar dados do jejum:', error);
    }
}

// Topicos de Oracao do Jejum
async function loadTopicosJejum() {
    try {
        const snapshot = await get(ref(database, 'topicos_jejum'));
        topicosJejum = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                topicosJejum.push({ id: child.key, ...child.val() });
            });
        }
        renderTopicosJejum();
    } catch (error) {
        console.error('Erro ao carregar topicos:', error);
    }
}

function renderTopicosJejum() {
    const list = document.getElementById('topicosJejumList');
    if (topicosJejum.length === 0) {
        list.innerHTML = '<p class="loading">Nenhum topico cadastrado. Clique em "Adicionar" para criar.</p>';
        return;
    }

    list.innerHTML = topicosJejum.map(topico => `
        <li>
            <div class="item-info">
                <i class="fas ${topico.icone}"></i>
                <span>${topico.texto}</span>
            </div>
            <div class="item-actions">
                <button class="btn btn-primary btn-sm" onclick="editTopicoJejum('${topico.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteTopicoJejum('${topico.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </li>
    `).join('');
}

// Oracao - Periodo
async function loadOracaoData() {
    try {
        const snapshot = await get(ref(database, 'oracao'));
        if (snapshot.exists()) {
            const data = snapshot.val();
            document.getElementById('oracao_data_inicio').value = data.data_inicio || '';
            document.getElementById('oracao_data_fim').value = data.data_fim || '';
        }
    } catch (error) {
        console.error('Erro ao carregar dados de oracao:', error);
    }
}

// Sugestoes de Oracao
async function loadSugestoesOracao() {
    try {
        const snapshot = await get(ref(database, 'sugestoes_oracao'));
        sugestoesOracao = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                sugestoesOracao.push({ id: child.key, ...child.val() });
            });
        }
        renderSugestoesOracao();
    } catch (error) {
        console.error('Erro ao carregar sugestoes:', error);
    }
}

function renderSugestoesOracao() {
    const list = document.getElementById('sugestoesOracaoList');
    if (sugestoesOracao.length === 0) {
        list.innerHTML = '<p class="loading">Nenhuma sugestao cadastrada. Clique em "Adicionar" para criar.</p>';
        return;
    }

    list.innerHTML = sugestoesOracao.map(sugestao => `
        <li>
            <div class="item-info">
                <i class="fas ${sugestao.icone}"></i>
                <span>${sugestao.texto}</span>
            </div>
            <div class="item-actions">
                <button class="btn btn-primary btn-sm" onclick="editSugestaoOracao('${sugestao.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteSugestaoOracao('${sugestao.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </li>
    `).join('');
}

// Eventos
async function loadEventos() {
    try {
        const snapshot = await get(ref(database, 'eventos'));
        eventos = [];
        if (snapshot.exists()) {
            snapshot.forEach((child) => {
                eventos.push({ id: child.key, ...child.val() });
            });
        }
        renderEventos();
    } catch (error) {
        console.error('Erro ao carregar eventos:', error);
    }
}

function renderEventos() {
    const container = document.getElementById('eventosList');
    const filtroMes = document.getElementById('filtroMes').value;
    const filtroAno = parseInt(document.getElementById('filtroAno').value);

    let eventosFiltered = eventos;

    if (filtroMes !== '') {
        eventosFiltered = eventos.filter(e => {
            const date = parseIsoDateToLocal(e.data);
            return date && date.getMonth() === parseInt(filtroMes) && date.getFullYear() === filtroAno;
        });
    }

    // Ordenar por data
    eventosFiltered.sort((a, b) => {
        const dateA = parseIsoDateToLocal(a.data);
        const dateB = parseIsoDateToLocal(b.data);
        return (dateA ? dateA.getTime() : 0) - (dateB ? dateB.getTime() : 0);
    });

    if (eventosFiltered.length === 0) {
        container.innerHTML = '<p class="loading">Nenhum evento encontrado.</p>';
        return;
    }

    container.innerHTML = eventosFiltered.map(evento => {
        const date = parseIsoDateToLocal(evento.data);
        const dateStr = date ? date.toLocaleDateString('pt-BR') : '';
        return `
            <div class="event-item">
                <span class="event-date">${dateStr}</span>
                <span class="event-title">${evento.titulo}</span>
                <span class="event-type ${evento.tipo}">${evento.tipo}</span>
                <div class="item-actions">
                    <button class="btn btn-primary btn-sm" onclick="editEvento('${evento.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteEvento('${evento.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// FORMULARIOS
// ============================================

// Jejum Periodo
document.getElementById('jejumPeriodoForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        mes: document.getElementById('jejum_mes').value,
        primeiro_dia: document.getElementById('jejum_primeiro_dia').value,
        segundo_dia: document.getElementById('jejum_segundo_dia').value,
        ultimo_dia: document.getElementById('jejum_ultimo_dia').value,
        dia_semana_i: document.getElementById('jejum_dia_semana_i').value,
        dia_semana_f: document.getElementById('jejum_dia_semana_f').value,
        horas_jovens_1: document.getElementById('jejum_horas_jovens_1').value,
        horas_jovens_2: document.getElementById('jejum_horas_jovens_2').value,
        horas_adultos_1: document.getElementById('jejum_horas_adultos_1').value,
        horas_adultos_2: document.getElementById('jejum_horas_adultos_2').value
    };

    try {
        await set(ref(database, 'jejum'), data);
        showAlert('adminAlert', 'Periodo do jejum salvo com sucesso!', 'success');
    } catch (error) {
        console.error('Erro ao salvar:', error);
        showAlert('adminAlert', 'Erro ao salvar periodo.', 'danger');
    }
});

// Oracao Periodo
document.getElementById('oracaoPeriodoForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        data_inicio: document.getElementById('oracao_data_inicio').value,
        data_fim: document.getElementById('oracao_data_fim').value
    };

    try {
        await set(ref(database, 'oracao'), data);
        showAlert('adminAlert', 'Periodo de oracao salvo com sucesso!', 'success');
    } catch (error) {
        console.error('Erro ao salvar:', error);
        showAlert('adminAlert', 'Erro ao salvar periodo.', 'danger');
    }
});

// ============================================
// MODALS - TOPICOS
// ============================================
document.getElementById('addTopicoJejumBtn').addEventListener('click', () => {
    openTopicoModal('jejum');
});

document.getElementById('addSugestaoOracaoBtn').addEventListener('click', () => {
    openTopicoModal('oracao');
});

document.getElementById('closeTopicoModal').addEventListener('click', closeTopicoModal);

topicoModal.addEventListener('click', (e) => {
    if (e.target === topicoModal) closeTopicoModal();
});

function openTopicoModal(type, topico = null) {
    document.getElementById('topicoType').value = type;
    document.getElementById('topicoId').value = topico ? topico.id : '';
    document.getElementById('topicoTexto').value = topico ? topico.texto : '';
    document.getElementById('topicoIcone').value = topico ? topico.icone : 'fa-home';

    const title = type === 'jejum' ? 'Topico de Oracao do Jejum' : 'Sugestao de Oracao';
    document.getElementById('topicoModalTitle').textContent = topico ? `Editar ${title}` : `Adicionar ${title}`;

    // Selecionar icone
    document.querySelectorAll('#iconSelect .icon-option').forEach(opt => {
        opt.classList.remove('selected');
        if (opt.dataset.icon === (topico ? topico.icone : 'fa-home')) {
            opt.classList.add('selected');
        }
    });

    topicoModal.classList.add('active');
}

function closeTopicoModal() {
    topicoModal.classList.remove('active');
}

// Selecao de icone
document.querySelectorAll('#iconSelect .icon-option').forEach(opt => {
    opt.addEventListener('click', () => {
        document.querySelectorAll('#iconSelect .icon-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        document.getElementById('topicoIcone').value = opt.dataset.icon;
    });
});

// Salvar topico
document.getElementById('topicoForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const type = document.getElementById('topicoType').value;
    const id = document.getElementById('topicoId').value;
    const texto = document.getElementById('topicoTexto').value;
    const icone = document.getElementById('topicoIcone').value;

    const path = type === 'jejum' ? 'topicos_jejum' : 'sugestoes_oracao';

    try {
        if (id) {
            await update(ref(database, `${path}/${id}`), { texto, icone });
        } else {
            await push(ref(database, path), { texto, icone });
        }

        closeTopicoModal();
        showAlert('adminAlert', 'Salvo com sucesso!', 'success');

        if (type === 'jejum') {
            await loadTopicosJejum();
        } else {
            await loadSugestoesOracao();
        }
    } catch (error) {
        console.error('Erro ao salvar:', error);
        showAlert('adminAlert', 'Erro ao salvar.', 'danger');
    }
});

// ============================================
// MODALS - EVENTOS
// ============================================
document.getElementById('addEventoBtn').addEventListener('click', () => {
    openEventoModal();
});

document.getElementById('closeEventoModal').addEventListener('click', closeEventoModal);

eventoModal.addEventListener('click', (e) => {
    if (e.target === eventoModal) closeEventoModal();
});

function openEventoModal(evento = null) {
    document.getElementById('eventoId').value = evento ? evento.id : '';
    document.getElementById('eventoData').value = evento ? evento.data : '';
    document.getElementById('eventoTitulo').value = evento ? evento.titulo : '';
    document.getElementById('eventoTipo').value = evento ? evento.tipo : 'oracao';

    document.getElementById('eventoModalTitle').textContent = evento ? 'Editar Evento' : 'Adicionar Evento';

    eventoModal.classList.add('active');
}

function closeEventoModal() {
    eventoModal.classList.remove('active');
}

// Salvar evento
document.getElementById('eventoForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('eventoId').value;
    const data = document.getElementById('eventoData').value;
    const titulo = document.getElementById('eventoTitulo').value;
    const tipo = document.getElementById('eventoTipo').value;

    try {
        if (id) {
            await update(ref(database, `eventos/${id}`), { data, titulo, tipo });
        } else {
            await push(ref(database, 'eventos'), { data, titulo, tipo });
        }

        closeEventoModal();
        showAlert('adminAlert', 'Evento salvo com sucesso!', 'success');
        await loadEventos();
    } catch (error) {
        console.error('Erro ao salvar:', error);
        showAlert('adminAlert', 'Erro ao salvar evento.', 'danger');
    }
});

// Filtros de eventos
document.getElementById('filtroMes').addEventListener('change', renderEventos);
document.getElementById('filtroAno').addEventListener('change', renderEventos);

// ============================================
// FUNCOES GLOBAIS (para onclick)
// ============================================
window.editTopicoJejum = function(id) {
    const topico = topicosJejum.find(t => t.id === id);
    if (topico) openTopicoModal('jejum', topico);
};

window.deleteTopicoJejum = async function(id) {
    if (!confirm('Tem certeza que deseja excluir este topico?')) return;

    try {
        await remove(ref(database, `topicos_jejum/${id}`));
        showAlert('adminAlert', 'Topico excluido!', 'success');
        await loadTopicosJejum();
    } catch (error) {
        console.error('Erro ao excluir:', error);
        showAlert('adminAlert', 'Erro ao excluir.', 'danger');
    }
};

window.editSugestaoOracao = function(id) {
    const sugestao = sugestoesOracao.find(s => s.id === id);
    if (sugestao) openTopicoModal('oracao', sugestao);
};

window.deleteSugestaoOracao = async function(id) {
    if (!confirm('Tem certeza que deseja excluir esta sugestao?')) return;

    try {
        await remove(ref(database, `sugestoes_oracao/${id}`));
        showAlert('adminAlert', 'Sugestao excluida!', 'success');
        await loadSugestoesOracao();
    } catch (error) {
        console.error('Erro ao excluir:', error);
        showAlert('adminAlert', 'Erro ao excluir.', 'danger');
    }
};

window.editEvento = function(id) {
    const evento = eventos.find(e => e.id === id);
    if (evento) openEventoModal(evento);
};

window.deleteEvento = async function(id) {
    if (!confirm('Tem certeza que deseja excluir este evento?')) return;

    try {
        await remove(ref(database, `eventos/${id}`));
        showAlert('adminAlert', 'Evento excluido!', 'success');
        await loadEventos();
    } catch (error) {
        console.error('Erro ao excluir:', error);
        showAlert('adminAlert', 'Erro ao excluir.', 'danger');
    }
};

// ============================================
// UTILITARIOS
// ============================================
function showAlert(containerId, message, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <div class="alert alert-${type}">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        </div>
    `;

    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}
