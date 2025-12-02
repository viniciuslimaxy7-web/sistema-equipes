// ESTADO GLOBAL
let equipes = [];
let idEquipeAtiva = null; 

// Funções e Status fixos
const funcoesDisponiveis = [
    'Desenvolvedor',
    'Designer',
    'Gerente de Projeto',
    'Analista de QA'
];
const statusTarefa = ['A Fazer', 'Em Progresso', 'Concluída']; 


// --- FUNÇÕES GERAIS ---

function getEquipeAtiva() {
    return equipes.find(eq => eq.id === idEquipeAtiva);
}

// FUNÇÃO: Controla a visibilidade das seções 2 e 3
function atualizarInterface() {
    const equipe = getEquipeAtiva();
    const secaoMembros = document.getElementById('secaoMembros'); 
    const detalhesEquipeInterno = document.getElementById('areaEquipeDetalhes');
    const secaoTarefas = document.getElementById('secaoTarefas');

    // 1. Se não houver equipes cadastradas: ESCONDE TUDO (Seções 2 e 3)
    if (equipes.length === 0) {
        document.getElementById('seletorEquipe').style.display = 'none';
        secaoMembros.style.display = 'none'; 
        secaoTarefas.style.display = 'none'; 

    } else {
        // 2. Se há equipes cadastradas: MOSTRA as Seções 2 e 3 e ajusta o conteúdo
        document.getElementById('seletorEquipe').style.display = 'flex';
        secaoMembros.style.display = 'block'; 
        secaoTarefas.style.display = 'block'; 
        
        if (equipe) {
            // Equipe Ativa Selecionada: Mostra detalhes internos da Seção 2
            document.getElementById('nomeEquipeDisplay').textContent = equipe.nome;
            detalhesEquipeInterno.style.display = 'block'; 
            
            preencherResponsaveis();
            renderizarMembros(equipe.membros);
            renderizarTarefas(equipe.tarefas, equipe.membros);
            
        } else {
            // Equipes existem, mas nenhuma ativa: Esconde detalhes internos
            detalhesEquipeInterno.style.display = 'none';
        }
    }
    preencherSelectEquipe();
}

// FUNÇÃO MODIFICADA COM A VALIDAÇÃO DE SENHA
function preencherSelectEquipe() {
    const selectEquipe = document.getElementById('selectEquipeAtiva');
    selectEquipe.innerHTML = ''; 

    if (equipes.length === 0) return;

    equipes.forEach(eq => {
        const selected = eq.id === idEquipeAtiva ? 'selected' : '';
        selectEquipe.insertAdjacentHTML('beforeend', 
            `<option value="${eq.id}" ${selected}>${eq.nome}</option>`);
    });
    
    // Adiciona a lógica de validação de senha no evento de mudança
    selectEquipe.onchange = function() {
        // ID da equipe que o usuário *tentou* selecionar
        const novoId = parseInt(this.value);
        // ID da equipe que *estava* ativa (antes da tentativa de troca)
        const idAnterior = idEquipeAtiva; 

        // Se tentar selecionar a mesma equipe, não faz nada
        if (novoId === idAnterior) return;

        const novaEquipe = equipes.find(eq => eq.id === novoId);
        
        if (novaEquipe) {
            // 1. Solicita a senha
            const senhaDigitada = prompt(`Para trocar para a equipe "${novaEquipe.nome}", digite a senha do líder:`);
            
            // 2. Valida a senha
            if (senhaDigitada === novaEquipe.senhaLider) {
                // Senha correta: atualiza o estado global e a interface
                idEquipeAtiva = novoId;
                atualizarInterface();
            } else {
                // Senha incorreta: Alerta e reverte a seleção visual no dropdown
                alert('Senha incorreta. Troca de equipe não autorizada.');
                
                // Reverte o valor do dropdown para o ID anterior
                if (idAnterior !== null) {
                    this.value = idAnterior; 
                }
            }
        }
    };
}

// --- FUNÇÕES DE VALIDAÇÃO E UTILIDADE ---

function configurarDataMinima() {
    const dataMinima = "2025-12-03"; 
    document.getElementById('dataEntrega').setAttribute('min', dataMinima);
}

function preencherFuncoes() {
    const selectFuncao = document.getElementById('funcaoMembro');
    selectFuncao.innerHTML = '<option value="" disabled selected>Selecione a Função</option>';
    funcoesDisponiveis.forEach(funcao => {
        selectFuncao.insertAdjacentHTML('beforeend', 
            `<option value="${funcao}">${funcao}</option>`);
    });
}

function preencherResponsaveis() {
    const equipe = getEquipeAtiva();
    if (!equipe) return;
    
    const selectResponsavel = document.getElementById('membroResponsavel');
    selectResponsavel.innerHTML = '<option value="" disabled selected>Selecione o Responsável</option>';

    equipe.membros.forEach(membro => {
        selectResponsavel.insertAdjacentHTML('beforeend', 
            `<option value="${membro.id}">${membro.nome}</option>`);
    });
}

// --- FUNÇÕES DE RENDERIZAÇÃO E DOM ---

function renderizarMembros(membros) {
    const tabelaCorpo = document.getElementById('tabelaMembros');
    tabelaCorpo.innerHTML = ''; 

    membros.forEach((membro) => {
        const novaLinha = `
            <tr>
                <td>${membro.id}</td>
                <td>${membro.nome}</td>
                <td>
                    <span class="badge bg-info">${membro.funcao}</span>
                </td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="removerMembro(${membro.id})">Remover</button>
                </td>
            </tr>
        `;
        tabelaCorpo.insertAdjacentHTML('beforeend', novaLinha);
    });
    
    preencherResponsaveis();
}

