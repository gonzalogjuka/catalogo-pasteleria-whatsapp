const form=by('editor'),phone=form.elements.phone
// Hasta 3 productos (gratis). Para armar catálogos pagos: HornoPedidos.html?productos=12
const MAX=Math.min(12,Math.max(3,Number(new URLSearchParams(location.search).get('productos'))||3))
while(products.length<MAX){products.push(['',0]);qty.push(0)}
if(MAX>3)by('hint').textContent='Cargá hasta '+MAX+' productos. Usá pesos enteros. Para no usar uno, borrá su nombre.'
products.forEach(([name,price],i)=>{
const field=document.createElement('div')
field.innerHTML='<label>Producto '+(i+1)+'<input maxlength="40" name="p'+i+'"></label><label>Precio en pesos<input type="number" min="1" max="99999999" step="1" name="v'+i+'"></label>'
field.querySelector('input').value=name
if(price)field.querySelectorAll('input')[1].value=price
by('fields').append(field)})
form.elements.p0.required=true
// WhatsApp: acepta "+54 9 11 2345-6789", "011 15 2345-6789", "11 2345 6789"… y lo lleva a 5491123456789.
function normPhone(v){
const raw=v.trim(),intl=/^(\+|00)/.test(raw)
let d=raw.replace(/\D/g,'').replace(/^00/,'')
if(intl&&!d.startsWith('54'))return /^\d{8,15}$/.test(d)?d:''
let n=d.startsWith('54')&&d.length>=12?d.slice(2).replace(/^9/,''):d
n=n.replace(/^0/,'')
if(n.length==12)for(const i of [2,3,4])if(n.substr(i,2)=='15'){n=n.slice(0,i)+n.slice(i+2);break}
return /^\d{10}$/.test(n)?'549'+n:''}
function checkPhone(){
const n=normPhone(phone.value)
phone.setCustomValidity(!phone.value.trim()?'Ingresá el WhatsApp del negocio.':n?'':'Revisá el número: código de área y número, sin 0 ni 15. Ejemplo: 11 2345-6789.')
by('phonehint').textContent=n?'Tus clientes van a escribir a +'+n+'.':'Sin 0 ni 15. Si es de otro país, empezá con +.'
return n}
phone.oninput=checkPhone
checkPhone()
// Color de marca → variables CSS con contraste suficiente.
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const lum=c=>{const[r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)}
function theme(h){
const c=rgb(h),W=[255,255,255],K=[0,0,0],ink=rgb('#401f21'),tint=mix(c,W,.85)
const light=ratio(c,W)<ratio(c,ink)
let dark=c;for(let t=.1;ratio(dark,tint)<4.5&&t<=1;t+=.1)dark=mix(c,K,t)
// Contraste (Diseño, r16): texto de Pedir y + ≥ 4.5:1, borde de Agregar ≥ 3:1 contra blanco, Pedir visible sobre la barra.
const on=light?ink:W;let btn=c;for(let t=.05;ratio(on,btn)<4.5&&t<=1;t+=.05)btn=mix(c,light?W:K,t)
const border=ratio(c,tint)>=3?c:dark   // borde visible (≥3:1) contra el fondo real (del tono claro al blanco)
const vars={'--brand':h,'--brand-btn':hex(btn),'--brand-hover':hex(light?mix(btn,W,.3):mix(btn,K,.3)),'--brand-dark':hex(dark),'--tint':hex(tint),'--tint-hover':hex(mix(c,W,.75)),'--add-bg':hex(mix(c,W,.9)),'--add-border':hex(border),'--plus-ring':Math.min(ratio(btn,W),ratio(btn,tint))<3?'inset 0 0 0 2px '+hex(border):'none','--bar-ring':ratio(btn,ink)<2?'inset 0 0 0 2px #fff8eb':'none','--on-brand':light?'#401f21':'#fff'}
for(const k in vars)document.documentElement.style.setProperty(k,vars[k])}
form.elements.color.oninput=e=>{theme(e.target.value);e.stopPropagation()}
form.oninput=()=>{
by('demo').querySelector('h3').textContent=form.elements.shop.value
products.forEach((p,i)=>{
p[0]=form.elements['p'+i].value.trim();p[1]=Number(form.elements['v'+i].value)||0
form.elements['v'+i].required=!!p[0]   // el precio solo es obligatorio si el producto tiene nombre
if(!p[0])qty[i]=0})
render()}
form.oninput()
form.onsubmit=e=>{
e.preventDefault()
form.oninput()
const tel=checkPhone()
if(!form.reportValidity()||!products[0][0]||!tel)return
const root=document.documentElement.cloneNode(true)
for(const s of ['#editor','#builder','header','meta[name=description]'])root.querySelector(s)?.remove()
root.querySelector('title').textContent=form.elements.shop.value
root.querySelector('strong').textContent='Elegí tu pedido'
for(const s of ['#items','#msg','#chips','#sum','#sr'])root.querySelector(s).replaceChildren()
root.querySelector('#date').hidden=true
for(const s of ['#bar','#msg','#when'])root.querySelector(s).className=''
root.querySelector('#send').dataset.phone=tel
// Nombres intactos (&, <, >, comillas): JSON con < escapado para que nada cierre el <script>; se muestran con textContent.
const list=JSON.stringify(products.filter(p=>p[0]).map(([n,v])=>[n,v])).replace(/</g,'\\u003c')
const script=root.querySelector('#catalogo')
script.textContent=script.textContent.replace(/\/\*P\*\/[\s\S]*?\/\*P\*\//,()=>'/*P*/'+list+'/*P*/')
const a=document.createElement('a')
a.href=URL.createObjectURL(new Blob(['<!doctype html>',root.outerHTML],{type:'text/html;charset=utf-8'}))
a.download='mi-catalogo.html'
a.click()
setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
