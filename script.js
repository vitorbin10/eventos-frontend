// URL pública da API no Render. TROQUE pela sua URL após o deploy do backend.
const API_URL = 'https://eventos-backend-8sqv.onrender.com';

const form = document.getElementById('form-evento');
const lista = document.getElementById('lista-eventos');
const statusLista = document.getElementById('status-lista');
const mensagem = document.getElementById('mensagem');

// Converte aaaa-mm-dd (input date) para dd/mm/aaaa (formato do banco)
function formatarData(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function escapar(texto) {
  const el = document.createElement('div');
  el.textContent = texto ?? '';
  return el.innerHTML;
}

async function carregarEventos() {
  statusLista.textContent = 'Carregando... (a API gratuita pode levar ~1 min para acordar)';
  try {
    const resp = await fetch(`${API_URL}/eventos`);
    if (!resp.ok) throw new Error('Falha ao buscar eventos');
    const eventos = await resp.json();

    lista.innerHTML = '';
    statusLista.textContent = eventos.length ? '' : 'Nenhum evento cadastrado.';
    eventos.forEach(ev => {
      const li = document.createElement('li');
      li.className = 'evento';
      li.innerHTML = `
        <h3>${escapar(ev.titulo)}</h3>
        <p>${escapar(ev.descricao)}</p>
        <p class="meta">📅 ${escapar(ev.data_evento)} &nbsp;|&nbsp; 📍 ${escapar(ev.local)}</p>`;
      lista.appendChild(li);
    });
  } catch (e) {
    statusLista.textContent = 'Não foi possível carregar os eventos.';
    console.error(e);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const botao = form.querySelector('button');
  botao.disabled = true;
  mensagem.className = '';
  mensagem.textContent = 'Enviando...';

  const novo = {
    titulo: document.getElementById('titulo').value.trim(),
    descricao: document.getElementById('descricao').value.trim(),
    data_evento: formatarData(document.getElementById('data_evento').value),
    local: document.getElementById('local').value.trim()
  };

  try {
    const resp = await fetch(`${API_URL}/eventos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novo)
    });
    const dados = await resp.json();
    if (!resp.ok) throw new Error(dados.erro || 'Erro ao cadastrar');

    mensagem.className = 'ok';
    mensagem.textContent = 'Evento cadastrado com sucesso!';
    form.reset();
    carregarEventos();
  } catch (err) {
    mensagem.className = 'erro';
    mensagem.textContent = err.message;
  } finally {
    botao.disabled = false;
  }
});

carregarEventos();
