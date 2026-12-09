// Falla si hay colores literales (#rgb, #rrggbb, rgb(, hsl() en src/ fuera de las hojas de colores
// (tokens.css, follaje.tokens.css y sectores.tokens.css).
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const RAIZ_SRC = resolve('src')
const ARCHIVOS_PERMITIDOS = ['tokens.css', 'follaje.tokens.css', 'sectores.tokens.css'].map(
  (nombre) => join(RAIZ_SRC, 'styles', nombre),
)
const PATRON_COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g

function* listarArchivos(directorio) {
  for (const entrada of readdirSync(directorio, { withFileTypes: true })) {
    const ruta = join(directorio, entrada.name)
    if (entrada.isDirectory()) yield* listarArchivos(ruta)
    else yield ruta
  }
}

const infracciones = []
for (const ruta of listarArchivos(RAIZ_SRC)) {
  if (ARCHIVOS_PERMITIDOS.includes(ruta)) continue
  // Los archivos binarios (audio, imágenes, fuentes) no son texto: leerlos como texto da falsos positivos
  if (/\.(mp3|gif|png|jpe?g|webp|woff2?)$/i.test(ruta)) continue
  // Los logos oficiales de terceros (carpetas `recursos/`) se usan tal cual, con sus colores
  if (/.svg$/.test(ruta) && ruta.split(sep).includes('recursos')) continue
  readFileSync(ruta, 'utf8')
    .split(/\r?\n/)
    .forEach((linea, indice) => {
      if (PATRON_COLOR.test(linea)) {
        infracciones.push(
          `${relative(process.cwd(), ruta).split(sep).join('/')}:${indice + 1}: ${linea.trim()}`,
        )
      }
      PATRON_COLOR.lastIndex = 0
    })
}

if (infracciones.length > 0) {
  console.error('Colores literales fuera de tokens.css, follaje.tokens.css y sectores.tokens.css:')
  infracciones.forEach((infraccion) => console.error(`  ${infraccion}`))
  process.exit(1)
}
console.log('verificar:colores OK')
