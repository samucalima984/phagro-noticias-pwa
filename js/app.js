const DB_NAME = 'phagro_noticias_db';
const STORE = 'noticias';
const CLOUD_KEY = 'phagro_cloud_noticias_backup';

const seedItems = [
  {
    id: 'seed-1',
    titulo: 'Georreferenciamento rural: por que ele é importante para a regularização?',
    tipo: 'Georreferenciamento',
    resumo: 'Entenda como o georreferenciamento ajuda a identificar corretamente os limites de um imóvel rural e apoia processos de regularização.',
    conteudo: 'O georreferenciamento é utilizado para representar uma propriedade rural com coordenadas precisas. Essa informação facilita a organização documental, evita conflitos de divisa e auxilia proprietários que precisam regularizar seus imóveis junto aos órgãos competentes.',
    publico: 'Produtores rurais e proprietários de imóveis rurais',
    imagem: null,
    data: new Date().toISOString()
  },
  {
    id: 'seed-2',
    titulo: 'Estremação: uma alternativa para organizar áreas em condomínio',
    tipo: 'Estremação',
    resumo: 'Notícia explicativa sobre a estremação e sua utilidade para famílias e proprietários que precisam individualizar partes de uma área.',
    conteudo: 'A estremação pode ser utilizada quando existe uma área em condomínio e os ocupantes desejam delimitar suas partes de forma mais clara. O processo ajuda na organização do imóvel, na segurança jurídica e na redução de dúvidas sobre limites internos.',
    publico: 'Herdeiros, condôminos e proprietários rurais',
    imagem: null,
    data: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'seed-3',
    titulo: 'Levantamento topográfico ajuda no planejamento de obras e regularizações',
    tipo: 'Levantamento topográfico',
    resumo: 'Veja como o levantamento topográfico registra informações do terreno e apoia projetos rurais, urbanos e ambientais.',
    conteudo: 'O levantamento topográfico coleta medidas, níveis, divisas e características do terreno. Essas informações podem ser usadas em projetos, locação de obras, regularização de áreas, planejamento de construções e análise de propriedades.',
    publico: 'Proprietários urbanos, produtores rurais, construtores e empresas',
    imagem: null,
    data: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'seed-4',
    titulo: 'Usucapião: informação inicial para quem busca regularizar um imóvel',
    tipo: 'Usucapião',
    resumo: 'Conteúdo informativo sobre o tema usucapião e a importância de documentos técnicos no processo.',
    conteudo: 'A usucapião é um caminho jurídico para regularização de posse quando são cumpridos requisitos legais. Em muitos casos, documentos técnicos como planta, memorial descritivo e levantamento da área ajudam a organizar o processo e apresentar informações claras sobre o imóvel.',
    publico: 'Moradores, possuidores de imóveis e famílias em processo de regularização',
    imagem: null,
    data: new Date(Date.now() - 259200000).toISOString()
  }
];

function $(selector) {
  return document.querySelector(selector);
}

function toast(text) {
  const el = $('#toast');

  if (!el) {
    return;
  }

  el.textContent = text;
  el.classList.add('show');

  setTimeout(() => {
    el.classList.remove('show');
  }, 2600);
}

function vibrate(pattern = [120, 60, 120]) {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
    return true;
  }

  return false;
}

function vibrarNovaNoticia() {
  if ('vibrate' in navigator) {
    navigator.vibrate(0);
    navigator.vibrate([300, 120, 300, 120, 450]);
    return true;
  }

  return false;
}

function initials(text) {
  return (text || 'PH')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

function currentPage() {
  return location.pathname.split('/').pop() || 'index.html';
}

function escapeHTML(text = '') {
  return String(text).replace(/[&<>'"]/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[char]));
}

function imageOrInitials(item, className = 'feed-img') {
  if (item.imagem) {
    return `
      <div class="${className}">
        <img src="${item.imagem}" alt="Capa da notícia: ${escapeHTML(item.titulo)}">
      </div>
    `;
  }

  return `<div class="${className}">${initials(item.tipo)}</div>`;
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = event => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function dbAll() {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();

    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function dbPut(item) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readwrite').objectStore(STORE).put(item);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function dbClear() {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readwrite').objectStore(STORE).clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function ensureSeed() {
  const items = await dbAll();

  if (items.length === 0) {
    for (const item of seedItems) {
      await dbPut(item);
    }
  }
}

async function getItems() {
  await ensureSeed();

  return (await dbAll()).sort((a, b) => {
    return new Date(b.data) - new Date(a.data);
  });
}

function syncCloudBackup(item) {
  const list = JSON.parse(localStorage.getItem(CLOUD_KEY) || '[]');

  list.unshift({
    ...item,
    cloudSyncAt: new Date().toISOString()
  });

  localStorage.setItem(CLOUD_KEY, JSON.stringify(list.slice(0, 100)));
}

function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      return resolve(null);
    }

    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);

    reader.readAsDataURL(file);
  });
}

