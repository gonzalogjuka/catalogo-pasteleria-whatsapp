// qrcode-generator 1.4.4 (MIT, vendor/qrcode-generator) recortado para embeber en HornoPedidos.html (T33).
// Se quita lo que el generador no usa (tablas, imágenes GIF, texto ASCII, modos numérico, alfanumérico y kanji, envoltorio de módulos)
// y se deja solo el modo Byte con UTF-8. El recorte es determinista y falla si cambia el original.
import {readFileSync} from "node:fs"
import {createHash} from "node:crypto"
const ORIGINAL='18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780'
const SEP='  //---------------------------------------------------------------------\n  // '
export function qrLib(){
let s=readFileSync(new URL('../vendor/qrcode-generator/qrcode.js',import.meta.url),'utf8').replace(/\r\n/g,'\n')
const h=createHash('sha256').update(s).digest('hex')
if(h!==ORIGINAL)throw Error('qrlib: vendor/qrcode-generator/qrcode.js no es la 1.4.4 esperada ('+h+')')
const cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error('qrlib: no se encontró '+(i<0?a:b));s=s.slice(0,i)+s.slice(j)}
cut('    _this.createTableTag = function','    return _this;\n  };\n\n'+SEP+'qrcode.stringToBytes\n')
cut(SEP+'qrcode.createStringToBytes',SEP+'QRMode\n')
cut(SEP+'qrNumber\n',SEP+'qr8BitByte\n')
cut(SEP+'qrKanji\n',SEP+'returns qrcode function.')
const umd=s.indexOf('(function (factory) {');if(umd<0)throw Error('qrlib: sin envoltorio');s=s.slice(0,umd)
const sw=/switch\(mode\) \{[\s\S]*?default :\n\s*throw 'mode:' \+ mode;\n\s*\}/
if(!sw.test(s))throw Error('qrlib: no se encontró el switch de addData');s=s.replace(sw,"if (mode != 'Byte') throw 'mode:' + mode;\n      newData = qr8BitByte(data);")
const [cabecera,...resto]=s.split('\nvar qrcode = function() {')
if(resto.length!==1)throw Error('qrlib: cabecera inesperada')
const cuerpo=('var qrcode = function() {'+resto[0]).replace(/\/\*\*[\s\S]*?\*\//g,'').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('//')).join('\n')
for(const x of ['createImgTag','gifImage','qrKanji','qrNumber','qrAlphaNum','createStringToBytes','define.amd'])if(cuerpo.includes(x))throw Error('qrlib: quedó '+x)
return cabecera.trim()+'\n// Recortada para HornoPedidos (tools/qrlib.mjs): solo modo Byte con UTF-8. Licencia completa: vendor/qrcode-generator/LICENSE.\n'+cuerpo+"\nqrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']"}
