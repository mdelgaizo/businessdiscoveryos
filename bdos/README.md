# Business Discovery OS

App de análisis de oportunidades de negocio con IA.

## Deploy en Vercel (5 minutos)

### 1. Conseguí tu API Key de Anthropic
- Entrá a https://console.anthropic.com
- Creá una API key

### 2. Subí el proyecto a GitHub
- Creá un repo nuevo en github.com
- Subí esta carpeta

### 3. Deploy en Vercel
- Entrá a vercel.com → New Project
- Importá tu repo de GitHub
- En "Environment Variables" agregá:
  - Name: `REACT_APP_ANTHROPIC_KEY`
  - Value: `sk-ant-api03-...` (tu key)
- Click en Deploy

¡Listo! En 2 minutos tenés la URL.

## Desarrollo local

```bash
cp .env.example .env
# Editá .env y poné tu API key

npm install
npm start
```
