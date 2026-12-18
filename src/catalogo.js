const by=id=>document.getElementById(id)
const products=/*P*/[["Brownies × 6",15000],["Lemon pie",22000],["Cookies × 4",9000]]/*P*/
const qty=products.map(()=>0)
// Seña sugerida por la pastelería (0, 30 o 50 %), número de pedido corto y origen QR (T33). Nada sale del dispositivo.
let sena=/*S*/0/*S*/
// Número nuevo para cada pedido enviado, distinto del anterior (Operaciones, r184).
const nuevoPedido=(prev)=>{let n;do n=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);while(n===prev);return n}
let pedido=nuevoPedido()
const desdeQR=new URLSearchParams(location.search).get('src')=='qr'
// Seña redondeada a pesos enteros; el saldo es siempre total − seña. En líneas separadas para que no se corte en el celular (Diseño, r183).
const señaSaldo=total=>{if(!sena)return '';const s=Math.round(total*sena/100);return '\nSeña ('+sena+' %): '+money(s)+'\nSaldo al retirar: '+money(total-s)}
const money=n=>'$'+n.toLocaleString('es-AR')
const DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado']
const art=['<path fill="#6f3523" d="M8 28L40 12 72 26V52L40 67 8 54Z"/><path fill="#a65836" d="M8 28L40 12 72 26 40 42Z"/><path stroke="#ffe1ac" stroke-width="5" d="M27 25l7 4m11-9-3 4m9 6 5-3"/>','<path fill="#c67940" d="M7 34Q40 9 73 34L66 54Q40 68 14 54Z"/><ellipse fill="#ffd456" cx="40" cy="34" rx="33" ry="15"/><path fill="#fff9e1" stroke="#d4a367" d="M13 34Q16 22 24 16L30 25 42 9 52 24 58 18 67 34Q40 48 13 34"/>','<circle fill="#ae5a2e" cx="33" cy="33" r="25"/><circle fill="#efac58" cx="48" cy="45" r="25"/><path stroke="#673123" stroke-linecap="round" stroke-width="7" d="M17 30h1m9-12h1m11 22h1m14-9h1m4 17h1m-16 9h1"/>']
// Ilustración según el nombre del producto (no por posición). Sin coincidencia: sin ilustración y sin hueco.
const artFor=name=>{const n=name.toLowerCase();return /brownie/.test(n)?art[0]:/pie|tarta|lemon/.test(n)?art[1]:/cookie|galleta/.test(n)?art[2]:''}
const date=by('date'),send=by('send')
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const dm=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')
const picked=()=>{if(!date.value||!date.validity.valid)return null;const[y,m,d]=date.value.split('-').map(Number);return new Date(y,m-1,d)}
const say=t=>{by('sr').textContent='';setTimeout(()=>by('sr').textContent=t,50)}
;[1,2,3].forEach(n=>{
const d=new Date();d.setDate(d.getDate()+n)
if(n==1)date.min=iso(d)
const b=document.createElement('button'),day=DAYS[d.getDay()]
b.type='button';b.className='chip';b.dataset.v=iso(d)
b.innerHTML='<span>'+(n==1?'Mañana':day[0].toUpperCase()+day.slice(1))+'</span><b>'+day.slice(0,3)+' '+d.getDate()+'</b>'
b.onclick=()=>{date.value=b.dataset.v;date.hidden=true;update()}
by('chips').append(b)})
by('other').onclick=()=>{date.hidden=false;date.focus();try{date.showPicker()}catch(e){}}
date.onchange=date.oninput=update
function render(){
by('items').replaceChildren()
products.forEach(([name,price],i)=>{
if(!name)return
const row=document.createElement('article')
row.dataset.i=i
const a=artFor(name)
row.innerHTML=(a?'<svg aria-hidden="true" viewBox="0 0 80 80">'+a+'</svg>':'')+'<div><b></b><br><span></span></div><div class="ctl"></div>'
row.querySelector('b').textContent=name
row.querySelector('span').textContent=money(price)
by('items').append(row)})
update()}
function controls(row){
const i=+row.dataset.i,name=products[i][0],c=row.querySelector('.ctl')
c.innerHTML=qty[i]?'<button type="button" class="minus">−</button><span class="n">'+qty[i]+'</span><button type="button" class="plus">+</button>':'<button type="button" class="add">Agregar</button>'
c.querySelectorAll('button').forEach(b=>{
b.setAttribute('aria-label',{minus:'Restar ',plus:'Sumar ',add:'Agregar '}[b.className]+name)
b.onclick=()=>{
qty[i]=Math.max(0,Math.min(99,qty[i]+(b.className=='minus'?-1:1)))
update();say(name+': '+qty[i])
;(c.querySelector('.'+(b.className=='add'?'plus':b.className))||c.querySelector('button')).focus()}})}
function update(){
let total=0,units=0,lines=[]
products.forEach(([name,price],i)=>{if(!name)qty[i]=0;total+=price*qty[i];units+=qty[i];if(qty[i])lines.push(qty[i]+' × '+name)})
document.querySelectorAll('#items article').forEach(controls)
document.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==date.value))
const d=picked()
if(d)by('when').classList.remove('need')
by('msg').textContent=total?'¡Hola! Quisiera pedir '+lines.join(', ')+'.\nRetiro: '+(d?DAYS[d.getDay()]+' '+dm(d):'elegí una fecha')+' · Total: '+money(total)+señaSaldo(total)+'\nPedido N.º '+pedido+' · ¿Me confirmás disponibilidad?'+(desdeQR?'\n(pedido desde la tarjeta QR)':''):'Sumá un producto para ver el mensaje.'
by('sum').innerHTML=total?units+(units>1?' productos':' producto')+'<b>'+money(total)+'</b>':'Sumá un producto para pedir'
by('bar').classList.toggle('empty',!total)
send.disabled=!total}
send.onclick=()=>{
if(!picked()){
by('when').classList.add('need')
by('when').scrollIntoView({behavior:'smooth',block:'center'})
;(date.hidden?document.querySelector('.chip'):date).focus({preventScroll:true})
say('Elegí cuándo lo retirás')
return}
if(send.dataset.phone){location.href='https://wa.me/'+send.dataset.phone+'?text='+encodeURIComponent(by('msg').textContent);pedido=nuevoPedido(pedido);update()}
else{const m=by('msg');m.classList.remove('flash');void m.offsetWidth;m.classList.add('flash');m.scrollIntoView({behavior:'smooth',block:'center'});say('Vista previa: así te llega el pedido por WhatsApp')}}
render()