function initTheme() {
  const saved = localStorage.getItem('phagro_theme');

  if (saved === 'dark') {
    document.body.classList.add('dark');
  }

  const btn = $('#themeToggle');

  if (btn) {
    btn.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';

    btn.onclick = () => {
      document.body.classList.toggle('dark');

      localStorage.setItem(
        'phagro_theme',
        document.body.classList.contains('dark') ? 'dark' : 'light'
      );

      btn.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    };
  }
}

async function renderFeed() {
  const list = $('#feedList');

  if (!list) {
    return;
  }

  const filter = $('#feedFilter')?.value || 'todos';
  let items = await getItems();

  if (filter !== 'todos') {
    items = items.filter(item => item.tipo === filter);
  }

  const audiences = new Set(items.map(item => item.publico).filter(Boolean));

  if ($('#countItems')) {
    $('#countItems').textContent = items.length;
  }

  if ($('#countAudiences')) {
    $('#countAudiences').textContent = audiences.size;
  }

  list.innerHTML = items.map(item => `
    <a class="feed-item" href="detalhes.html?id=${encodeURIComponent(item.id)}">
      ${imageOrInitials(item, 'feed-img')}
      <article>
        <h3>${escapeHTML(item.titulo)}</h3>
        <p><strong>${escapeHTML(item.tipo)}</strong> - ${escapeHTML(item.resumo)}</p>
        <div class="badge-row">
          <span class="badge">${escapeHTML(item.tipo)}</span>
          <span class="badge">${escapeHTML(item.publico)}</span>
          <span class="badge">${new Date(item.data).toLocaleDateString('pt-BR')}</span>
        </div>
      </article>
    </a>
  `).join('');
}

async function renderDetails() {
  const detail = $('#detailCard');

  if (!detail) {
    return;
  }

  const id = new URLSearchParams(location.search).get('id');
  const items = await getItems();
  const item = items.find(i => i.id === id) || items[0];

  detail.innerHTML = `
    ${imageOrInitials(item, 'detail-img')}

    <span class="eyebrow">${escapeHTML(item.tipo)}</span>

    <h2>${escapeHTML(item.titulo)}</h2>

    <div class="detail-meta">
      <span class="badge">${escapeHTML(item.tipo)}</span>
      <span class="badge">${escapeHTML(item.publico)}</span>
      <span class="badge">${new Date(item.data).toLocaleDateString('pt-BR')}</span>
    </div>

    <p class="muted"><strong>Público-alvo:</strong> ${escapeHTML(item.publico)}</p>
    <p class="muted"><strong>Resumo:</strong> ${escapeHTML(item.resumo)}</p>

    <div class="news-content">${escapeHTML(item.conteudo)}</div>

    <p class="service-note">
      Notícia publicada pela PHAgro para informar e atualizar a comunidade.
    </p>
  `;

  const interestBtn = $('#interestBtn');

  if (interestBtn) {
    interestBtn.onclick = () => {
      $('#interestMsg').textContent = 'Obrigado! Sua interação foi registrada.';
      vibrate([80, 40, 80]);
      toast('Notícia marcada como útil.');
    };
  }
}

async function biometricFlow() {
  if (!window.PublicKeyCredential || !navigator.credentials || !window.isSecureContext) {
    await new Promise(r => setTimeout(r, 350));
    return 'Biometria simulada liberada: o navegador atual não disponibilizou WebAuthn neste ambiente.';
  }

  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const saved = localStorage.getItem('phagro_webauthn_ready');

  try {
    if (!saved) {
      await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: 'PHAgro Notícias'
          },
          user: {
            id: new Uint8Array([7, 8, 9, 10]),
            name: 'samuel@phagro.local',
            displayName: 'Samuel PHAgro'
          },
          pubKeyCredParams: [
            {
              type: 'public-key',
              alg: -7
            }
          ],
          authenticatorSelection: {
            userVerification: 'preferred'
          },
          timeout: 60000,
          attestation: 'none'
        }
      });

      localStorage.setItem('phagro_webauthn_ready', '1');

      return 'Biometria cadastrada e validada com sucesso.';
    }

    await navigator.credentials.get({
      publicKey: {
        challenge,
        userVerification: 'preferred',
        timeout: 60000,
        allowCredentials: []
      }
    });

    return 'Biometria validada com sucesso.';
  } catch (error) {
    return 'Biometria não concluída. Para teste acadêmico, o acesso foi liberado após usuário e senha.';
  }
}

function unlockCadastro(message) {
  sessionStorage.setItem('phagro_auth_ok', '1');

  $('#authGate')?.classList.add('hidden');
  $('#cadastroArea')?.classList.remove('hidden');

  const msg = $('#formReturn');

  if (msg) {
    msg.textContent = message || '';
  }
}

