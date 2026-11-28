# Ding Dong — Landing y formulario de contacto

Landing estática independiente del repositorio principal. El formulario entrega las solicitudes a Telegram mediante un Cloudflare Worker.

## 1. Crear el bot de Telegram

1. Abrí [@BotFather](https://t.me/BotFather), enviá `/newbot` y seguí los pasos.
2. Guardá el token. **No lo publiques ni lo agregues al HTML o al repositorio.**
3. Abrí el chat con tu nuevo bot y enviá `/start`.
4. Abrí `https://api.telegram.org/botTOKEN/getUpdates` (reemplazá `TOKEN` por el token real) y buscá `message → chat → id`. Ese número es tu `chat_id`.
5. Si `getUpdates` está vacío, enviá otro mensaje al bot y volvé a consultar.

## 2. Desplegar el Worker gratuito

1. Creá una cuenta en [Cloudflare](https://dash.cloudflare.com/).
2. Entrá en **Workers & Pages** y creá un Worker.
3. Podés copiar `worker/src/index.js` en el editor web o desplegar desde esta carpeta usando Wrangler.
4. Configurá `ALLOWED_ORIGIN` con el origen exacto de GitHub Pages, por ejemplo `https://TU-USUARIO.github.io` (sin ruta final del repositorio).
5. Agregá estos secretos al Worker: `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`.

Con Wrangler, desde la carpeta `worker/`:
```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler deploy
```
Wrangler te pedirá cada valor de forma interactiva. No escribas esos valores en `wrangler.toml`.

Antes de desplegar, reemplazá el origen de ejemplo en `worker/wrangler.toml`. Si usás el editor web de Cloudflare, agregá `ALLOWED_ORIGIN` como variable de entorno.

## 3. Conectar el HTML

Cloudflare te dará una URL parecida a `https://ding-dong-contact.TU-CUENTA.workers.dev`.
En `index.html`, reemplazá:
```js
const API_ENDPOINT = "https://REEMPLAZAR-POR-TU-WORKER.workers.dev";
```
por la URL real del Worker. Luego subí el HTML actualizado a la raíz del repositorio GitHub.

## 4. Publicar en GitHub Pages

1. Creá un repositorio independiente, por ejemplo `ding-dong-web`.
2. Subí `index.html` a la raíz.
3. Activá **Settings → Pages → Deploy from a branch → main → /(root)**.
4. Verificá que `ALLOWED_ORIGIN` coincida exactamente con el origen publicado.

## Seguridad y límites

- El token del bot y el chat ID nunca se incluyen en el HTML: quedan guardados en el Worker.
- El Worker valida origen, método, formato, campos, longitudes y un campo trampa anti-bots.
- No se almacena información en una base de datos: cada solicitud se envía a Telegram.
- La protección anti-spam incluida es básica. Si recibís abuso, se puede sumar Cloudflare Turnstile y/o limitación de frecuencia.
- Workers Free tiene límites de uso; revisá la documentación vigente antes de publicar.
- Mientras `API_ENDPOINT` tenga el valor de ejemplo, el formulario no enviará solicitudes.
