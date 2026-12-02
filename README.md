# Provink: política de privacidade e termos de uso

Página única com a **política de privacidade** e os **termos de uso** do app Provink (Innovate Apps Co.), nas 10 línguas do app: português, inglês, espanhol, francês, alemão, italiano, russo, chinês simplificado, japonês e coreano.

**Endereço (para o Google Play e a App Store):** https://kevinsilva121.github.io/privInk/

- **Sem menu:** botões no topo trocam o documento (política ou termos) e a língua, na mesma página.
- **Língua:** a página abre na língua do navegador; se não for uma das 10, abre em inglês.
- **Links diretos**, se precisar:
  - `?lang=pt` abre em português (vale para todas as línguas: `pt`, `en`, `es`, `fr`, `de`, `it`, `ru`, `zh`, `ja`, `ko`);
  - `?doc=terms` abre nos termos de uso.
- **Sem JavaScript:** a política aparece em inglês.
- **Privacidade da própria página:** não usa cookies, análise nem nada de fora; é um arquivo só (`index.html`) mais o ícone.

## Como mudar os textos

1. **Textos:** ficam em `fonte/<língua>.json`. O português (`pt.json`) é a referência, e todas as línguas têm as mesmas seções e itens, na mesma ordem.
   - `{email}` e `{date}` são trocados pelo e-mail e pela data de `config.json`.
   - `**texto**` vira negrito.
   - `[texto](https://…)` vira link.
2. **E-mail de contato e data da última atualização:** ficam em `config.json`.
3. **Gerar a página de novo:**

   ```bash
   node gerar.mjs
   ```

   O script confere se as línguas têm a mesma estrutura do português e escreve o `index.html`.
4. **Publicar:** faça commit e push. O GitHub Pages publica sozinho em alguns minutos.

Ao mudar algum texto, mude a data em `config.json`. A data aparece no topo dos dois documentos.
