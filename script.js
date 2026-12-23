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

  // ======== PESTAÑAS (ÚNICA / MENSUAL) ========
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

  // ======== SELECCIÓN DE IMPORTES (ÚNICA) ========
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

  // ======== SELECCIÓN DE IMPORTES (MENSUAL) ========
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

  // ======== AVANZAR AL PASO 2 (DIRECTO, SIN UPSELL) ========
  window.goStep2 = function() {
    if (window.currentDonationTab === 'mensal') {
      var customM = parseFloat(document.getElementById('customAmtMonthly').value) || 0;
      var amtM = window.selectedMonthlyAmount || (customM > 0 ? customM : null);
      if (!amtM || amtM <= 0) { alert('Selecciona o introduce un importe mensual para continuar.'); return; }
      if (amtM < 15) { alert('El importe mínimo para donar cada mes es de 15,00 €.'); return; }
      if (amtM > 10000) { alert('Importe máximo por cargo recurrente: 10.000 €'); return; }

      window.selectedMonthlyAmount = amtM;
      var fmtM = amtM.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €/mes';
      var chipM = document.getElementById('chipMensal');
      if (chipM) chipM.textContent = fmtM;

      showStep('step2Mensal');
    } else {
      var custom = parseFloat(document.getElementById('customAmt').value) || 0;
      var amt = window.selectedAmount || (custom > 0 ? custom : null);
      if (!amt || amt <= 0) { alert('Selecciona o introduce un importe para continuar.'); return; }
      if (amt < 15) { alert('El importe mínimo para donar es de 15,00 €.'); return; }
      if (amt > 10000) { alert('Importe máximo por donación: 10.000 €'); return; }

      window.selectedAmount = amt;
      var fmt = amt.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €';
      var chip = document.getElementById('chipUnica');
      if (chip) chip.textContent = fmt;

      showStep('step2Unica');
    }
  };

  window.goStep2Direct = window.goStep2;

  // ======== OPCIONES DEL FORMULARIO ÚNICO ========
  window.toggleAnon = function() {
    var cb = document.getElementById('anonCheck');
    var inp = document.getElementById('nameUnica');
    inp.value = cb.checked ? 'Anónimo' : '';
    inp.disabled = cb.checked;
  };

  window.updateUnicaChip = function() {
    var cb = document.getElementById('turbineCheck');
    var base = window.selectedAmount || 0;
    if (base <= 0) return;
    var total = base + (cb && cb.checked ? 4.99 : 0);
    var chip = document.getElementById('chipUnica');
    if (chip) chip.textContent = total.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €';
  };

  window.toggleTurbine = function(event) {
    var cb = document.getElementById('turbineCheck');
    var card = document.getElementById('turbineCard');
    if (event.target !== cb) cb.checked = !cb.checked;
    card.classList.toggle('checked', cb.checked);
    updateUnicaChip();
  };

  // ======== ENVIAR DONACIÓN ÚNICA ========
  window.submitDonation = function() {
    try { (window.huq = window.huq || []).push(["etapa", "enviou_dados"]); } catch (e) {}
    var amt = window.selectedAmount;
    if (!amt || amt <= 0) { alert('Importe no válido.'); return; }
    if (amt < 15) { alert('El importe mínimo para donar es de 15,00 €.'); return; }

    var nome = document.getElementById('nameUnica').value.trim();
    var tel = document.getElementById('phoneUnica').value.replace(/\D/g, '');
    if (!nome) { alert('Escribe tu nombre o marca "Anónimo".'); return; }
    if (!tel) tel = '000000000';
    amt += document.getElementById('turbineCheck').checked ? 4.99 : 0;

    document.querySelectorAll('.modal-step').forEach(function(s) { s.classList.remove('active'); });
    document.getElementById('modalLoading').style.display = 'flex';

    var utmStr = '';
    new URLSearchParams(window.location.search).forEach(function(v, k) {
      if (k.startsWith('utm_')) utmStr += '&' + k + '=' + encodeURIComponent(v);
    });

    // Endpoint de pago con tarjeta (donación única)
    var endpoint = 'gerarpix/index.php';
    var url = endpoint
      + '?amount=' + amt
      + '&nome=' + encodeURIComponent(nome)
      + '&telefone=' + encodeURIComponent(tel)
      + utmStr;

    setTimeout(function() { window.location.href = url; }, 800);
  };

  // ======== VALIDACIÓN DE DNI / NIE ========
  function isValidDNI(doc) {
    doc = (doc || '').toUpperCase().replace(/\s|-/g, '');
    var letters = 'TRWAGMYFPDXBNJZSQVHLCKE';
    var dniRe = /^(\d{8})([A-Z])$/;
    var nieRe = /^([XYZ])(\d{7})([A-Z])$/;
    if (dniRe.test(doc)) {
      var m = doc.match(dniRe);
      return m[2] === letters[parseInt(m[1], 10) % 23];
    }
    if (nieRe.test(doc)) {
      var n = doc.match(nieRe);
      var prefix = { X: '0', Y: '1', Z: '2' }[n[1]];
      return n[3] === letters[parseInt(prefix + n[2], 10) % 23];
    }
    return false;
  }

  // ======== ENVIAR DONACIÓN MENSUAL (TARJETA RECURRENTE) ========
  window.submitMonthlyDonation = function() {
    var amt = window.selectedMonthlyAmount;
    if (!amt || amt <= 0) { alert('Importe no válido.'); return; }
    if (amt < 15) { alert('El importe mínimo para donar cada mes es de 15,00 €.'); return; }

    var nome = document.getElementById('nameMensal').value.trim();
    var dni = document.getElementById('cpfMensal').value.toUpperCase().replace(/\s|-/g, '');
    var email = document.getElementById('emailMensal').value.trim();
    var tel = document.getElementById('phoneMensal').value.replace(/\D/g, '');

    if (!nome) { alert('Por favor, escribe tu nombre completo.'); return; }
    if (!isValidDNI(dni)) { alert('Por favor, introduce un DNI/NIF válido.'); return; }
    if (!tel) tel = '000000000';

    document.querySelectorAll('.modal-step').forEach(function(s) { s.classList.remove('active'); });
    document.getElementById('modalLoading').style.display = 'flex';

    var utmStr = '';
    new URLSearchParams(window.location.search).forEach(function(v, k) {
      if (k.startsWith('utm_')) utmStr += '&' + k + '=' + encodeURIComponent(v);
    });

    // Endpoint de pago con tarjeta recurrente (donación mensual)
    var endpoint = 'gerarpixrecorrente/index.php';
    var url = endpoint
      + '?amount=' + amt
      + '&recorrente=1'
      + '&nome=' + encodeURIComponent(nome)
      + '&dni=' + encodeURIComponent(dni)
      + '&email=' + encodeURIComponent(email)
      + '&telefone=' + encodeURIComponent(tel)
      + utmStr;

    setTimeout(function() { window.location.href = url; }, 800);
  };

  // ======== REINICIAR MODAL ========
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

  // ======== ACCESIBILIDAD: activar divs-botón con teclado ========
  document.querySelectorAll('.menu-btn, .drawer-close').forEach(function(el) {
    el.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
  });

  // ======== FAQ ========
  window.toggleFaq = function(btn) {
    var item = btn.parentElement;
    var wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(function(i) { i.classList.remove('open'); });
    if (!wasOpen) item.classList.add('open');
  };

  // ======== BARRA DE PROGRESO ========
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

  // ======== BARRA INFERIOR FIJA ========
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

  // ======== COMPARTIR ========
  window.showToast = function() {
    var t = document.getElementById('toast');
    if (t) {
      t.classList.add('show');
      setTimeout(function() { t.classList.remove('show'); }, 3000);
    }
  };

  window.shareStory = function() {
    if (navigator.share) { navigator.share({ title: document.title, url: window.location.href }); }
    else { navigator.clipboard.writeText(window.location.href).then(showToast); }
  };

  // ======== MÁSCARAS (TELÉFONO Y DNI) ========
  function applyPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', function() {
      var v = this.value.replace(/\D/g, '').slice(0, 9);
      if (v.length > 6) v = v.slice(0, 3) + ' ' + v.slice(3, 6) + ' ' + v.slice(6);
      else if (v.length > 3) v = v.slice(0, 3) + ' ' + v.slice(3);
      this.value = v;
    });
  }

  applyPhoneMask(document.getElementById('phoneUnica'));
  applyPhoneMask(document.getElementById('phoneMensal'));

  var dniInput = document.getElementById('cpfMensal');
  if (dniInput) {
    dniInput.addEventListener('input', function() {
      this.value = this.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 9);
    });
  }

  // ======== POLÍTICAS ========
  var policyContent = {
    privacidade: {
      title: 'Política de Privacidad',
      body: `
        <p>AJUDA AI DONACIONES S.L., con CIF B-12345678, respeta tu privacidad y está comprometida con la protección de los datos personales de todos los usuarios y donantes que acceden a este sitio web.</p>
        <h2>1. Recogida de información</h2>
        <p>Recogemos la información facilitada voluntariamente por los usuarios, como nombre, correo electrónico, teléfono y los datos necesarios para realizar donaciones.</p>
        <h2>2. Uso de la información</h2>
        <p>La información recogida se utiliza para:</p>
        <ul>
          <li>Procesar donaciones</li>
          <li>Ponernos en contacto con el usuario</li>
          <li>Enviar novedades sobre proyectos y acciones sociales</li>
          <li>Mejorar la experiencia en el sitio web</li>
        </ul>
        <h2>3. Compartir datos</h2>
        <p>Los datos podrán compartirse con plataformas de pago seguras únicamente para hacer posibles las donaciones. No vendemos ni compartimos datos con fines comerciales.</p>
        <h2>4. Cookies</h2>
        <p>Utilizamos cookies para mejorar la navegación, personalizar el contenido y analizar el tráfico del sitio web.</p>
        <h2>5. Seguridad</h2>
        <p>Adoptamos medidas técnicas y organizativas para proteger los datos personales frente a accesos no autorizados, pérdida o alteración.</p>
        <h2>6. Derechos del usuario</h2>
        <p>El usuario puede solicitar el acceso, la rectificación o la supresión de sus datos en cualquier momento.</p>
        <h2>7. Contacto</h2>
        <p>Correo electrónico: contacto@ajudaai.org</p>
      `
    },
    termos: {
      title: 'Términos de Uso',
      body: `
        <p>Este sitio web es gestionado por AJUDA AI DONACIONES S.L., CIF B-12345678.</p>
        <h2>1. Aceptación</h2>
        <p>Al acceder a este sitio web, el usuario acepta los presentes términos de uso.</p>
        <h2>2. Finalidad</h2>
        <p>El sitio web tiene como objetivo difundir historias reales y permitir donaciones de apoyo a las personas beneficiarias.</p>
        <h2>3. Uso del sitio web</h2>
        <p>El usuario se compromete a utilizar el sitio web de forma ética, sin infringir leyes ni derechos de terceros.</p>
        <h2>4. Donaciones</h2>
        <p>Las donaciones realizadas son voluntarias y se destinan al apoyo directo de las personas y causas presentadas.</p>
        <h2>5. Propiedad intelectual</h2>
        <p>Todo el contenido del sitio web es propiedad de Ajuda Aí, quedando prohibida su reproducción sin autorización.</p>
        <h2>6. Limitación de responsabilidad</h2>
        <p>La empresa no se responsabiliza de fallos técnicos, indisponibilidad del sitio web o problemas externos.</p>
        <h2>7. Contacto</h2>
        <p>Correo electrónico: contacto@ajudaai.org</p>
      `
    },
    doacao: {
      title: 'Política de Donación',
      body: `
        <p>AJUDA AI DONACIONES S.L., CIF B-12345678, destina los recursos recibidos al cuidado y apoyo directo de las personas beneficiarias de las campañas.</p>
        <h2>1. Naturaleza de las donaciones</h2>
        <p>Todas las donaciones realizadas son voluntarias y se destinan al apoyo de las causas presentadas en cada campaña.</p>
        <h2>2. Uso de los recursos</h2>
        <p>Los importes recaudados se entregan directamente a la persona beneficiaria de la campaña, descontando únicamente las comisiones operativas de la plataforma.</p>
        <h2>3. Reembolsos</h2>
        <p>Las donaciones no son reembolsables, salvo en casos de error comprobado en la transacción o de cargo indebido.</p>
        <h2>4. Seguridad</h2>
        <p>Las donaciones se procesan a través de plataformas de pago seguras, garantizando la protección de los datos del donante.</p>
        <h2>5. Transparencia</h2>
        <p>Ajuda Aí se compromete con la transparencia en el uso de los recursos, publicando actualizaciones periódicas en cada campaña.</p>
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
