const NOME_BANCO = 'phagro_noticias_db';
const ARMAZENAMENTO = 'noticias';
const CHAVE_NUVEM = 'phagro_cloud_noticias_backup';

const noticiasIniciais = [
  {
    id: 'seed-1',
    titulo: 'Georreferenciamento rural: por que ele é importante para a regularização?',
    tipo: 'Georreferenciamento',
    resumo: 'Entenda como o georreferenciamento ajuda a identificar corretamente os limites de um imóvel rural e apoia processos de regularização.',
    conteudo: 'O georreferenciamento é utilizado para representar uma propriedade rural com coordenadas precisas. Essa informação facilita a organização documental, evita conflitos de divisa e auxilia proprietários que precisam regularizar seus imóveis junto aos órgãos competentes.',
    publico: 'Produtores rurais e proprietários de imóveis rurais',
    imagem: './img/georreferenciamento.jpg',
    data: new Date().toISOString()
  },
  {
    id: 'seed-2',
    titulo: 'Estremação: uma alternativa para organizar áreas em condomínio',
    tipo: 'Estremação',
    resumo: 'Notícia explicativa sobre a estremação e sua utilidade para famílias e proprietários que precisam individualizar partes de uma área.',
    conteudo: 'A estremação pode ser utilizada quando existe uma área em condomínio e os ocupantes desejam delimitar suas partes de forma mais clara. O processo ajuda na organização do imóvel, na segurança jurídica e na redução de dúvidas sobre limites internos.',
    publico: 'Herdeiros, condôminos e proprietários rurais',
    imagem: './img/estremacao.jpg',
    data: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'seed-3',
    titulo: 'Levantamento topográfico ajuda no planejamento de obras e regularizações',
    tipo: 'Levantamento topográfico',
    resumo: 'Veja como o levantamento topográfico registra informações do terreno e apoia projetos rurais, urbanos e ambientais.',
    conteudo: 'O levantamento topográfico coleta medidas, níveis, divisas e características do terreno. Essas informações podem ser usadas em projetos, locação de obras, regularização de áreas, planejamento de construções e análise de propriedades.',
    publico: 'Proprietários urbanos, produtores rurais, construtores e empresas',
    imagem: './img/levantamento_topografico.jpg',
    data: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'seed-4',
    titulo: 'Usucapião: informação inicial para quem busca regularizar um imóvel',
    tipo: 'Usucapião',
    resumo: 'Conteúdo informativo sobre o tema usucapião e a importância de documentos técnicos no processo.',
    conteudo: 'A usucapião é um caminho jurídico para regularização de posse quando são cumpridos requisitos legais. Em muitos casos, documentos técnicos como planta, memorial descritivo e levantamento da área ajudam a organizar o processo e apresentar informações claras sobre o imóvel.',
    publico: 'Moradores, possuidores de imóveis e famílias em processo de regularização',
    imagem: './img/usucapiao.jpg',
    data: new Date(Date.now() - 259200000).toISOString()
  }
];

function selecionar(seletor) {
  return document.querySelector(seletor);
}

function mostrarAviso(texto) {
  const elemento = selecionar('#toast');

  if (!elemento) {
    return;
  }

  elemento.textContent = texto;
  elemento.classList.add('show');

  setTimeout(() => {
    elemento.classList.remove('show');
  }, 2600);
}

