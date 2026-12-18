// Genera HornoPedidos.html (generador + catálogo descargable). Uso, desde la raíz del repo: node tools/make.mjs
// Base (head y estilos): src/base.html. Catálogo: src/catalogo.{css,js}. Editor: src/builder.js.

import {readFileSync,writeFileSync} from "node:fs"
import {qrLib} from "./qrlib.mjs"
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')
const src=f=>read(f).trim()
let html=read('base.html')+'<header>'
const must=(re,to)=>{if(!(typeof re=='string'?html.includes(re):re.test(html)))throw Error('make.mjs: no se encontró '+re);html=html.replace(re,()=>to)}
must('initial-scale=1"','initial-scale=1,viewport-fit=cover"')
// Colores de marca: la base usa variables CSS (definidas en src/catalogo.css, ajustables desde el editor).
for(const [a,b] of [['em{color:#b83626','em{color:var(--brand)'],['background:#b83626;color:white','background:var(--brand-btn);color:var(--on-brand)'],['background:#80271e','background:var(--brand-hover)'],['a{color:#aa3025','a{color:var(--brand-dark)'],['linear-gradient(#ffe3d9','linear-gradient(var(--tint)']])must(a,b)
if(/#b83626|#80271e|#aa3025|#ffe3d9/.test(html.split('</style>')[0]))throw Error('make.mjs: quedó un color de marca fijo en la base')
must('</style>',src('catalogo.css')+'\n</style>')
must(/<header>[\s\S]*$/,`<header><b class="logo">✳ HornoPedidos</b><a href="https://hornopedidos.pages.dev/HornoPedidos">Versión original en hornopedidos.pages.dev</a></header>
<main><section><form id="editor"><h3>Armá tu carta</h3>
<label>Nombre del negocio<input required maxlength="60" name="shop" value="Pastelería Mora"></label>
<label>WhatsApp comercial, con código de área<input required name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="11 2345-6789" aria-describedby="phonehint"></label>
<small id="phonehint">Sin 0 ni 15. Si es de otro país, empezá con +.</small>
<label>Color de tu marca<input name="color" type="color" value="#b83626"></label>
<label>Seña para confirmar el pedido<select name="sena" aria-describedby="senahint"><option value="0">Sin seña</option><option value="30">30 % del total</option><option value="50">50 % del total</option></select></label>
<small id="senahint">Si elegís una seña, el mensaje muestra cuánto pagar ahora y el saldo al retirar.</small>
<p id="hint">Elegí hasta tres productos. Usá pesos enteros. Para no usar uno, borrá su nombre.</p>
<div id="fields"></div>
<button>Descargar mi carta</button>
<small>Tu carta incluye tu número comercial. Compartila solo si querés hacerlo público. Se arma en tu dispositivo.</small>
<fieldset id="tq"><legend>Tarjeta para el mostrador (QR)</legend>
<p>Cuando tu carta esté publicada, armá una tarjeta con QR para el mostrador o tus paquetes. Tus clientes la escanean y piden por WhatsApp.</p>
<label>Enlace de tu carta publicada<input name="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="300" placeholder="Pegá acá el enlace de tu carta" aria-describedby="tqhint"></label>
<small id="tqhint" aria-live="polite"></small>
<label>Frase debajo del nombre (opcional)<input name="sub" maxlength="40" placeholder="Tortas y postres por encargo"></label>
<label>Nota (opcional)<input name="nota" maxlength="50" placeholder="Pedidos con 48 h de anticipación"></label>
<div id="tqprev"></div>
<div class="tqb"><button type="button" id="tqa6">Imprimir tarjeta A6</button><button type="button" class="sec" id="tqa4">Imprimir 4 en una hoja A4</button><button type="button" class="sec" id="tqpng">Descargar QR</button><button type="button" class="sec" id="tqsvg">Descargar QR para imprenta</button></div>
<small>Imprimí al 100 % (tamaño real). El QR se arma en tu dispositivo.</small></fieldset></form>
<aside id="demo"><strong>Vista previa · Probá sumar productos</strong><h3>Pastelería Mora</h3>
<div id="items"></div>
<fieldset id="when"><legend>¿Cuándo lo retirás?</legend><div id="chips"></div>
<button type="button" class="link" id="other">Elegir otra fecha</button><input id="date" type="date" hidden aria-label="Fecha de retiro"></fieldset>
<output id="msg"></output>
<div id="sr" class="sr" aria-live="polite"></div>
<div id="bar"><p id="sum"></p><button id="send" data-phone="" aria-describedby="sum">Pedir por WhatsApp</button></div>
</aside></section></main>
<script id="catalogo">
${src('catalogo.js')}
</script><script id="builder">
${src('builder.js')}
</script><script id="qrlib">
${qrLib()}
</script><script id="tarjeta">
${src('tarjeta.js').replace('/*FRAUNCES*/',()=>readFileSync(new URL('../vendor/fraunces/fraunces-latin-500.woff2',import.meta.url)).toString('base64'))}
</script></html>`)
if(html.includes('/*FRAUNCES*/'))throw Error('make.mjs: falta la fuente de la tarjeta')
for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Function(m[1])
writeFileSync('HornoPedidos.html',html)
console.log('HornoPedidos.html generado')
