/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { NOMBRE_PRODUCTO } from './src/config/constantes'

// ALIAS @/ → src/ (el mismo de tsconfig.app.json)
const ALIAS_SRC = { '@': fileURLToPath(new URL('./src', import.meta.url)) }

// PUERTO DE DESARROLLO POR DEFECTO SI PUERTO_DEV NO ESTÁ DEFINIDO (VER .env.example)
const PUERTO_DEV_POR_DEFECTO = 5173

// CUÁNTO DEBE LLEVAR SIN CAMBIAR UN ARCHIVO PARA DARLO POR ESCRITO (MS)
const ESPERA_DE_ESCRITURA = { stabilityThreshold: 200, pollInterval: 50 }

// EL <title> DE index.html SALE DE NOMBRE_PRODUCTO, PARA QUE EL NOMBRE NO QUEDE ESCRITO DOS VECES
const MARCA_NOMBRE_PRODUCTO = '%NOMBRE_PRODUCTO%'
const ponerNombreDelProducto = {
  name: 'nombre-del-producto',
  transformIndexHtml: (html: string) => html.replace(MARCA_NOMBRE_PRODUCTO, NOMBRE_PRODUCTO),
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const puertoDev = Number(env.PUERTO_DEV) || PUERTO_DEV_POR_DEFECTO

  return {
    plugins: [react(), ponerNombreDelProducto],
    resolve: { alias: ALIAS_SRC },
    server: {
      port: puertoDev,
      // Sin esto, en Windows el servidor puede leer un archivo a medio escribir (vacío), guardarlo así y
      // dejar la página en blanco: se espera a que la escritura termine antes de releerlo
      watch: { awaitWriteFinish: ESPERA_DE_ESCRITURA },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      globals: false,
      // Mismo motivo: los tests con jsdom son lentos al arrancar bajo carga
      testTimeout: 15000,
      // Los tests de tokens y de estilos leen el CSS como texto (?raw); sin esto Vitest lo vacía.
      css: { include: [/tokens\.css/, /estilos\.css/] },
    },
  }
})
