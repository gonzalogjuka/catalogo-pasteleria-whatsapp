// Genera index.html (landing + demo) para GitHub Pages a partir del worker de Sites.
// Uso: CONTACT_EMAIL=hola@ejemplo.com node scripts/landing.mjs ../web/worker/index.js
// Sin CONTACT_EMAIL, la sección de muestra lleva al generador gratuito (sin formulario).
// La página no guarda ni envía datos: la solicitud sale por el correo del cliente.
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const src = process.argv[2] || '../web/worker/index.js'
const app = (await import(pathToFileURL(resolve(src)).href)).default
let html = await (await app.fetch(new Request('https://example.org/'))).text()
const email = (process.env.CONTACT_EMAIL || '').trim()
if (email && !/^[^\s@"'<>]+@[^\s@"'<>]+\.[a-z]{2,}$/i.test(email)) throw Error('CONTACT_EMAIL inválido')
const must = (from, to) => { if (!html.includes(from)) throw Error('No encontrado: ' + from.slice(0, 60)); html = html.replace(from, to) }

// Sin métricas ni llamadas a servidor.
html = html.replace(/function track\(event\)\{[^\n]*\n/, 'function track(){}\n')
must('if(!navigator.webdriver)track(\'view\')\n', '')
must('<a href="#muestra">Muestra gratis ↘</a>', '<a href="HornoPedidos.html">Generador gratis</a> · <a href="#muestra">Muestra ↘</a>')

if (email) {
  must('Te mandamos una muestra por email.', 'Escribinos y te mandamos una muestra por email.')
  must(/<small>Al enviar aceptás[^<]*<\/small>/.exec(html)[0],
    '<small>Se abre tu app de correo con la solicitud lista para enviar a HornoPedidos. Esta página no guarda datos. Usamos tu email solo para responderte; podés pedir el borrado. No envíes datos de clientes.</small>')
  html = html.replace(/by\('lead'\)\.onsubmit=[\s\S]*?\n<\/script>/, `by('lead').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target))
location.href='mailto:${email}?subject='+encodeURIComponent('Muestra HornoPedidos · '+f.shop)+'&body='+encodeURIComponent(['Pastelería: '+f.shop,'Email: '+f.email,'Producto y precio: '+f.product,''].join(String.fromCharCode(10)))
by('status').textContent='Se abrió tu correo con la solicitud. Envíala para que la recibamos. Si no se abrió, escribinos a ${email}.'}
</script>`)
} else {
  html = html.replace(/<form id="lead">[\s\S]*?<\/form>/, '<aside><strong>Gratis · En tu dispositivo</strong><h3>Armá tu catálogo ahora</h3><p>Cargá tu marca, tu WhatsApp y tus productos. Descargás el archivo listo para compartir. No pedimos registro ni guardamos datos.</p><a class="cta" href="HornoPedidos.html">Abrir el generador →</a></aside>')
  must('Te mandamos una muestra por email. Si te gusta,', 'Probá el generador gratis. Si querés que lo armemos por vos,')
  html = html.replace(/by\('lead'\)\.onsubmit=[\s\S]*?\n<\/script>/, '</script>')
}
html = html.replace('<footer>', "<div style=\"margin:22px 0;padding:18px 0;border-block:1px dashed #bca99c\"><strong>¿Ya tenés un pedido?</strong> <a href=\"planilla-pedidos-tortas.html\">Calculá la seña y el saldo para el retiro →</a></div><footer>")
writeFileSync('index.html', html)
console.log('index.html generado', email ? 'con solicitud por email' : 'sin formulario (falta CONTACT_EMAIL)')
