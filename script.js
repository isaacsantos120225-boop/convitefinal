import confetti from 'canvas-confetti';

document.addEventListener('DOMContentLoaded', () => {

    // Elementos do DOM
    const splashScreen = document.getElementById('splash-screen');
    const openInvitationBtn = document.getElementById('open-invitation');
    const invitationCard = document.getElementById('invitation-card');
    const confirmBtn = document.getElementById('confirm-presence-btn');
    const cannotGoBtn = document.getElementById('cannot-go-btn');
    
    // Modais
    const confirmModal = document.getElementById('confirm-modal');
    const cannotGoModal = document.getElementById('cannot-go-modal');
    const adminPasswordModal = document.getElementById('admin-password-modal');
    const adminPanel = document.getElementById('admin-panel');
    const modals = document.querySelectorAll('.modal-overlay');

    // Forms
    const confirmForm = document.getElementById('confirm-form');
    const cannotGoForm = document.getElementById('cannot-go-form');
    const adminPasswordForm = document.getElementById('admin-password-form');
    
    // Elementos de Admin
    const adminIcon = document.getElementById('admin-icon');
    const adminContent = document.getElementById('admin-content');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const printListBtn = document.getElementById('print-list-btn');
    const exportWhatsappBtn = document.getElementById('export-whatsapp-btn');

    // Controles
    const muteBtn = document.getElementById('mute-btn');

    // Áudio
    const bgMusic = document.getElementById('bg-music');
    const clickSound = document.getElementById('click-sound');
    const confirmSound = document.getElementById('confirm-sound');
    
    // Constantes
    const WHATSAPP_NUMBER = '552193152764'; // Número para receber confirmações
    const CHILD_NAME = 'Isaac';
    const ADMIN_PASSWORD = '220915';

    // --- LÓGICA PRINCIPAL DO CONVITE ---

    // 1. Abrir o convite
    openInvitationBtn.addEventListener('click', () => {
        playSound(clickSound);
        splashScreen.style.opacity = '0';
        setTimeout(() => {
            splashScreen.classList.add('hidden');
            invitationCard.classList.remove('hidden');
            playMusic();
        }, 500);
    });
    
    // Função para tocar música de fundo (com interação do usuário)
    const playMusic = () => {
        bgMusic.volume = 0.3;
        bgMusic.play().catch(error => console.log("A reprodução automática foi bloqueada pelo navegador.", error));
    };

    // Função para tocar efeitos sonoros
    const playSound = (sound) => {
        sound.currentTime = 0;
        sound.play();
    };

    // --- CONTROLES DE MÚSICA ---

    // Ligar/Desligar música
    const toggleMute = () => {
        bgMusic.muted = !bgMusic.muted;
        muteBtn.textContent = bgMusic.muted ? '🔇' : '🔊';
    };
    muteBtn.addEventListener('click', toggleMute);

    // --- MODAIS ---
    
    // Abrir modal de confirmação
    confirmBtn.addEventListener('click', () => {
        playSound(clickSound);
        confirmModal.classList.remove('hidden');
    });

    // Abrir modal de ausência
    cannotGoBtn.addEventListener('click', () => {
        playSound(clickSound);
        cannotGoModal.classList.remove('hidden');
    });

    // Fechar modais
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close-modal-btn');
        if(closeBtn) {
            closeBtn.addEventListener('click', () => {
                 modal.classList.add('hidden');
            });
        }
        // Fechar ao clicar fora
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    });

    // --- PROCESSAMENTO DOS FORMS ---

    // Confirmar presença
    confirmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('guest-name').value.trim();
        const count = document.getElementById('guest-count').value;

        if (name && count > 0) {
            saveGuest({ name, count }, 'confirmed');
            playSound(confirmSound);
            triggerConfetti();
            
            const whatsappMessage = `🎉 Olá! Confirmação de presença para o aniversário de 1 aninho do ${CHILD_NAME}:\n\n*Nome:* ${name}\n*Quantidade de pessoas:* ${count}\n\nPresença confirmada! Hakuna Matata! 😄🦁`;
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`, '_blank');

            const confirmationMessage = `Que alegria receber a sua confirmação, ${name}! 🥰
Estamos muito felizes em saber que você estará conosco nesse dia tão especial.

O Isaac (e todos nós) já estamos cheios de expectativa e carinho, contando os dias para celebrar ao lado de pessoas tão queridas.

Nos encontramos no dia 28 de Fevereiro de 2026 a partir das 19:00.

Sua presença tornará nossa festa ainda mais inesquecível!

Com muito carinho,
Isaac e família`;
            
            alert(confirmationMessage);
            confirmForm.reset();
            confirmModal.classList.add('hidden');
        }
    });

    // Não poderá ir
    cannotGoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('absent-name').value.trim();
        
        if(name){
            saveGuest({ name }, 'absent');
            alert(`Que pena que você não poderá vir, ${name}. Agradecemos por avisar! Sentiremos sua falta.`);
            cannotGoForm.reset();
            cannotGoModal.classList.add('hidden');
        }
    });

    // Função de confete
    const triggerConfetti = () => {
        confetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.6 }
        });
    };

    // --- ARMAZENAMENTO LOCAL ---

    // Obter lista de convidados do localStorage
    const getGuestList = (type) => {
        return JSON.parse(localStorage.getItem(type)) || [];
    };

    // Salvar convidado no localStorage
    const saveGuest = (guest, type) => {
        const list = getGuestList(type);
        // Evitar duplicados pelo nome
        const existingIndex = list.findIndex(g => g.name.toLowerCase() === guest.name.toLowerCase());
        if (existingIndex > -1) {
            list[existingIndex] = guest; // Atualiza se já existir
        } else {
            list.push(guest);
        }
        localStorage.setItem(type, JSON.stringify(list));
    };
    
    // Deletar convidado
    const deleteGuest = (index, type) => {
        const list = getGuestList(type);
        list.splice(index, 1);
        localStorage.setItem(type, JSON.stringify(list));
        renderAdminList(type); // Re-renderiza a lista atual
    };


    // --- PAINEL ADMINISTRATIVO ---

    // Abrir modal de senha
    adminIcon.addEventListener('click', () => {
        playSound(clickSound);
        adminPasswordModal.classList.remove('hidden');
    });

    // Validar senha
    adminPasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = document.getElementById('admin-password').value;
        if (password === ADMIN_PASSWORD) {
            adminPasswordModal.classList.add('hidden');
            adminPasswordForm.reset();
            openAdminPanel();
        } else {
            alert('Senha incorreta!');
        }
    });

    // Abrir o painel admin
    const openAdminPanel = () => {
        playMusic(); // Toca a música ao abrir o painel
        adminPanel.classList.remove('hidden');
        renderAdminList('confirmed'); // Mostra a lista de confirmados por padrão
    };

    // Trocar abas
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            renderAdminList(button.dataset.tab);
        });
    });

    // Renderizar listas no painel
    const renderAdminList = (type) => {
        const list = getGuestList(type);
        let html = '';

        if (list.length === 0) {
            html = `<h3>Nenhum registro encontrado.</h3>`;
            adminContent.innerHTML = html;
            return;
        }

        if (type === 'confirmed') {
            const totalGuests = list.reduce((sum, guest) => sum + parseInt(guest.count, 10), 0);
            html += `<h3>Confirmados: ${list.length} (Total de ${totalGuests} pessoas)</h3>`;
            html += '<ul>';
            list.forEach((guest, index) => {
                html += `<li><span>${guest.name} (${guest.count} pessoa${guest.count > 1 ? 's' : ''})</span> <button class="delete-btn" data-index="${index}" data-type="confirmed">X</button></li>`;
            });
        } else {
            html += `<h3>Ausentes: ${list.length} (Total de ${list.length} recusas)</h3>`;
            html += '<ul>';
            list.forEach((guest, index) => {
                html += `<li><span>${guest.name}</span> <button class="delete-btn" data-index="${index}" data-type="absent">X</button></li>`;
            });
        }
        
        html += '</ul>';
        
        adminContent.innerHTML = html;
    };
    
    // Delegação de evento para os botões de deletar
    adminContent.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const index = e.target.dataset.index;
            const type = e.target.dataset.type;
            if (confirm(`Tem certeza que deseja excluir este registro?`)) {
                deleteGuest(index, type);
            }
        }
    });

    // Imprimir lista
    printListBtn.addEventListener('click', () => {
        window.print();
    });

    // Exportar para WhatsApp
    exportWhatsappBtn.addEventListener('click', () => {
        const confirmedList = getGuestList('confirmed');
        if (confirmedList.length === 0) {
            alert("Não há convidados confirmados para exportar.");
            return;
        }

        let message = `🦁 *Lista de Presença - Aniversário do ${CHILD_NAME}* 🦁\n\n`;
        let totalPeople = 0;
        
        confirmedList.forEach(guest => {
            message += `• *${guest.name}* - ${guest.count} pessoa(s)\n`;
            totalPeople += parseInt(guest.count, 10);
        });

        message += `\n-----------------------\n`;
        message += `*Total de Confirmações:* ${confirmedList.length}\n`;
        message += `*Total de Pessoas:* ${totalPeople}`;

        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
    });

});