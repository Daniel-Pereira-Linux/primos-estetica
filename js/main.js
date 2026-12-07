// ===== Primos Estética =====
const musica = document.getElementById('musica');
const telaPartida = document.getElementById('partida');
const btnSom = document.getElementById('btn-som');
let ligado = false;
const VOLUME_MUSICA = 0.6;

// Música sobe devagar até o volume normal
function tocarMusica() {
  musica.volume = 0;
  musica.play().catch(() => {});
  let v = 0;
  const subir = setInterval(() => {
    v = Math.min(VOLUME_MUSICA, v + 0.1);
    musica.volume = v;
    if (v >= VOLUME_MUSICA) clearInterval(subir);
  }, 80);
}

// Liga o site: música começa já e o carro atravessa a tela
function darPartida() {
  if (ligado) return;
  ligado = true;
  musica.currentTime = 0;
  tocarMusica();
  telaPartida.classList.add('ligando');
  if (navigator.vibrate) navigator.vibrate([60, 40, 200]);
  setTimeout(() => {
    telaPartida.classList.add('sumir');
    telaPartida.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('travado');
    document.body.classList.add('ligado');
  }, 2300);
}

// 1) Tenta tocar sozinho assim que abre (alguns navegadores deixam)
musica.volume = VOLUME_MUSICA;
const tentativa = musica.play();
if (tentativa) {
  tentativa.then(() => { musica.pause(); darPartida(); })
           .catch(() => { /* navegador bloqueou: espera o primeiro toque */ });
}
// 2) Se bloquear, qualquer toque/tecla dá a partida
['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
  window.addEventListener(ev, darPartida, { once: true, passive: true }));

// Botão de som no topo: pausa / volta a música
btnSom.addEventListener('click', () => {
  if (musica.paused) {
    tocarMusica();
    btnSom.textContent = '🔊';
    btnSom.setAttribute('aria-label', 'Pausar a música');
  } else {
    musica.pause();
    btnSom.textContent = '🔇';
    btnSom.setAttribute('aria-label', 'Tocar a música');
  }
});

// ===== Menu do celular =====
const menu = document.getElementById('menu');
document.getElementById('btn-menu').addEventListener('click', () => menu.classList.toggle('aberto'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('aberto')));

const topo = document.querySelector('.topo');
window.addEventListener('scroll', () => topo.classList.toggle('rolou', scrollY > 40), { passive: true });

// ===== Elementos aparecendo ao rolar =====
const observador = new IntersectionObserver(itens => {
  itens.forEach(item => {
    if (item.isIntersecting) { item.target.classList.add('visivel'); observador.unobserve(item.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.revelar').forEach(el => observador.observe(el));

// ===== Troca Carro / Moto nos planos =====
const planos = document.querySelector('.planos');
const seletor = document.querySelector('.seletor');
document.querySelectorAll('.seletor-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tipo = btn.dataset.tipo;
    document.querySelectorAll('.seletor-btn').forEach(b => {
      b.classList.toggle('ativo', b === btn);
      b.setAttribute('aria-selected', b === btn);
    });
    seletor.classList.toggle('moto', tipo === 'moto');
    planos.dataset.mostrar = tipo;
    planos.querySelectorAll('.plano').forEach(p => p.classList.add('visivel'));
    planos.classList.remove('trocou'); void planos.offsetWidth; planos.classList.add('trocou');
  });
});

// "Quero esse" já escolhe o plano no formulário
const form = document.getElementById('form-agenda');
document.querySelectorAll('[data-plano]').forEach(btn =>
  btn.addEventListener('click', () => { form.plano.value = btn.dataset.plano; }));

// ===== Datas do próximo fim de semana e status (horário da Paraíba) =====
function agoraNaParaiba() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Fortaleza' }));
}
const agora = agoraNaParaiba();
const formatar = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

function proximo(diaSemana) { // 6 = sábado, 0 = domingo
  const d = new Date(agora);
  let falta = (diaSemana - d.getDay() + 7) % 7;
  if (falta === 0 && d.getHours() >= 15) falta = 7; // hoje já fechou: próximo
  d.setDate(d.getDate() + falta);
  return d;
}
const sab = proximo(6), dom = proximo(0);
document.getElementById('data-sab').textContent = formatar(sab);
document.getElementById('data-dom').textContent = formatar(dom);

const selDia = document.getElementById('sel-dia');
[sab, dom].sort((a, b) => a - b).forEach(d => {
  const nome = d.getDay() === 6 ? 'Sábado' : 'Domingo';
  const op = document.createElement('option');
  op.value = op.textContent = `${nome}, ${formatar(d)}`;
  selDia.appendChild(op);
});

const status = document.getElementById('status');
const fimDeSemana = agora.getDay() === 6 || agora.getDay() === 0;
const hora = agora.getHours();
if (fimDeSemana && hora >= 8 && hora < 15) {
  status.className = 'status aberto';
  status.innerHTML = '<span class="bolinha"></span>Estamos buscando veículos AGORA! Chama no Zap.';
} else {
  status.className = 'status fechado';
  status.innerHTML = '<span class="bolinha"></span>Fechado agora. Agende já para o fim de semana!';
}

// ===== Formulário → mensagem pronta no WhatsApp =====
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form.elements;
  const linhas = [
    'Olá, Primos Estética! Quero agendar uma lavagem 🚿',
    '',
    `*Nome:* ${f.nome.value.trim()}`,
    `*Plano:* ${f.plano.value}`,
    `*Dia:* ${f.dia.value}`,
    `*Buscar às:* ${f.hora.value}`,
    `*Endereço:* ${f.endereco.value.trim()}`,
  ];
  if (f.veiculo.value.trim()) linhas.push(`*Veículo:* ${f.veiculo.value.trim()}`);
  const numero = form.querySelector('input[name="zap"]:checked').value;
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
});

// ===== Gotas de água caindo no fundo do topo =====
const canvas = document.getElementById('gotas');
const ctx = canvas.getContext('2d');
let gotas = [];
function ajustar() {
  canvas.width = canvas.offsetWidth * devicePixelRatio;
  canvas.height = canvas.offsetHeight * devicePixelRatio;
  gotas = Array.from({ length: Math.min(90, Math.floor(canvas.offsetWidth / 14)) }, novaGota);
}
function novaGota() {
  return { x: Math.random() * canvas.width, y: Math.random() * canvas.height,
           v: (2 + Math.random() * 5) * devicePixelRatio, t: (8 + Math.random() * 18) * devicePixelRatio };
}
function desenhar() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const g of gotas) {
    const grad = ctx.createLinearGradient(g.x, g.y, g.x, g.y + g.t);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(255,120,110,.8)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5 * devicePixelRatio;
    ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - g.t * 0.15, g.y + g.t); ctx.stroke();
    g.y += g.v; g.x -= g.v * 0.15;
    if (g.y > canvas.height) { Object.assign(g, novaGota(), { y: -20 }); }
  }
  requestAnimationFrame(desenhar);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  ajustar(); desenhar();
  window.addEventListener('resize', ajustar);
}

document.getElementById('ano').textContent = new Date().getFullYear();
