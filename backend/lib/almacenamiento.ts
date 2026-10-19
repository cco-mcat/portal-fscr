import { mkdir, writeFile } from "fs/promises";
import path from "path";

// Reemplaza al subida a Dropbox: los logos quedan en disco del propio VPS,
// en una carpeta persistida fuera de la imagen de Docker (ver
// docker-compose.yml, volumen montado en UPLOADS_DIR) para que sobrevivan a
// cada `docker compose up --build`. Nginx sirve /uploads/* directo desde esa
// misma carpeta (ver conf del VPS) sin pasar por Node — una vuelta menos de
// red y de proceso comparado con la llamada a la API de Dropbox de antes.
const UPLOADS_DIR = process.env.UPLOADS_DIR ?? "/app/uploads";

// URL pública con la que este mismo backend se ve desde afuera — necesaria
// porque el frontend (cPanel, origen distinto) consume logoUrl como <img
// src> absoluto; una ruta relativa como "/uploads/..." resolvería contra el
// origen del FRONTEND, no del backend.
function obtenerUrlPublicaBackend(): string {
  const base = process.env.BACKEND_PUBLIC_URL;
  if (!base) {
    throw new Error("Falta BACKEND_PUBLIC_URL en el entorno del backend.");
  }
  return base.replace(/\/$/, "");
}

/** Guarda un logo en disco y devuelve la URL pública absoluta para usarla
 *  directo como src de <img>. */
export async function guardarLogo(archivo: Buffer, nombreArchivo: string): Promise<string> {
  const carpetaLogos = path.join(UPLOADS_DIR, "logos");
  await mkdir(carpetaLogos, { recursive: true });

  const rutaDestino = path.join(carpetaLogos, nombreArchivo);
  await writeFile(rutaDestino, archivo);

  return `${obtenerUrlPublicaBackend()}/uploads/logos/${nombreArchivo}`;
}
