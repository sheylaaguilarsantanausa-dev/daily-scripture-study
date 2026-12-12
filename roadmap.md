# Draft changes
- [x] Restore Portuguese Bible text with verified license and attribution; never generate scripture with AI.
- [x] Use the selected plan on the home screen and calendar.
- [x] Load every passage on chronological days 350, 360, and 361.
- [x] Show clear daily-reading failures with retry; verified recovery on day 350 without publishing.
- [x] Test Portuguese character, Bible-search, and expanded-passage retrieval through the local bible-ai handler with blivre and canonical book IDs.
- [x] Add a clear expanded-passage error with a working "Tentar novamente" button.
- [x] Run all existing checks and report passes and failures; do not publish, accept, or deploy.
- [x] Require verified login for every Bible AI request and preserve signed-in callers.
- [x] Enforce 20 requests per user per UTC day atomically, excluding verse passages; verify access and translated errors.
- [x] Add phone home-screen metadata and icons without offline caching.
- [x] Verify draft behavior locally with mocked model responses; do not publish, accept, or deploy to live.
- Actual iOS/Android installation and live model responses remain unverified because this draft must not be published or deployed.
# Conclusão de usabilidade e português — sem publicar
- [x] Atualizar os dois testes Python para os textos atuais dos campos de busca.
- [x] Verificar recuperação de senha em português com /auth/v1/recover interceptada e sem e-mail real.
- [x] Revisar login, início, leitura, calendário e as três abas de Estudos em 390 px; nenhum overflow ou corte encontrado.
- [x] Remover tests/__pycache__ do versionamento sem editar .gitignore.
- [x] Rodar todos os testes existentes: 29 passaram e nenhum falhou.
