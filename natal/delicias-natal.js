/* FLOW OS | Delicias de Natal 2026 | escopo exclusivo /natal/ */
(function () {
  'use strict';
  const WHATSAPP = '5567981032677';
  const PRODUCTS_URL = '/wp-json/wc/store/products?per_page=500';
  const normalize = text => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const money = amount => new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'}).format(amount);
  const detailUrl = id => `/produto.html?id=${encodeURIComponent(id)}`;
  const whatsUrl = message => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  const preferred = [
    {id:3424, name:'Torta Paulista'},
    {id:3407, name:'Sobremesa na Taça'},
    {id:2743, name:'Bolos Recheios Básicos'},
    {id:2744, name:'Bolos Recheios Nobres'},
    {id:2745, name:'Bolos Recheios Especiais'},
    {id:2746, name:'Bolos Recheios Super Especiais'},
    {id:4230, name:'Sobremesa na Travessa'},
    {id:null, name:'Bolo Pão de Mel'},
    {id:null, name:'Bolo Piscininha'},
    {id:null, name:'Pavê Delícia'},
    {id:4259, name:'Torta Cheesecake'},
    {id:4243, name:'Torta de Vitrine'},
    {id:3260, name:'Zuppa Inglesa'},
    {id:5215, name:'Crunch Cake'},
    {id:2554, name:'Banoffee'},
    {id:null, name:'Bolo Nega Maluca'},
    {id:5158, name:'Bolo Zero Glúten, Zero Lactose'},
    {id:4537, name:'Bolo Zero Glúten'},
    {id:2739, name:'Bentô Cake'}
  ];
  const officialNames = new Map([
    ['bolo pao de mel', ['bolo pao de mel','pao de mel']],
    ['bolo piscininha', ['bolo piscininha','piscininha']],
    ['pave delicia', ['pave delicia']],
    ['bolo nega maluca', ['bolo nega maluca','nega maluca']]
  ]);
  const readPricePerKg = product => {
    const label = String(product && product.priceText || '');
    const match = label.match(/R\$\s*([\d.]+,\d{2})\s*\/\s*kg/i);
    if (!match) return null;
    const value = Number(match[1].replace(/\./g,'').replace(',','.'));
    return Number.isFinite(value) && value > 0 ? value : null;
  };
  function getImage(product) {
    const first = (product.images || []).find(image => image && (image.src || image.thumbnail));
    if (!first) return '';
    const raw = String(first.src || first.thumbnail);
    if (/^https:\/\//i.test(raw)) return raw;
    if (raw.startsWith('/')) return raw;
    return '/' + raw.replace(/^\.\//, '');
  }
  function createElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function createPhoto(product, priority) {
    const source = getImage(product);
    if (!source) return createElement('div', 'natal-desserts__no-photo', 'Feito com carinho pela Cida ♥');
    const photo = createElement('img', 'natal-desserts__photo');
    photo.src = source;
    photo.alt = `Foto oficial: ${product.name}`;
    photo.loading = priority ? 'eager' : 'lazy';
    photo.decoding = 'async';
    photo.addEventListener('error', () => {
      photo.replaceWith(createElement('div', 'natal-desserts__no-photo', 'Consulte as fotos pelo WhatsApp'));
    }, {once:true});
    return photo;
  }
  function readProductImageFromPage(id) {
    const card = document.querySelector(`#homeProductGroups .product-card[data-product-id="${id}"]`);
    const img = card && card.querySelector('.product-media img');
    return img ? {src: img.getAttribute('src'), alt: img.getAttribute('alt')} : null;
  }
  function matchProduct(entry, byId, list) {
    if (entry.id && byId.has(entry.id)) return byId.get(entry.id);
    const key = normalize(entry.name);
    const aliases = officialNames.get(key) || [key];
    return list.find(p => {
      const candidate = normalize(p.name);
      return aliases.some(a => candidate === a || candidate.includes(a));
    }) || null;
  }
  function card(product) {
    const item = createElement('article', 'natal-desserts__card');
    const link = createElement('a','natal-desserts__card-photo');
    link.href = detailUrl(product.id);
    link.setAttribute('aria-label', `Ver detalhes: ${product.name}`);
    link.appendChild(createPhoto(product, false));
    const body = createElement('div','natal-desserts__card-body');
    body.appendChild(createElement('h4','',product.name));
    const description = String(product.short_description || '').replace(/<[^>]*>/g,'').trim();
    if (description) body.appendChild(createElement('p','natal-desserts__card-description',description.slice(0,135)));
    const priceText = String(product.priceText || '').trim();
    if (priceText) body.appendChild(createElement('div','natal-desserts__price',priceText));
    const actions = createElement('div','natal-desserts__card-actions');
    const details = createElement('a','natal-desserts__card-details','Ver detalhes');
    details.href=detailUrl(product.id);
    const whatsapp = createElement('a','natal-desserts__card-whats','Pedir pelo WhatsApp →');
    whatsapp.href=whatsUrl(`Olá, Cida! Vi ${product.name} na seção Delícias de Natal. Gostaria de consultar opções, peso, valor e disponibilidade.`);
    whatsapp.target='_blank'; whatsapp.rel='noopener noreferrer';
    actions.append(details,whatsapp);body.appendChild(actions);item.append(link,body);
    return item;
  }
  function setFeature(id, product) {
    const feature = document.querySelector(`[data-natal-feature="${id}"]`);
    if (!feature || !product) return;
    feature.prepend(createPhoto(product,true));
    const title = feature.querySelector('h3');
    if (title && id !== 'bolos') title.textContent=product.name;
    const label = String(product.priceText||'').trim();
    if (label) feature.querySelector('.natal-desserts__feature-content').insertBefore(createElement('div','natal-desserts__price',label),feature.querySelector('.natal-desserts__cta'));
  }
  function initCarousel() {
    const rail=document.getElementById('natal-desserts-rail');
    if (!rail) return;
    const slides=Array.from(rail.querySelectorAll('.natal-desserts__feature'));
    const count=document.getElementById('natal-desserts-count');
    const move=(amount)=>{
      const current=Math.round(rail.scrollLeft/Math.max(rail.clientWidth,1));
      const index=(current+amount+slides.length)%slides.length;
      rail.scrollTo({left: index*rail.clientWidth,behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      if (count) count.textContent=`${index+1} de ${slides.length}`;
    };
    document.getElementById('natal-desserts-prev')?.addEventListener('click',()=>move(-1));
    document.getElementById('natal-desserts-next')?.addEventListener('click',()=>move(1));
    let timeout;
    rail.addEventListener('scroll',()=>{clearTimeout(timeout);timeout=setTimeout(()=>{const current=Math.min(slides.length-1,Math.round(rail.scrollLeft/Math.max(rail.clientWidth,1)));if(count)count.textContent=`${current+1} de ${slides.length}`;},100);},{passive:true});
  }
  function initCakeForm(byId) {
    const form=document.getElementById('natal-desserts-cake-form');
    if (!form) return;
    const category=document.getElementById('natal-desserts-filling');
    const weight=document.getElementById('natal-desserts-weight');
    const label=document.getElementById('natal-desserts-estimate');
    const update=()=>{
      const p=byId.get(Number(category.value));
      const kg=Number(String(weight.value).replace(',','.'));
      const rate=readPricePerKg(p);
      if (!p || !Number.isFinite(kg) || kg<.1 || kg>50) {
        label.textContent='Escolha a categoria e informe um peso válido para consultar a estimativa.';
        return;
      }
      label.textContent=rate ? `Estimativa a partir de ${money(rate*kg)} (${kg.toLocaleString('pt-BR')} kg). Sujeita a peso final, recheio e acabamento; confirme com a Cida.` : 'O valor depende do recheio e do peso final. Consulte a Cida para confirmar o orçamento.';
    };
    category.addEventListener('change',update);
    weight.addEventListener('input',update);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if (!form.reportValidity()) return;
      const p=byId.get(Number(category.value));
      const kg=Number(String(weight.value).replace(',','.'));
      if (!p || !Number.isFinite(kg) || kg<.1 || kg>50) { label.textContent='Escolha uma categoria disponível e um peso válido.';return; }
      const rate=readPricePerKg(p);
      const estimate=rate?`Estimativa a partir de ${money(rate*kg)}, sujeita a confirmação.`:'Valor a confirmar.';
      const message=`Olá, Cida! Gostaria de encomendar um bolo para o Natal. Categoria: ${p.name}. Peso desejado: ${kg.toLocaleString('pt-BR')} kg. ${estimate} Pode confirmar os recheios disponíveis, o peso final, a decoração, o prazo e o valor?`;
      window.open(whatsUrl(message),'_blank','noopener,noreferrer');
    });
    update();
  }
  async function load() {
    const grid=document.getElementById('natal-desserts-grid');
    if (!grid) return;
    initCarousel();
    try {
      // O catalogo e redirecionado ao Supabase pelo adaptador oficial.
      // Limite evita deixar a vitrine eternamente na mensagem "Carregando...".
      const response=await Promise.race([
        fetch(PRODUCTS_URL,{headers:{Accept:'application/json'}}),
        new Promise((_,reject)=>setTimeout(()=>reject(new Error('Tempo limite do catalogo: 18s')),18000))
      ]);
      if (!response.ok) throw new Error(`Catalogo ${response.status}`);
      const products=await response.json();
      if (!Array.isArray(products) || !products.length) throw new Error('Catalogo sem registros');
      const byId=new Map(products.filter(p=>Number.isSafeInteger(Number(p.id))).map(p=>[Number(p.id),p]));
      // Imagens sempre saem do proprio cadastro; se faltar uma, verifica o card ja renderizado no site.
      byId.forEach((p,id)=>{if (!getImage(p)) {const img=readProductImageFromPage(id); if (img) p.images=[img];}});
      setFeature('3424',byId.get(3424));
      setFeature('3407',byId.get(3407));
      setFeature('bolos',byId.get(2746) || byId.get(2745) || byId.get(2743));
      initCakeForm(byId);
      grid.replaceChildren();
      const found=[];
      const missing=[];
      const seen=new Set();
      preferred.forEach(entry=>{
        const p=matchProduct(entry,byId,products);
        if (!p || seen.has(p.id)) { if(!p)missing.push(entry.name);return; }
        seen.add(p.id);
        found.push(p);
        grid.appendChild(card(p));
      });
      if (!found.length) throw new Error('Nenhum item da campanha no catalogo');
      // Nomes nao cadastrados nao recebem foto/preco inventados.
      if (missing.length) {
        const footer=createElement('p','natal-desserts__availability','Algumas opções desta seleção estão disponíveis sob consulta. Fale com a Cida para conferir os sabores e a produção natalina.');
        const contact=createElement('a','natal-desserts__availability-link','Consultar outras opções pelo WhatsApp →');
        contact.href=whatsUrl(`Olá, Cida! Gostaria de consultar as opções de Natal: ${missing.join(', ')}.`);
        contact.target='_blank';contact.rel='noopener noreferrer';footer.appendChild(contact);grid.after(footer);
      }
    } catch(error) {
      console.warn('Delicias de Natal: consulta ao catalogo indisponivel.',error);
      const box=createElement('div','natal-desserts__fallback');
      box.appendChild(createElement('p','', 'No momento, não foi possível carregar as fotos e os preços do catálogo oficial. Consulte a Cida diretamente.'));
      const contact=createElement('a','natal-desserts__cta','Ver sobremesas pelo WhatsApp →');
      contact.href=whatsUrl('Olá, Cida! Quero ver as opções da seção Delícias de Natal.');
      contact.target='_blank';contact.rel='noopener noreferrer';box.appendChild(contact);grid.replaceChildren(box);
      initCakeForm(new Map());
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',load);
  else load();
})();
