document.addEventListener("DOMContentLoaded", function() {

  window.currentDonationTab = 'unica';
  window.selectedAmount = null;
  window.selectedMonthlyAmount = null;

  // ======== MODAL ========
  window.openModal = function() {
    var modal = document.getElementById('donationModal');
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      goStep1();
    }
  };

  window.openModalTab = function(tab) {
    openModal();
    switchDonationTab(tab === 'mensal' ? 'mensal' : 'unica');
  };

  window.closeModal = function() {
    var modal = document.getElementById('donationModal');
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      resetModal();
    }
  };

  window.handleModalOverlayClick = function(e) {
    var modal = document.getElementById('donationModal');
    if (e.target === modal) closeModal();
  };

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeModal(); closePolicy(); }
  });

  window.showStep = function(id) {
    if (id === 'step2Unica') {
      try { (window.huq = window.huq || []).push(["etapa", "dados"]); } catch (e) {}
    } else if (id === 'step2Mensal') {
      try { (window.huq = window.huq || []).push(["etapa", "dados_mensal"]); } catch (e) {}
    }
    document.querySelectorAll('.modal-step').forEach(function(s) { s.classList.remove('active'); });
    var loading = document.getElementById('modalLoading');
    if (loading) loading.style.display = 'none';
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
  };

  window.goStep1 = function() {
    showStep('step1');
  };

  // ======== ABAS (ÚNICA / MENSAL) ========
  window.switchDonationTab = function(tab) {
    window.currentDonationTab = (tab === 'mensal') ? 'mensal' : 'unica';
    var isMensal = window.currentDonationTab === 'mensal';

    var tabUnica = document.getElementById('tabUnicaBtn');
    var tabMensal = document.getElementById('tabMensalBtn');
    var paneUnica = document.getElementById('paneUnica');
    var paneMensal = document.getElementById('paneMensal');

    if (tabUnica) {
      tabUnica.classList.toggle('active', !isMensal);
      tabUnica.setAttribute('aria-selected', String(!isMensal));
    }
    if (tabMensal) {
      tabMensal.classList.toggle('active', isMensal);
      tabMensal.setAttribute('aria-selected', String(isMensal));
    }
    if (paneUnica) paneUnica.classList.toggle('active', !isMensal);
    if (paneMensal) paneMensal.classList.toggle('active', isMensal);
  };

  // ======== SELEÇÃO DE VALORES (ÚNICA) ========
  window.selectVal = function(val, btn) {
    window.selectedAmount = val;
    document.querySelectorAll('.val-btn').forEach(function(b) { b.classList.remove('selected'); });
    if (btn) btn.classList.add('selected');
    var customInput = document.getElementById('customAmt');
    if (customInput) customInput.value = '';
  };

  window.clearValBtns = function() {
    window.selectedAmount = null;
    document.querySelectorAll('.val-btn').forEach(function(b) { b.classList.remove('selected'); });
  };

  // ======== SELEÇÃO DE VALORES (MENSAL) ========
  window.selectMonthlyVal = function(val, btn) {
    window.selectedMonthlyAmount = val;
    document.querySelectorAll('.val-btn-monthly').forEach(function(b) { b.classList.remove('selected', 'active'); });
    if (btn) btn.classList.add('selected');
    var customInput = document.getElementById('customAmtMonthly');
    if (customInput) customInput.value = '';
  };

  window.clearMonthlyValBtns = function() {
    window.selectedMonthlyAmount = null;
    document.querySelectorAll('.val-btn-monthly').forEach(function(b) { b.classList.remove('selected', 'active'); });
  };

  // ======== AVANÇAR PARA PASSO 2 (DIRETO, SEM UPSELL) ========
  window.goStep2 = function() {
    if (window.currentDonationTab === 'mensal') {
      var customM = parseFloat(document.getElementById('customAmtMonthly').value) || 0;
      var amtM = window.selectedMonthlyAmount || (customM > 0 ? customM : null);
      if (!amtM || amtM <= 0) { alert('Selecione ou insira um valor mensal para continuar.'); return; }
      if (amtM < 15) { alert('O valor mínimo para doar mensalmente é R$ 15,00.'); return; }
      if (amtM > 10000) { alert('Valor máximo por Pix recorrente: R$ 10.000'); return; }

      window.selectedMonthlyAmount = amtM;
      var fmtM = 'R$ ' + amtM.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + '/mês';
      var chipM = document.getElementById('chipMensal');
      if (chipM) chipM.textContent = fmtM;

      showStep('step2Mensal');
    } else {
      var custom = parseFloat(document.getElementById('customAmt').value) || 0;
      var amt = window.selectedAmount || (custom > 0 ? custom : null);
      if (!amt || amt <= 0) { alert('Selecione ou insira um valor para continuar.'); return; }
      if (amt < 15) { alert('O valor mínimo para doar é R$ 15,00.'); return; }
      if (amt > 10000) { alert('Valor máximo por Pix: R$ 10.000'); return; }

      window.selectedAmount = amt;
      var fmt = 'R$ ' + amt.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
      var chip = document.getElementById('chipUnica');
      if (chip) chip.textContent = fmt;

      showStep('step2Unica');
    }
  };

  window.goStep2Direct = window.goStep2;

  // ======== OPÇÕES DO FORMULÁRIO ÚNICO ========
  window.toggleAnon = function() {
    var cb = document.getElementById('anonCheck');
    var inp = document.getElementById('nameUnica');
    inp.value = cb.checked ? 'Anônimo' : '';
    inp.disabled = cb.checked;
  };

  window.toggleTurbine = function(event) {
    var cb = document.getElementById('turbineCheck');
    var card = document.getElementById('turbineCard');
    if (event.target !== cb) cb.checked = !cb.checked;
    card.classList.toggle('checked', cb.checked);
  };

  // ======== ENVIAR DOAÇÃO ÚNICA ========
  window.submitDonation = function() {
    try { (window.huq = window.huq || []).push(["etapa", "enviou_dados"]); } catch (e) {}
    var amt = window.selectedAmount;
    if (!amt || amt <= 0) { alert('Valor inválido.'); return; }
    if (amt < 15) { alert('O valor mínimo para doar é R$ 15,00.'); return; }

    var nome = document.getElementById('nameUnica').value.trim();
    var tel = document.getElementById('phoneUnica').value.replace(/\D/g, '');
    if (!nome) { alert('Preencha seu nome ou marque "Anônimo".'); return; }
    if (!tel) tel = '000000000';
    amt += document.getElementById('turbineCheck').checked ? 4.99 : 0;

    document.querySelectorAll('.modal-step').forEach(function(s) { s.classList.remove('active'); });
    document.getElementById('modalLoading').style.display = 'flex';

    var utmStr = '';
    new URLSearchParams(window.location.search).forEach(function(v, k) {
      if (k.startsWith('utm_')) utmStr += '&' + k + '=' + encodeURIComponent(v);
    });

    var endpoint = 'gerarpix/index.php';
    var url = endpoint
      + '?amount=' + amt
      + '&nome=' + encodeURIComponent(nome)
      + '&telefone=' + encodeURIComponent(tel)
      + utmStr;

    setTimeout(function() { window.location.href = url; }, 800);
  };

  // ======== VALIDAÇÃO DE CPF ========
  function isValidCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    var sum = 0, rest;
    for (var i = 1; i <= 9; i++) sum += parseInt(cpf.substring(i - 1, i), 10) * (11 - i);
    rest = (sum * 10) % 11;
    if (rest === 10 || rest === 11) rest = 0;
    if (rest !== parseInt(cpf.substring(9, 10), 10)) return false;
    sum = 0;
    for (var j = 1; j <= 10; j++) sum += parseInt(cpf.substring(j - 1, j), 10) * (12 - j);
    rest = (sum * 10) % 11;
    if (rest === 10 || rest === 11) rest = 0;
    return rest === parseInt(cpf.substring(10, 11), 10);
  }

  // ======== ENVIAR DOAÇÃO MENSAL (PIX RECORRENTE) ========
  window.submitMonthlyDonation = function() {
    var amt = window.selectedMonthlyAmount;
    if (!amt || amt <= 0) { alert('Valor inválido.'); return; }
    if (amt < 15) { alert('O valor mínimo para doar mensalmente é R$ 15,00.'); return; }

    var nome = document.getElementById('nameMensal').value.trim();
    var cpf = document.getElementById('cpfMensal').value.replace(/\D/g, '');
    var email = document.getElementById('emailMensal').value.trim();
    var tel = document.getElementById('phoneMensal').value.replace(/\D/g, '');

    if (!nome) { alert('Por favor, preencha seu nome completo.'); return; }
    if (!isValidCPF(cpf)) { alert('Por favor, informe um CPF válido.'); return; }
    if (!tel) tel = '000000000';

    document.querySelectorAll('.modal-step').forEach(function(s) { s.classList.remove('active'); });
    document.getElementById('modalLoading').style.display = 'flex';

    var utmStr = '';
    new URLSearchParams(window.location.search).forEach(function(v, k) {
      if (k.startsWith('utm_')) utmStr += '&' + k + '=' + encodeURIComponent(v);
    });

    var endpoint = 'gerarpixrecorrente/index.php';
    var url = endpoint
      + '?amount=' + amt
      + '&recorrente=1'
      + '&nome=' + encodeURIComponent(nome)
      + '&cpf=' + encodeURIComponent(cpf)
      + '&email=' + encodeURIComponent(email)
      + '&telefone=' + encodeURIComponent(tel)
      + utmStr;

    setTimeout(function() { window.location.href = url; }, 800);
  };

  // ======== RESETAR MODAL ========
  window.resetModal = function() {
    window.selectedAmount = null;
    window.selectedMonthlyAmount = null;
    document.querySelectorAll('.val-btn').forEach(function(b) { b.classList.remove('selected'); });
    document.querySelectorAll('.val-btn-monthly').forEach(function(b) { b.classList.remove('selected', 'active'); });

    var customAmt = document.getElementById('customAmt');
    var customAmtMonthly = document.getElementById('customAmtMonthly');
    var nameUnica = document.getElementById('nameUnica');
    var phoneUnica = document.getElementById('phoneUnica');
    var anonCheck = document.getElementById('anonCheck');
    var turbineCheck = document.getElementById('turbineCheck');
    var turbineCard = document.getElementById('turbineCard');
    var nameMensal = document.getElementById('nameMensal');
    var cpfMensal = document.getElementById('cpfMensal');
    var emailMensal = document.getElementById('emailMensal');
    var phoneMensal = document.getElementById('phoneMensal');

    if (customAmt) customAmt.value = '';
    if (customAmtMonthly) customAmtMonthly.value = '';
    if (nameUnica) { nameUnica.value = ''; nameUnica.disabled = false; }
    if (phoneUnica) phoneUnica.value = '';
    if (anonCheck) anonCheck.checked = false;
    if (turbineCheck) turbineCheck.checked = false;
    if (turbineCard) turbineCard.classList.remove('checked');
    if (nameMensal) nameMensal.value = '';
    if (cpfMensal) cpfMensal.value = '';
    if (emailMensal) emailMensal.value = '';
    if (phoneMensal) phoneMensal.value = '';
  };

  window.openModalWithValue = function(val) {
    openModalTab('unica');
    clearValBtns();
    var btnMatch = Array.from(document.querySelectorAll('.val-btn')).find(function(b) {
      return b.textContent.replace(/\D/g, '') === String(val);
    });
    if (btnMatch) { btnMatch.classList.add('selected'); window.selectedAmount = val; }
    else { document.getElementById('customAmt').value = val; window.selectedAmount = val; }
    setTimeout(function() { goStep2(); }, 200);
  };

  // ======== DRAWER ========
  var drawer = document.getElementById('drawer');
  var drawerOverlay = document.getElementById('drawerOverlay');
  window.openDrawer = function() { if (drawer) drawer.classList.add('open'); if (drawerOverlay) drawerOverlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
  window.closeDrawer = function() { if (drawer) drawer.classList.remove('open'); if (drawerOverlay) drawerOverlay.classList.remove('open'); document.body.style.overflow = ''; };
  if (drawer) { drawer.querySelectorAll('a').forEach(function(a) { a.addEventListener('click', closeDrawer); }); }

  // ======== FAQ ========
  window.toggleFaq = function(btn) {
    var item = btn.parentElement;
    var wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(function(i) { i.classList.remove('open'); });
    if (!wasOpen) item.classList.add('open');
  };

  // ======== SLIDER ========
  var track = document.getElementById('fotoTrack');
  var dots = document.querySelectorAll('.dot');

  window.moveSlider = function(direction) {
    if (!track) return;
    var scrollAmount = track.clientWidth * 0.85;
    track.scrollBy({ left: scrollAmount * direction, behavior: 'smooth' });
  };

  if (track && dots.length) {
    track.addEventListener('scroll', function() {
      var idx = Math.round(track.scrollLeft / (track.scrollWidth / dots.length));
      dots.forEach(function(d, i) { d.classList.toggle('active', i === idx); });
    }, { passive: true });
  }

  // ======== BARRA DE PROGRESSO ========
  function initProgressBar() {
    var _0x5c = [74, 1, 2026, 11,22];
    var _0x4d = new Date();
    var _0x8e = new Date(_0x5c[2], _0x5c[3], _0x5c[4]);
    var _0x9a = new Date(_0x4d.getFullYear(), _0x4d.getMonth(), _0x4d.getDate());
    var _0x1b = Math.max(0, Math.floor((_0x9a - _0x8e) / (1000 * 60 * 60 * 24)));
    var targetPct = _0x5c[0] + (_0x1b * _0x5c[1]);
    targetPct = targetPct > 74 ? 74 : targetPct;

    setTimeout(function() {
      var fills = document.querySelectorAll('.fill-anim');
      var texts = document.querySelectorAll('.progress-text');

      fills.forEach(function(f) { f.style.width = targetPct + '%'; });

      var start = null;
      function animateText(timestamp) {
        if (!start) start = timestamp;
        var progress = Math.min((timestamp - start) / 1200, 1);
        var easeOut = 1 - Math.pow(1 - progress, 3);
        var currentPct = Math.round(easeOut * targetPct) + '%';

        texts.forEach(function(t) { t.textContent = currentPct; });
        if (progress < 1) requestAnimationFrame(animateText);
      }
      requestAnimationFrame(animateText);
    }, 400);
  }
  initProgressBar();

  // ======== STICKY FOOTER ========
  var heroAnchor = document.getElementById('heroAnchor');
  var stickyFooter = document.getElementById('stickyFooter');

  if (heroAnchor && stickyFooter) {
    var observer = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting) {
        stickyFooter.classList.remove('visible');
      } else {
        stickyFooter.classList.add('visible');
      }
    }, { threshold: 0.1 });
    observer.observe(heroAnchor);
  }

  // ======== COMPARTILHAR E PIX ========
  window.showToast = function() {
    var t = document.getElementById('toast');
    if (t) {
      t.classList.add('show');
      setTimeout(function() { t.classList.remove('show'); }, 3000);
    }
  };

  window.copyPixKey = function() {
    var val = document.getElementById('pixKey').value;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val).then(showToast);
    } else {
      var ta = document.createElement('textarea');
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast();
    }
  };

  window.shareStory = function() {
    if (navigator.share) { navigator.share({ title: document.title, url: window.location.href }); }
    else { navigator.clipboard.writeText(window.location.href).then(showToast); }
  };

  // ======== MÁSCARAS (TELEFONE E CPF) ========
  function applyPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', function() {
      var v = this.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 6) v = '(' + v.slice(0, 2) + ') ' + v.slice(2, 7) + '-' + v.slice(7);
      else if (v.length > 2) v = '(' + v.slice(0, 2) + ') ' + v.slice(2);
      else if (v.length > 0) v = '(' + v;
      this.value = v;
    });
  }

  applyPhoneMask(document.getElementById('phoneUnica'));
  applyPhoneMask(document.getElementById('phoneMensal'));

  var cpfInput = document.getElementById('cpfMensal');
  if (cpfInput) {
    cpfInput.addEventListener('input', function() {
      var v = this.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 9) v = v.slice(0, 3) + '.' + v.slice(3, 6) + '.' + v.slice(6, 9) + '-' + v.slice(9);
      else if (v.length > 6) v = v.slice(0, 3) + '.' + v.slice(3, 6) + '.' + v.slice(6);
      else if (v.length > 3) v = v.slice(0, 3) + '.' + v.slice(3);
      this.value = v;
    });
  }

  // ======== POLÍTICAS ========
  var policyContent = {
    privacidade: {
      title: 'Política de Privacidade',
      body: `
        <p>A AJUDA AI DOACOES LTDA, inscrita no CNPJ sob nº 62.886.425/0001-05, respeita a sua privacidade e está comprometida com a proteção dos dados pessoais de todos os usuários e doadores que acessam este site.</p>
        <h2>1. Coleta de Informações</h2>
        <p>Coletamos informações fornecidas voluntariamente pelos usuários, como nome, e-mail, telefone e dados necessários para realização de doações.</p>
        <h2>2. Uso das Informações</h2>
        <p>As informações coletadas são utilizadas para:</p>
        <ul>
          <li>Processar doações</li>
          <li>Entrar em contato com o usuário</li>
          <li>Enviar atualizações sobre projetos e ações sociais</li>
          <li>Melhorar a experiência no site</li>
        </ul>
        <h2>3. Compartilhamento de Dados</h2>
        <p>Os dados poderão ser compartilhados com plataformas de pagamento seguras apenas para viabilizar as doações. Não vendemos ou compartilhamos dados para fins comerciais.</p>
        <h2>4. Cookies</h2>
        <p>Utilizamos cookies para melhorar a navegação, personalizar conteúdo e analisar o tráfego do site.</p>
        <h2>5. Segurança</h2>
        <p>Adotamos medidas técnicas e organizacionais para proteger os dados pessoais contra acesso não autorizado, perda ou alteração.</p>
        <h2>6. Direitos do Usuário</h2>
        <p>O usuário pode solicitar acesso, correção ou exclusão de seus dados a qualquer momento.</p>
        <h2>7. Contato</h2>
        <p>Email: contato@ajudaai.org</p>
      `
    },
    termos: {
      title: 'Termos de Uso',
      body: `
        <p>Este site é mantido pela AJUDA AI DOACOES LTDA, CNPJ 62.886.425/0001-05.</p>
        <h2>1. Aceitação</h2>
        <p>Ao acessar este site, o usuário concorda com os presentes termos de uso.</p>
        <h2>2. Finalidade</h2>
        <p>O site tem como objetivo divulgar histórias reais e possibilitar doações para apoio às pessoas beneficiadas.</p>
        <h2>3. Uso do Site</h2>
        <p>O usuário compromete-se a utilizar o site de forma ética, sem violar leis ou direitos de terceiros.</p>
        <h2>4. Doações</h2>
        <p>As doações realizadas são voluntárias e destinadas ao apoio direto às pessoas e causas apresentadas.</p>
        <h2>5. Propriedade Intelectual</h2>
        <p>Todo conteúdo do site é de propriedade do Ajuda Aí, sendo proibida a reprodução sem autorização.</p>
        <h2>6. Limitação de Responsabilidade</h2>
        <p>A empresa não se responsabiliza por falhas técnicas, indisponibilidade do site ou problemas externos.</p>
        <h2>7. Contato</h2>
        <p>Email: contato@ajudaai.org</p>
      `
    },
    doacao: {
      title: 'Política de Doação',
      body: `
        <p>A AJUDA AI DOACOES LTDA, CNPJ 62.886.425/0001-05, destina os recursos recebidos ao cuidado e apoio direto às pessoas beneficiadas pelas campanhas.</p>
        <h2>1. Natureza das Doações</h2>
        <p>Todas as doações realizadas são voluntárias e destinadas ao apoio das causas apresentadas em cada campanha.</p>
        <h2>2. Utilização dos Recursos</h2>
        <p>Os valores arrecadados são repassados diretamente ao beneficiário da campanha, descontadas apenas as taxas operacionais da plataforma.</p>
        <h2>3. Reembolsos</h2>
        <p>As doações não são reembolsáveis, exceto em casos de erro comprovado na transação ou cobrança indevida.</p>
        <h2>4. Segurança</h2>
        <p>As doações são processadas por plataformas de pagamento seguras, garantindo a proteção dos dados do doador.</p>
        <h2>5. Transparência</h2>
        <p>O Ajuda Aí compromete-se com a transparência na aplicação dos recursos, publicando atualizações regulares em cada campanha.</p>
      `
    }
  };

  window.openPolicy = function(key) {
    var data = policyContent[key];
    document.getElementById('policyTitle').textContent = data.title;
    document.getElementById('policyBody').innerHTML = data.body;
    document.getElementById('policyOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
  };
  window.closePolicy = function() {
    document.getElementById('policyOverlay').classList.remove('active');
    document.body.style.overflow = '';
  };
  window.closePolicyIfOutside = function(e) {
    if (e.target.id === 'policyOverlay') closePolicy();
  };

});