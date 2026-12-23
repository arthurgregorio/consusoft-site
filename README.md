# consusoft-site

Site da Consusoft (https://consusoft.com.br). HTML, CSS e JavaScript, sem etapa de build: o que está em `public/` é o que vai ao ar.

## Ver no computador

O site usa caminhos a partir da raiz, então precisa de um servidor local. Com Java 18 ou mais novo, na raiz do repositório:

```
jwebserver -p 4181 -d <caminho completo da pasta public>
```

## Configurar

| O quê | Onde |
|---|---|
| Chave do Web3Forms (formulário) | campo `access_key` em `public/index.html` |
| ID do Google Analytics (`G-...`) | `MEASUREMENT_ID` em `public/consent.js` |

Sem a chave do formulário, a publicação falha de propósito. Sem o ID do Analytics, o site não carrega nada do Google e não mostra o aviso de cookies.

## Publicar

Cada push na `main` publica o site pelo workflow `.github/workflows/pages.yml`. Na primeira vez:

1. Em **Settings → Pages**, escolha **GitHub Actions** como origem.
2. No mesmo lugar, informe o domínio `consusoft.com.br`.
3. No registro.br, crie os registros abaixo. **Não altere os registros MX e TXT**, usados pelo e-mail.
4. Quando o GitHub validar o domínio, marque **Enforce HTTPS**.

| Tipo | Nome | Valor |
|---|---|---|
| A | consusoft.com.br | 185.199.108.153 |
| A | consusoft.com.br | 185.199.109.153 |
| A | consusoft.com.br | 185.199.110.153 |
| A | consusoft.com.br | 185.199.111.153 |
| CNAME | www | arthurgregorio.github.io |

## Imagem de compartilhamento

`public/assets/og-image.png` é uma captura de `tools/og-image.html` em 1200 × 630.

## Licenças

As fontes Bricolage Grotesque e Hanken Grotesk seguem a SIL Open Font License (`public/assets/fonts/OFL.txt`).