function initImagePreview() {
  const input = $('#imagemCapa');
  const preview = $('#imagePreview');

  if (!input || !preview) {
    return;
  }

  input.addEventListener('change', async () => {
    const file = input.files[0];

    if (!file) {
      preview.classList.add('hidden');
      preview.innerHTML = '';
      return;
    }

    const dataUrl = await readImageAsDataURL(file);

    preview.innerHTML = `<img src="${dataUrl}" alt="Prévia da capa da notícia">`;
    preview.classList.remove('hidden');
  });
}

function initCadastro() {
  if (!$('#contribForm')) {
    return;
  }

  initImagePreview();

  if (sessionStorage.getItem('phagro_auth_ok') === '1') {
    unlockCadastro('Acesso já validado nesta sessão.');
  }

  const authMessage = $('#authMessage');

  const validate = async () => {
    const user = $('#loginUser').value.trim();
    const pass = $('#loginPass').value.trim();

    if (user !== 'samuel' || pass !== 'phagro2026') {
      authMessage.textContent = 'Usuário ou senha incorretos.';
      vibrate([180]);
      return;
    }

    authMessage.textContent = 'Abrindo verificação biométrica...';

    const result = await biometricFlow();

    unlockCadastro(result);
    toast('Publicação liberada.');
  };

  $('#loginForm')?.addEventListener('submit', e => {
    e.preventDefault();
    validate();
  });

  $('#bioButton')?.addEventListener('click', async () => {
    const result = await biometricFlow();
    authMessage.textContent = result;
  });

  $('#contribForm')?.addEventListener('submit', async e => {
    e.preventDefault();

    /*
      A vibração foi colocada logo no começo do envio.
      Em muitos celulares, o navegador só permite vibrar quando o comando acontece
      diretamente depois de uma ação do usuário, como tocar no botão de publicar.
    */
    const vibrou = vibrarNovaNoticia();

    const titulo = $('#tituloNoticia').value.trim();
    const tipo = $('#tipoServico').value;
    const publico = $('#publicoAlvo').value.trim();
    const resumo = $('#resumoNoticia').value.trim();
    const conteudo = $('#conteudoNoticia').value.trim();

    if (!titulo || !tipo || !publico || !resumo || !conteudo) {
      $('#formReturn').textContent = 'Preencha todos os campos obrigatórios antes de publicar.';
      vibrate([100]);
      return;
    }

    const imagem = await readImageAsDataURL($('#imagemCapa').files[0]);

    const item = {
      id: 'noticia-' + Date.now(),
      titulo,
      tipo,
      publico,
      imagem,
      resumo,
      conteudo,
      data: new Date().toISOString()
    };

    await dbPut(item);
    syncCloudBackup(item);

    $('#formReturn').textContent = vibrou
      ? 'Notícia publicada no feed! O celular vibrou para confirmar o envio.'
      : 'Notícia publicada no feed! Este navegador não suporta vibração, então foi exibido apenas o aviso visual.';

    $('#contribForm').reset();

    $('#imagePreview')?.classList.add('hidden');

    if ($('#imagePreview')) {
      $('#imagePreview').innerHTML = '';
    }

    toast('Notícia publicada no feed!');
  });
}

function initShake() {
  let last = 0;
  let lastX = 0;
  let lastY = 0;
  let lastZ = 0;

  window.addEventListener('devicemotion', event => {
    const acc = event.accelerationIncludingGravity;

    if (!acc) {
      return;
    }

    const now = Date.now();

    if (now - last < 850) {
      return;
    }

    const delta = Math.abs(
      (acc.x || 0) +
      (acc.y || 0) +
      (acc.z || 0) -
      lastX -
      lastY -
      lastZ
    );

    if (delta > 24) {
      last = now;

      if (currentPage() === 'cadastro.html' && $('#contribForm')) {
        $('#contribForm').reset();
        $('#imagePreview')?.classList.add('hidden');
        toast('Campos limpos pelo sensor de movimento.');
        vibrate([60]);
      }

      if (currentPage() === 'index.html') {
        renderFeed();
        toast('Feed de notícias atualizado pelo sensor de movimento.');
        vibrate([60]);
      }
    }

    lastX = acc.x || 0;
    lastY = acc.y || 0;
    lastZ = acc.z || 0;
  });
}

function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

function initSettings() {
  $('#clearLocal')?.addEventListener('click', async () => {
    await dbClear();
    localStorage.removeItem(CLOUD_KEY);

    toast('Banco local limpo. Notícias iniciais serão recriadas na próxima abertura.');
    vibrate([120]);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  registerSW();
  initCadastro();
  initShake();
  initSettings();

  $('#feedFilter')?.addEventListener('change', renderFeed);

  await renderFeed();
  await renderDetails();
});