function vibrar(padrao = [120, 60, 120]) {
  if ('vibrate' in navigator) {
    navigator.vibrate(padrao);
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

function gerarIniciais(texto) {
  return (texto || 'PH')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(palavra => palavra[0])
    .join('')
    .toUpperCase();
}

function paginaAtual() {
  return location.pathname.split('/').pop() || 'index.html';
}

function escaparHTML(texto = '') {
  return String(texto).replace(/[&<>'"]/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[caractere]));
}

function imagemOuIniciais(noticia, nomeClasse = 'feed-img') {
  if (noticia.imagem) {
    return `
      <div class="${nomeClasse}">
        <img src="${notiaImagemSegura(noticia.imagem)}" alt="Capa da notícia: ${escaparHTML(noticia.titulo)}">
      </div>
    `;
  }

  return `<div class="${nomeClasse}">${gerarIniciais(noticia.tipo)}</div>`;
}

function notiaImagemSegura(caminhoImagem) {
  return escaparHTML(caminhoImagem);
}

function abrirBanco() {
  return new Promise((resolver, rejeitar) => {
    const requisicao = indexedDB.open(NOME_BANCO, 1);

    requisicao.onupgradeneeded = evento => {
      const banco = evento.target.result;

      if (!banco.objectStoreNames.contains(ARMAZENAMENTO)) {
        banco.createObjectStore(ARMAZENAMENTO, { keyPath: 'id' });
      }
    };

    requisicao.onsuccess = () => resolver(requisicao.result);
    requisicao.onerror = () => rejeitar(requisicao.error);
  });
}

async function buscarTodasNoticias() {
  const banco = await abrirBanco();

  return new Promise((resolver, rejeitar) => {
    const requisicao = banco
      .transaction(ARMAZENAMENTO, 'readonly')
      .objectStore(ARMAZENAMENTO)
      .getAll();

    requisicao.onsuccess = () => resolver(requisicao.result || []);
    requisicao.onerror = () => rejeitar(requisicao.error);
  });
}

async function salvarNoticia(noticia) {
  const banco = await abrirBanco();

  return new Promise((resolver, rejeitar) => {
    const requisicao = banco
      .transaction(ARMAZENAMENTO, 'readwrite')
      .objectStore(ARMAZENAMENTO)
      .put(noticia);

    requisicao.onsuccess = () => resolver();
    requisicao.onerror = () => rejeitar(requisicao.error);
  });
}

async function limparBancoLocal() {
  const banco = await abrirBanco();

  return new Promise((resolver, rejeitar) => {
    const requisicao = banco
      .transaction(ARMAZENAMENTO, 'readwrite')
      .objectStore(ARMAZENAMENTO)
      .clear();

    requisicao.onsuccess = () => resolver();
    requisicao.onerror = () => rejeitar(requisicao.error);
  });
}

async function garantirNoticiasIniciais() {
  const noticias = await buscarTodasNoticias();

  if (noticias.length === 0) {
    for (const noticia of noticiasIniciais) {
      await salvarNoticia(noticia);
    }
  }
}

async function obterNoticias() {
  await garantirNoticiasIniciais();

  return (await buscarTodasNoticias()).sort((a, b) => {
    return new Date(b.data) - new Date(a.data);
  });
}

function sincronizarBackupNuvem(noticia) {
  const lista = JSON.parse(localStorage.getItem(CHAVE_NUVEM) || '[]');

  lista.unshift({
    ...noticia,
    sincronizadoEm: new Date().toISOString()
  });

  localStorage.setItem(CHAVE_NUVEM, JSON.stringify(lista.slice(0, 100)));
}

function lerImagemComoDataURL(arquivo) {
  return new Promise((resolver, rejeitar) => {
    if (!arquivo) {
      return resolver(null);
    }

    const leitor = new FileReader();

    leitor.onload = () => resolver(leitor.result);
    leitor.onerror = () => rejeitar(leitor.error);

    leitor.readAsDataURL(arquivo);
  });
}

function iniciarTema() {
  const temaSalvo = localStorage.getItem('phagro_theme');

  if (temaSalvo === 'dark') {
    document.body.classList.add('dark');
  }

  const botaoTema = selecionar('#themeToggle');

  if (botaoTema) {
    botaoTema.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';

    botaoTema.onclick = () => {
      document.body.classList.toggle('dark');

      localStorage.setItem(
        'phagro_theme',
        document.body.classList.contains('dark') ? 'dark' : 'light'
      );

      botaoTema.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    };
  }
}

async function renderizarFeed() {
  const listaFeed = selecionar('#feedList');

  if (!listaFeed) {
    return;
  }

  const filtroSelecionado = selecionar('#feedFilter')?.value || 'todos';
  let noticias = await obterNoticias();

  if (filtroSelecionado !== 'todos') {
    noticias = noticias.filter(noticia => noticia.tipo === filtroSelecionado);
  }

  const publicos = new Set(noticias.map(noticia => noticia.publico).filter(Boolean));

  if (selecionar('#countItems')) {
    selecionar('#countItems').textContent = noticias.length;
  }

  if (selecionar('#countAudiences')) {
    selecionar('#countAudiences').textContent = publicos.size;
  }

  listaFeed.innerHTML = noticias.map(noticia => `
    <a class="feed-item" href="detalhes.html?id=${encodeURIComponent(noticia.id)}">
      ${imagemOuIniciais(noticia, 'feed-img')}

      <article>
        <h3>${escaparHTML(noticia.titulo)}</h3>

        <p>
          <strong>${escaparHTML(noticia.tipo)}</strong> - ${escaparHTML(noticia.resumo)}
        </p>

        <div class="badge-row">
          <span class="badge">${escaparHTML(noticia.tipo)}</span>
          <span class="badge">${escaparHTML(noticia.publico)}</span>
          <span class="badge">${new Date(noticia.data).toLocaleDateString('pt-BR')}</span>
        </div>
      </article>
    </a>
  `).join('');
}

async function renderizarDetalhes() {
  const cardDetalhes = selecionar('#detailCard');

  if (!cardDetalhes) {
    return;
  }

  const id = new URLSearchParams(location.search).get('id');
  const noticias = await obterNoticias();
  const noticia = noticias.find(item => item.id === id) || noticias[0];

  cardDetalhes.innerHTML = `
    ${imagemOuIniciais(noticia, 'detail-img')}

    <span class="eyebrow">${escaparHTML(noticia.tipo)}</span>

    <h2>${escaparHTML(noticia.titulo)}</h2>

    <div class="detail-meta">
      <span class="badge">${escaparHTML(noticia.tipo)}</span>
      <span class="badge">${escaparHTML(noticia.publico)}</span>
      <span class="badge">${new Date(noticia.data).toLocaleDateString('pt-BR')}</span>
    </div>

    <p class="muted">
      <strong>Público-alvo:</strong> ${escaparHTML(noticia.publico)}
    </p>

    <p class="muted">
      <strong>Resumo:</strong> ${escaparHTML(noticia.resumo)}
    </p>

    <div class="news-content">${escaparHTML(noticia.conteudo)}</div>

    <p class="service-note">
      Notícia publicada pela PHAgro para informar e atualizar a comunidade.
    </p>
  `;

  const botaoInteresse = selecionar('#interestBtn');

  if (botaoInteresse) {
    botaoInteresse.onclick = () => {
      selecionar('#interestMsg').textContent = 'Obrigado! Sua interação foi registrada.';
      vibrar([80, 40, 80]);
      mostrarAviso('Notícia marcada como útil.');
    };
  }
}

async function fluxoBiometrico() {
  if (!window.PublicKeyCredential || !navigator.credentials || !window.isSecureContext) {
    await new Promise(resolver => setTimeout(resolver, 350));
    return 'Biometria simulada liberada: o navegador atual não disponibilizou WebAuthn neste ambiente.';
  }

  const desafio = crypto.getRandomValues(new Uint8Array(32));
  const biometriaSalva = localStorage.getItem('phagro_webauthn_ready');

  try {
    if (!biometriaSalva) {
      await navigator.credentials.create({
        publicKey: {
          challenge: desafio,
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
        challenge: desafio,
        userVerification: 'preferred',
        timeout: 60000,
        allowCredentials: []
      }
    });

    return 'Biometria validada com sucesso.';
  } catch (erro) {
    return 'Biometria não concluída. Para teste acadêmico, o acesso foi liberado após usuário e senha.';
  }
}

function liberarCadastro(mensagem) {
  sessionStorage.setItem('phagro_auth_ok', '1');

  selecionar('#authGate')?.classList.add('hidden');
  selecionar('#cadastroArea')?.classList.remove('hidden');

  const mensagemFormulario = selecionar('#formReturn');

  if (mensagemFormulario) {
    mensagemFormulario.textContent = mensagem || '';
  }
}

function iniciarPreviewImagem() {
  const campoImagem = selecionar('#imagemCapa');
  const previewImagem = selecionar('#imagePreview');

  if (!campoImagem || !previewImagem) {
    return;
  }

  campoImagem.addEventListener('change', async () => {
    const arquivo = campoImagem.files[0];

    if (!arquivo) {
      previewImagem.classList.add('hidden');
      previewImagem.innerHTML = '';
      return;
    }

    const imagemDataURL = await lerImagemComoDataURL(arquivo);

    previewImagem.innerHTML = `<img src="${imagemDataURL}" alt="Prévia da capa da notícia">`;
    previewImagem.classList.remove('hidden');
  });
}

function iniciarCadastro() {
  if (!selecionar('#contribForm')) {
    return;
  }

  iniciarPreviewImagem();

  if (sessionStorage.getItem('phagro_auth_ok') === '1') {
    liberarCadastro('Acesso já validado nesta sessão.');
  }

  const mensagemAutenticacao = selecionar('#authMessage');

  const validarLogin = async () => {
    const usuario = selecionar('#loginUser').value.trim();
    const senha = selecionar('#loginPass').value.trim();

    if (usuario !== 'admin' || senha !== '2026') {
      mensagemAutenticacao.textContent = 'Usuário ou senha incorretos.';
      vibrar([180]);
      return;
    }

    mensagemAutenticacao.textContent = 'Abrindo verificação biométrica...';

    const resultado = await fluxoBiometrico();

    liberarCadastro(resultado);
    mostrarAviso('Publicação liberada.');
  };

  selecionar('#loginForm')?.addEventListener('submit', evento => {
    evento.preventDefault();
    validarLogin();
  });

  selecionar('#bioButton')?.addEventListener('click', async () => {
    const resultado = await fluxoBiometrico();
    mensagemAutenticacao.textContent = resultado;
  });

  selecionar('#contribForm')?.addEventListener('submit', async evento => {
    evento.preventDefault();

    const vibrou = vibrarNovaNoticia();

    const titulo = selecionar('#tituloNoticia').value.trim();
    const tipo = selecionar('#tipoServico').value;
    const publico = selecionar('#publicoAlvo').value.trim();
    const resumo = selecionar('#resumoNoticia').value.trim();
    const conteudo = selecionar('#conteudoNoticia').value.trim();

    if (!titulo || !tipo || !publico || !resumo || !conteudo) {
      selecionar('#formReturn').textContent = 'Preencha todos os campos obrigatórios antes de publicar.';
      vibrar([100]);
      return;
    }

    const imagem = await lerImagemComoDataURL(selecionar('#imagemCapa').files[0]);

    const noticia = {
      id: 'noticia-' + Date.now(),
      titulo,
      tipo,
      publico,
      imagem,
      resumo,
      conteudo,
      data: new Date().toISOString()
    };

    await salvarNoticia(noticia);
    sincronizarBackupNuvem(noticia);

    selecionar('#formReturn').textContent = vibrou
      ? 'Notícia publicada no feed! O celular vibrou para confirmar o envio.'
      : 'Notícia publicada no feed! Este navegador não suporta vibração, então foi exibido apenas o aviso visual.';

    selecionar('#contribForm').reset();

    selecionar('#imagePreview')?.classList.add('hidden');

    if (selecionar('#imagePreview')) {
      selecionar('#imagePreview').innerHTML = '';
    }

    mostrarAviso('Notícia publicada no feed!');
  });
}

function iniciarSensorMovimento() {
  let ultimoMovimento = 0;
  let ultimoX = 0;
  let ultimoY = 0;
  let ultimoZ = 0;

  window.addEventListener('devicemotion', evento => {
    const aceleracao = evento.accelerationIncludingGravity;

    if (!aceleracao) {
      return;
    }

    const agora = Date.now();

    if (agora - ultimoMovimento < 850) {
      return;
    }

    const variacao = Math.abs(
      (aceleracao.x || 0) +
      (aceleracao.y || 0) +
      (aceleracao.z || 0) -
      ultimoX -
      ultimoY -
      ultimoZ
    );

    if (variacao > 24) {
      ultimoMovimento = agora;

      if (paginaAtual() === 'cadastro.html' && selecionar('#contribForm')) {
        selecionar('#contribForm').reset();
        selecionar('#imagePreview')?.classList.add('hidden');
        mostrarAviso('Campos limpos pelo sensor de movimento.');
        vibrar([60]);
      }

      if (paginaAtual() === 'index.html') {
        renderizarFeed();
        mostrarAviso('Feed de notícias atualizado pelo sensor de movimento.');
        vibrar([60]);
      }
    }

    ultimoX = aceleracao.x || 0;
    ultimoY = aceleracao.y || 0;
    ultimoZ = aceleracao.z || 0;
  });
}

function registrarServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then(() => {
        console.log('Service Worker registrado com sucesso.');
      })
      .catch(erro => {
        console.log('Erro ao registrar Service Worker:', erro);
      });
  } else {
    console.log('Este navegador não suporta Service Worker.');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  iniciarTema();
  registrarServiceWorker();
  iniciarCadastro();
  iniciarSensorMovimento();

  selecionar('#feedFilter')?.addEventListener('change', renderizarFeed);

  await renderizarFeed();
  await renderizarDetalhes();
});