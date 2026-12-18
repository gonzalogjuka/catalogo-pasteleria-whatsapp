// T33 · Tarjeta para el mostrador con QR (Diseño: diseno/t33/ESPEC.md). Solo en el editor: no va en la carta descargada.
// El QR se arma en el dispositivo con qrcode-generator 1.4.4 (MIT, embebida): nivel M, negro sobre blanco, zona silenciosa de 4 módulos.
// Codifica el enlace de la carta con ?src=qr. Solo lo lee la carta, para sumar «(pedido desde la tarjeta QR)» al mensaje (Coordinator, r166).
const tq=by('tq'),tqUrl=form.elements.url,tqHint=by('tqhint'),tqBtns=[...tq.querySelectorAll('.tqb button')]
const TQ_HINT='Para crear la tarjeta necesitás el enlace de tu carta publicada.'
const css=document.createElement('style');css.id='tarjeta-css'
css.textContent=`@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,/*FRAUNCES*/) format("woff2");font-weight:500;font-display:block}
#tq{border:0;border-top:1px solid #e5cebb;margin:26px 0 0;padding:18px 0 0;min-width:0}#tq legend{font:bold 21px Georgia;letter-spacing:-.02em;padding:0 8px 0 0}
#tq>p{font-size:15px;margin:0 0 12px}form .tqb button{margin:8px 0}#tqhint{display:block;margin:-8px 0 14px}#tqhint.err{color:#9b2a1f;font-weight:bold}
#tqprev{position:relative;width:min(100%,300px);aspect-ratio:105/148;margin:4px auto 14px;overflow:hidden;box-shadow:0 2px 10px #0002}#tqprev:empty{display:none}
#tqprev .tarjeta{position:absolute;top:0;left:0;transform-origin:0 0;transform:scale(var(--esc,.75))}
form .tqb button.sec{background:#fff;color:var(--brand-dark);box-shadow:inset 0 0 0 2px var(--add-border)}form .tqb button.sec:hover{background:var(--tint-hover)}form .tqb button:disabled{box-shadow:none;background:#d9c6b8;color:#5d3a33}
.tarjeta{width:105mm;height:148mm;background:#fff;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;text-align:center;padding:11mm 9mm 10mm;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#2a1a1a;line-height:1.3;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tarjeta *{margin:0;max-width:none}.tarjeta:before,.tarjeta:after{content:"";position:absolute;left:0;right:0;height:4mm;background:var(--marca)}.tarjeta:before{top:0}.tarjeta:after{bottom:0}
.tarjeta .nombre{font:500 22pt/1.02 Fraunces,Georgia,serif;letter-spacing:-.02em;color:var(--marca-txt);max-width:87mm;text-wrap:balance;overflow-wrap:anywhere}
.tarjeta .nombre.m{font-size:18pt}.tarjeta .nombre.s{font-size:15pt}.tarjeta .nombre.xs{font-size:13pt}
.tarjeta .sub{font-size:9.5pt;margin-top:2mm;color:#4a3a36}
.tarjeta .qr{margin-top:5mm;width:56mm;height:56mm;flex:none;border:.6mm solid var(--marca);border-radius:4mm;background:#fff;display:grid;place-items:center}
.tarjeta .qr svg{width:50mm;height:50mm;display:block}
.tarjeta .frase{font:500 15pt/1.12 Fraunces,Georgia,serif;letter-spacing:-.01em;margin-top:5mm;max-width:80mm;text-wrap:balance}
.tarjeta .pasos{display:flex;gap:2.5mm;justify-content:center;margin-top:3.5mm;font-size:8pt;line-height:1.25;color:#3d2e2b}
.tarjeta .pasos span{flex:1;max-width:27mm}
.tarjeta .pasos b{display:block;width:5mm;height:5mm;line-height:5mm;border-radius:50%;margin:0 auto 1mm;background:var(--marca);color:var(--marca-on);font-size:7.5pt}
.tarjeta .url{margin-top:auto;font-size:8.5pt;color:#3d2e2b}.tarjeta .url strong{font-size:inherit;letter-spacing:0;text-transform:none;color:#2a1a1a;word-break:break-all}
.tarjeta .nota{margin-top:1.5mm;font-size:8.5pt;font-weight:600}
#tarjetas.a4{display:grid;grid-template-columns:105mm 105mm;grid-template-rows:148mm 148mm;width:210mm;height:297mm}
#tarjetas.a4 .tarjeta{outline:.2mm dashed #b9aea8;outline-offset:-.1mm}
@media screen{#tarjetas{display:none!important}}
@media print{html.imp,html.imp body{margin:0;padding:0;background:#fff}html.imp body>*:not(#tarjetas){display:none!important}}`
document.head.append(css)
// Enlace de la carta: https obligatorio; sin esquema, se completa con https://.
function cartaUrl(){
let v=tqUrl.value.trim()
if(!v)return{}
if(!/^[a-z][a-z0-9+.-]*:/i.test(v))v='https://'+v
let u;try{u=new URL(v)}catch(e){return{err:'Revisá el enlace: copialo completo desde el navegador.'}}
if(u.protocol!='https:')return{err:'Usá el enlace que empieza con https://'}
if(!/\.[a-z]{2,}$/i.test(u.hostname)||u.username||u.password)return{err:'Revisá el enlace: copialo completo desde el navegador.'}
if(/^(www\.)?hornopedidos\.pages\.dev$/i.test(u.hostname)||/\/catalogo-pasteleria-whatsapp(\/|$)/i.test(u.pathname))return{err:'Ese es el enlace de HornoPedidos. Pegá el de tu carta publicada.'}
// El QR tiene que abrir la carta, no el chat ni un perfil (Operaciones, r184).
if(/(^|\.)(wa\.me|whatsapp\.com|instagram\.com|facebook\.com|fb\.com|fb\.me|tiktok\.com|x\.com|twitter\.com|threads\.net|linktr\.ee)$/i.test(u.hostname))return{err:'Ese enlace abre WhatsApp o una red social, no tu carta. Pegá el enlace de tu carta publicada.'}
u.hash='';u.searchParams.delete('src')
const qr=new URL(u.href);qr.searchParams.set('src','qr')
return{url:u.href,qr:qr.href,corto:(u.host+u.pathname).replace(/\/$/,'')+u.search,largo:qr.href.length>100}}
// Matriz del QR → SVG (tramos horizontales) y PNG.
function qrMatriz(texto){const q=qrcode(0,'M');q.addData(texto);q.make();const n=q.getModuleCount(),m=[];for(let r=0;r<n;r++){m.push([]);for(let c=0;c<n;c++)m[r].push(q.isDark(r,c))}return m}
function qrSvg(m){
const z=4,N=m.length+2*z;let d=''
m.forEach((fila,r)=>{for(let c=0;c<fila.length;){if(!fila[c]){c++;continue}let k=c;while(k<fila.length&&fila[k])k++;d+='M'+(c+z)+' '+(r+z)+'h'+(k-c)+'v1h-'+(k-c)+'z';c=k}})
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+N+' '+N+'" shape-rendering="crispEdges"><rect width="'+N+'" height="'+N+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
function marca(){
const c=rgb(form.elements.color.value),W=[255,255,255],K=[0,0,0]
let txt=c;for(let t=.1;ratio(txt,W)<7&&t<=1;t+=.1)txt=mix(c,K,t)   // nombre: ≥ 7:1 sobre blanco
return{'--marca':form.elements.color.value,'--marca-txt':hex(txt),'--marca-on':ratio(c,W)>=ratio(c,rgb('#2a1a1a'))?'#fff':'#2a1a1a'}}
function tarjeta(info,svg){
const t=document.createElement('div'),nombre=form.elements.shop.value.trim()||'Tu pastelería',sub=form.elements.sub.value.trim(),nota=form.elements.nota.value.trim()
t.className='tarjeta'
for(const[k,v]of Object.entries(marca()))t.style.setProperty(k,v)
t.innerHTML='<p class="nombre"></p><p class="sub"></p><div class="qr" role="img"></div><p class="frase">Escaneá y hacé tu pedido por WhatsApp</p><div class="pasos"><span><b>1</b>Elegí productos y día de retiro</span><span><b>2</b>Se abre WhatsApp con tu pedido escrito</span><span><b>3</b>Lo enviás y te confirmamos</span></div><p class="url">o entrá a <strong></strong></p><p class="nota"></p>'
const h=t.querySelector('.nombre');h.textContent=nombre;h.classList.add(nombre.length>45?'xs':nombre.length>30?'s':nombre.length>18?'m':'l')
if(sub)t.querySelector('.sub').textContent=sub;else t.querySelector('.sub').remove()
if(nota)t.querySelector('.nota').textContent=nota;else t.querySelector('.nota').remove()
const box=t.querySelector('.qr');box.innerHTML=svg;box.setAttribute('aria-label','Código QR que abre la carta de '+nombre)
t.querySelector('.url strong').textContent=info.corto
return t}
let tqInfo={},tqSvg='',tqM=null
function tqUpdate(){
tqInfo=cartaUrl()
tqHint.classList.toggle('err',!!tqInfo.err)
tqHint.textContent=tqInfo.err||(tqInfo.url?(tqInfo.largo?'Tu enlace es largo: conviene acortarlo para que el QR se lea mejor. ':'')+'Al escanearlo se abre tu carta, y el pedido llega con «(pedido desde la tarjeta QR)».':TQ_HINT)
tqBtns.forEach(b=>b.disabled=!tqInfo.url)
if(tqInfo.url){tqM=qrMatriz(tqInfo.qr);tqSvg=qrSvg(tqM);by('tqprev').replaceChildren(tarjeta(tqInfo,tqSvg));escala()}
else{tqM=null;tqSvg='';by('tqprev').replaceChildren()}}
// Vista previa = la misma tarjeta de 105 × 148 mm que se imprime, reducida al ancho disponible (Diseño, r183).
function escala(){const p=by('tqprev'),t=p.firstElementChild;if(t&&t.offsetWidth)p.style.setProperty('--esc',p.clientWidth/t.offsetWidth)}
if(window.ResizeObserver)new ResizeObserver(escala).observe(by('tqprev'))
tq.addEventListener('input',e=>{e.stopPropagation();tqUpdate()})
form.elements.color.addEventListener("input",tqUpdate)   // el color corta la propagación en builder.js
form.addEventListener('input',e=>{if(!tq.contains(e.target))tqUpdate()})
// Imprimir: una tarjeta A6 o cuatro en una hoja A4 con línea de corte. Imprimí al 100 % (tamaño real).
function imprimir(copias){
if(!tqInfo.url)return
by('tarjetas')?.remove();by('tarjeta-page')?.remove()
const hoja=document.createElement('div');hoja.id='tarjetas';if(copias==4)hoja.className='a4'
for(let i=0;i<copias;i++)hoja.append(tarjeta(tqInfo,tqSvg))
const page=document.createElement('style');page.id='tarjeta-page'
page.textContent=copias==4?'@page{size:210mm 297mm;margin:0}':'@page{size:105mm 148mm;margin:0}'
document.head.append(page);document.body.append(hoja);document.documentElement.classList.add('imp')
const fin=()=>{document.documentElement.classList.remove('imp');hoja.remove();page.remove();removeEventListener('afterprint',fin)}
addEventListener('afterprint',fin)
print()}
const nombreArchivo=()=>'qr-'+((form.elements.shop.value||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'carta')
function bajar(blob,ext){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombreArchivo()+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
by('tqa6').onclick=()=>imprimir(1)
by('tqa4').onclick=()=>imprimir(4)
by('tqsvg').onclick=()=>tqSvg&&bajar(new Blob([tqSvg],{type:'image/svg+xml'}),'svg')
by('tqpng').onclick=()=>{
if(!tqM)return
const z=4,N=tqM.length+2*z,s=Math.max(8,Math.ceil(1200/N)),cv=document.createElement('canvas'),x=cv.getContext('2d')
cv.width=cv.height=N*s;x.fillStyle='#fff';x.fillRect(0,0,N*s,N*s);x.fillStyle='#000'
tqM.forEach((fila,r)=>fila.forEach((on,c)=>on&&x.fillRect((c+z)*s,(r+z)*s,s,s)))
cv.toBlob(b=>bajar(b,'png'),'image/png')}
tqUpdate()
