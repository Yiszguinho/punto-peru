// fotos.js · as fotos aparecem direto, com um esmaecer curto quando a imagem chega (sem trama, sem pontos).
// O foco de cada foto vem de data-foco ("x y" em %). A troca de foto do cardápio é um esmaecer cruzado:
// a foto antiga fica por cima e some devagar enquanto a nova já está embaixo.

const foco = s => { const [x, y] = String(s || '50 50').split(/\s+/).map(Number); return `${x || 50}% ${y || 50}%`; };
const carregar = src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => ok(); i.src = src; });

export const fotos = {
  adicionar(fig) {
    const img = fig?.querySelector('.foto_quadro img');
    if (!img || fig.dataset.pronta) return;
    fig.dataset.pronta = '1';
    img.style.objectPosition = foco(fig.dataset.foco);
    const mostrar = () => fig.classList.add('solta');
    if (img.complete && img.naturalWidth) mostrar();
    else {
      img.addEventListener('load', mostrar, { once: true });
      img.addEventListener('error', mostrar, { once: true });
    }
  },

  async trocar(fig, src, focoTxt, alt, rm = false) {
    const q = fig.querySelector('.foto_quadro'), img = q?.querySelector('img:not(.foto_velha)');
    if (!img || img.getAttribute('src') === src) return;
    const pedido = (fig._pedido = (fig._pedido || 0) + 1);
    await carregar(src);
    if (pedido !== fig._pedido) return;
    if (!rm && fig.classList.contains('solta')) {
      q.querySelectorAll('.foto_velha').forEach(v => v.remove());
      const velha = img.cloneNode();
      velha.className = 'foto_velha';
      velha.alt = '';
      velha.removeAttribute('loading');
      q.appendChild(velha);
      const tirar = () => velha.remove();
      velha.addEventListener('transitionend', tirar, { once: true });
      setTimeout(tirar, 900);
      requestAnimationFrame(() => requestAnimationFrame(() => velha.classList.add('is-saindo')));
    }
    img.src = src;
    img.alt = alt || '';
    img.style.objectPosition = foco(focoTxt);
    fig.dataset.foto = src;
    fig.dataset.foco = focoTxt;
    fig.classList.add('solta');
  },
};
