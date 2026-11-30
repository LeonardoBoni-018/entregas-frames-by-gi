# Entregas · Frames by Gi

Painel para gerar páginas de entrega de fotos e vídeos, com a identidade visual do Frames by Gi.

- `/` — painel: escolha Fotos, Vídeo ou Fotos e vídeo, cole o link da pasta do Google Drive e gere a página.
- `/e/<código>` — página que o cliente recebe, com o botão para abrir o Drive.

Protótipo sem servidor: os dados da entrega vão no próprio link e o histórico fica no navegador.

```bash
npm install
npm run dev   # http://localhost:5174
npm run build
```