function renderizarTarefas(tarefas, membros) {
    const tabelaCorpo = document.getElementById('tabelaTarefas');
    const areaTabela = document.getElementById('areaTabelaTarefas'); 
    const msgAguardandoTarefa = document.getElementById('msgAguardandoTarefa');
    
    tabelaCorpo.innerHTML = ''; 

    if (tarefas.length > 0) {
        areaTabela.style.display = 'block'; 
        msgAguardandoTarefa.style.display = 'none'; 
    } else {
        areaTabela.style.display = 'none'; 
        msgAguardandoTarefa.style.display = 'block'; 
    }
    
    tarefas.forEach((tarefa) => {
        const responsavel = membros.find(m => m.id === parseInt(tarefa.responsavelId));
        const nomeResponsavel = responsavel ? responsavel.nome : 'Não atribuído';

        let selectStatus = `<select onchange="mudarStatusTarefa(${tarefa.id}, this.value)" class="form-select form-select-sm">`;
        statusTarefa.forEach(status => {
            const selected = tarefa.status === status ? 'selected' : '';
            selectStatus += `<option value="${status}" ${selected}>${status}</option>`;
        });
        selectStatus += '</select>';


        const novaLinha = `
            <tr>
                <td>${tarefa.nome}</td>
                <td>${nomeResponsavel}</td>
                <td><span class="badge bg-danger">${tarefa.dataEntrega}</span></td>
                <td>${selectStatus}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="removerTarefa(${tarefa.id})">Remover</button>
                </td>
            </tr>
        `;
        tabelaCorpo.insertAdjacentHTML('beforeend', novaLinha);
    });
}

// --- FUNÇÕES DE EVENTOS (HANDLERS) ---

document.getElementById('formCadastroEquipe').addEventListener('submit', function(e) {
    e.preventDefault(); 
    const nome = document.getElementById('nomeEquipe').value;
    const email = document.getElementById('emailLider').value;
    // O campo 'senhaEquipe' é usado para armazenar a senha do líder
    const senha = document.getElementById('senhaEquipe').value;
    const descricao = document.getElementById('descricaoEquipe').value;
    
    if (!email.includes('@')) {
        alert('O campo "Email do Líder" deve conter um endereço de email válido (com @).');
        return;
    }
    
    const novoId = equipes.length > 0 ? equipes[equipes.length - 1].id + 1 : 1;
    
    const novaEquipe = {
        id: novoId, 
        nome: nome,
        emailLider: email,
        senhaLider: senha, // Armazena a senha para validação futura
        descricao: descricao,
        membros: [],
        tarefas: []
    };

    equipes.push(novaEquipe);
    idEquipeAtiva = novoId; 
    
    atualizarInterface();

    alert(`Equipe "${nome}" cadastrada! Agora é a equipe ativa.`);
    document.getElementById('formCadastroEquipe').reset();
});

document.getElementById('formAdicionarMembro').addEventListener('submit', function(e) {
    e.preventDefault();
    const equipe = getEquipeAtiva();
    if (!equipe) return;

    const nome = document.getElementById('nomeMembro').value;
    const funcao = document.getElementById('funcaoMembro').value;

    const novoMembro = {
        id: equipe.membros.length > 0 ? equipe.membros[equipe.membros.length - 1].id + 1 : 1, 
        nome: nome,
        funcao: funcao
    };

    equipe.membros.push(novoMembro); 
    renderizarMembros(equipe.membros); 

    document.getElementById('nomeMembro').value = '';
    document.getElementById('funcaoMembro').value = '';
});

function removerMembro(membroId) {
    const equipe = getEquipeAtiva();
    if (!equipe) return;

    if (confirm(`Tem certeza que deseja remover este membro da equipe ${equipe.nome}? As tarefas atribuídas a ele também serão removidas.`)) {
        equipe.membros = equipe.membros.filter(membro => membro.id !== membroId);
        equipe.tarefas = equipe.tarefas.filter(tarefa => parseInt(tarefa.responsavelId) !== membroId);
        
        atualizarInterface();
    }
}

document.getElementById('formAdicionarTarefa').addEventListener('submit', function(e) {
    e.preventDefault();
    const equipe = getEquipeAtiva();
    if (!equipe) return;

    const nome = document.getElementById('nomeTarefa').value;
    const responsavelId = document.getElementById('membroResponsavel').value;
    const dataEntrega = document.getElementById('dataEntrega').value;
    
    if (!responsavelId) {
        alert("Por favor, selecione um responsável.");
        return;
    }

    const novaTarefa = {
        id: equipe.tarefas.length > 0 ? equipe.tarefas[equipe.tarefas.length - 1].id + 1 : 1, 
        nome: nome,
        responsavelId: responsavelId, 
        dataEntrega: dataEntrega,
        status: statusTarefa[0] 
    };

    equipe.tarefas.push(novaTarefa); 
    renderizarTarefas(equipe.tarefas, equipe.membros);

    document.getElementById('formAdicionarTarefa').reset();
});

function mudarStatusTarefa(id, novoStatus) {
    const equipe = getEquipeAtiva();
    if (!equipe) return;
    
    const tarefaIndex = equipe.tarefas.findIndex(t => t.id === id);
    
    if (tarefaIndex !== -1) {
        equipe.tarefas[tarefaIndex].status = novoStatus;
        renderizarTarefas(equipe.tarefas, equipe.membros); 
    }
}

function removerTarefa(id) {
    const equipe = getEquipeAtiva();
    if (!equipe) return;

    if (confirm("Tem certeza que deseja remover esta tarefa?")) {
        equipe.tarefas = equipe.tarefas.filter(tarefa => tarefa.id !== id);
        renderizarTarefas(equipe.tarefas, equipe.membros);
    }
}


// Chamada inicial ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
    preencherFuncoes();
    configurarDataMinima(); 
    atualizarInterface();
});