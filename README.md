<p align="center">
  <a href="https://ag.tavardt.com/mx/">
    <img src="https://ag.tavardt.com/assets/img/tavardt-banner.png" alt="TAVARDT" width="1024" />
  </a>
</p>

# Framework Consent Mode v2 & LFPDPPP (`@tavardt-mx/consent-mode-v2-framework`)

[![CI](https://github.com/TAVARDT-Mexico/consent-mode-v2-lfpdppp-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/TAVARDT-Mexico/consent-mode-v2-lfpdppp-framework/actions/workflows/ci.yml)
[![TAVARDT Validador Web](https://img.shields.io/badge/TAVARDT-Validador%20Web-1e00ff.svg)](https://tools.tavardt.com/mx/validador-consent-mode-v2-lfpdppp/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), Reglamento de la LFPDPPP (Art. 14) y Lineamientos del Aviso de Privacidad: runtime en JavaScript sin dependencias + **Auditor CLI vía `npx`** + **GitHub Action**.

## Requisitos Legales Locales

" + "
".join(f"* {it}" for it in r['checklist_items']) + "

***

## 1. Audite su sitio en 5 segundos (CLI)

Sin clonar repositorios ni instalar dependencias:

```bash
npx @tavardt-mx/consent-mode-v2-framework https://ag.tavardt.com/mx/
```

### Ejemplo real de salida en terminal

```text
==============================================================
  TAVARDT: Auditor Consent Mode v2 & LFPDPPP
==============================================================
  Objetivo:  https://ag.tavardt.com/mx/
  Puntuación:   [####################] 100/100 (Nota A+)
  Estado:  CONFORME (>= 80)
--------------------------------------------------------------
  [OK]    Declaración consent default presente (+25 pts)
  [OK]    Orden de ejecución previo a GTM / gtag.js (+20 pts)
  [OK]    4 señales obligatorias v2 en "denied" (+25 pts)
  [OK]    ads_data_redaction & url_passthrough activos (+10 pts)
  [OK]    Sin píxeles de terceros disparando antes del consentimiento (+15 pts)
  [OK]    Referencia de Privacidad / LFPDPPP detectada (+5 pts)
--------------------------------------------------------------
  Validador web: https://tools.tavardt.com/mx/validador-consent-mode-v2-lfpdppp/
==============================================================
```

### Opciones del CLI (listo para CI/CD e informes)

* `--markdown`: genera tabla lista para Pull Requests, Notion o informes de cliente.
* `--json`: salida estructurada para automatizaciones y monitoreo.
* `--strict`: retorna código `1` si la puntuación es menor a `80`.

***

## 2. Automatización en GitHub Actions

Agregue a `.github/workflows/consent-audit.yml`:

```yaml
name: Consent Mode v2 Audit
on: [push, pull_request]

jobs:
  consent-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: TAVARDT-Mexico/consent-mode-v2-lfpdppp-framework@v1
        with:
          target: https://ag.tavardt.com/mx/
          strict: 'true'
          format: 'markdown'
```

***

## 3. Implementación del Runtime en `<head>`

Inserte `consent-mode-v2.js` estrictamente **antes** de Google Tag Manager o `gtag.js`:

```html
<script src="consent-mode-v2.js"></script>
```

### Bloqueo declarativo de píxeles de terceros (`Meta`, `TikTok`, `Hotjar`, etc.)

Los píxeles sin soporte nativo de Consent Mode deben usar `type="text/plain"` y `data-tavardt-consent`:

```html
<script type="text/plain" data-tavardt-consent="marketing">
  fbq('init', 'TU_PIXEL_ID');
  fbq('track', 'PageView');
</script>
```

### API en navegador / npm (persistencia automática y TypeScript)

```javascript
window.tavardtUpdateConsent({
  marketing: true,
  analytics: true,
  preferences: false
});

const current = window.tavardtGetConsent();
window.tavardtResetConsent();
```

O vía npm / bundler (incluye `index.d.ts`):

```bash
npm install @tavardt-mx/consent-mode-v2-framework
```

```ts
import TAVARDTConsent from '@tavardt-mx/consent-mode-v2-framework';

TAVARDTConsent.updateConsent({ marketing: true, analytics: true, preferences: false });
```

***

## 4. Pruebas Automatizadas

```bash
npm test
```

***

## 5. Preguntas Frecuentes (FAQ Legal y Técnico en México)

### 1. ¿Qué exige el Reglamento de la LFPDPPP (Art. 14) respecto a cookies y web beacons?

Exige informar en el Aviso de Privacidad qué tecnologías de rastreo se utilizan, qué datos recaban y ofrecer un mecanismo claro y sencillo para deshabilitarlas antes o en cualquier momento de la navegación.

### 2. ¿Cómo se vincula este framework con el Aviso de Privacidad Integral y Simplificado?

El Aviso de Privacidad debe permanecer visible y accesible desde la primera pantalla, mientras `consent-mode-v2.js` mantiene `denied` las etiquetas de publicidad y analítica hasta obtener la manifestación de voluntad del titular.

### 3. ¿Cómo respalda el runtime la revocación del consentimiento y los Derechos ARCO?

La función `window.tavardtResetConsent()` permite al titular revocar de inmediato su autorización de rastreo, borrando la persistencia en `localStorage` y enviando `denied` a GTM.

### 4. ¿Los píxeles de Meta, TikTok o LinkedIn se bloquean automáticamente?

Debe declararlos con `type="text/plain" data-tavardt-consent="marketing"`. Así permanecerán inactivos en el HTML inicial hasta que `window.tavardtUpdateConsent({ marketing: true })` sea ejecutado.

### 5. ¿Cómo validar el cumplimiento técnico en México antes de publicar cambios?

Ejecute `npx @tavardt-mx/consent-mode-v2-framework https://su-sitio.com.mx --strict` o use la GitHub Action en su flujo de despliegue.

***

## Enlaces Útiles

* **Validador Web Gratuito (Navegador):** https://tools.tavardt.com/mx/validador-consent-mode-v2-lfpdppp/
* **Portal Corporativo:** https://ag.tavardt.com/mx/
* **Checklist Técnico:** [checklist.md](checklist.md)
* **Contacto Técnico:** https://ag.tavardt.com/mx/contacto/

***

## Licencia

Distribuido bajo la Licencia MIT. Consulte [LICENSE](LICENSE).

© 2027 TAVARDT. Todos los derechos reservados.
