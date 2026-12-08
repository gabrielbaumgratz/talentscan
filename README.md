# TalentScan

**Análise de currículo com inteligência artificial.** A pessoa envia o currículo e, em poucos segundos, recebe uma nota de 0 a 100, entende o que está funcionando e sabe o que corrigir antes de se candidatar.

<p align="center">
  <img src="assets/screenshots/01-home.png" alt="Página inicial do TalentScan" width="100%">
</p>

## Por que existe

Muita gente envia o mesmo currículo para dezenas de vagas sem saber por que não recebe resposta. O TalentScan dá esse retorno: aponta problemas concretos, sugere como resolver e mostra o quanto o currículo se aproxima de cada vaga.

## Como funciona

1. **Envie o currículo** em PDF ou Word (DOCX).
2. **Receba o relatório** com a nota, os pontos fortes, o que pesa contra e como corrigir.
3. **Compare com uma vaga** que você colou ou que a IA gerou, e veja o que o currículo ainda não mostra.
4. **Melhore e envie de novo** para acompanhar a nota subir.

A nota soma quatro critérios:

| Critério | Peso | O que é avaliado |
| --- | :---: | --- |
| Experiência | 35 | O que a pessoa fez, com quais ferramentas e com que resultado |
| Clareza | 25 | Objetivo fácil de achar, frases diretas e português correto |
| Palavras-chave | 20 | Competências da área citadas dentro de um contexto |
| Organização | 20 | Seções claras, datas e contatos |

A IA só afirma o que está escrito no currículo. Quando um requisito da vaga não aparece, ela diz que o currículo não o menciona, sem concluir que a pessoa não o domina. A nota é uma orientação para melhorar o documento e não substitui a avaliação de um recrutador.

## Telas

| Relatório da análise | Evolução das notas |
| :---: | :---: |
| ![Nota 83 com o que funciona, o que pesa contra e como corrigir](assets/screenshots/02-analise.png) | ![Gráfico da nota ao longo dos envios](assets/screenshots/03-progresso.png) |
| **Compatibilidade com a vaga** | **Criador de currículo** |
| ![Compatibilidade de 78% entre currículo e vaga](assets/screenshots/04-compatibilidade.png) | ![Formulário ao lado do documento sendo montado](assets/screenshots/05-criador.png) |

Os dados nas imagens são fictícios.

## Recursos

- **Análise de currículo** com nota, pontos fortes, pontos fracos e sugestões práticas
- **Histórico e progresso** de todas as versões enviadas, com gráfico da nota
- **Compatibilidade com vagas**, com área e nível do perfil e a lista do que atende, atende em parte ou não aparece
- **Criador de currículo** que monta o documento enquanto você preenche, ajuda a reescrever textos e salva em PDF
- **Conta pessoal** com tema claro e escuro

## Tecnologias

| Parte | O que faz | Ferramentas |
| --- | --- | --- |
| Interface | As telas que a pessoa usa | React, Vite, Framer Motion, Recharts |
| Servidor | Recebe os arquivos, protege as contas e guarda o histórico | Node.js, Express, autenticação JWT |
| Banco de dados | Armazena usuários e análises | MongoDB (Mongoose) |
| Inteligência artificial | Lê e avalia o currículo | Google Gemini |
| Testes | Conferem se tudo continua funcionando | Vitest, Testing Library, node:test |

## Como rodar

Você precisa de três coisas: o código, um **banco MongoDB** e uma **chave da API do Gemini**. As duas últimas têm opção gratuita, os passos estão abaixo.

### 1. Instalar o que precisa

| O quê | Para quê | Link |
| --- | --- | --- |
| Node.js 18 ou mais novo (já vem com o npm) | rodar o projeto | https://nodejs.org |
| Git | baixar o código | https://git-scm.com |
| Docker (opcional) | subir o MongoDB sem instalar nada | https://www.docker.com/products/docker-desktop |

Para conferir, abra o terminal e rode `node -v` e `git --version`.

### 2. Baixar e preparar o projeto

```bash
git clone https://github.com/gabrielbaumgratz/TalentScan.git
cd TalentScan
npm install
npm run setup
```

O `npm run setup` instala as dependências do back-end e do front-end e cria o arquivo `src/backend/.env` já com um `JWT_SECRET` gerado. Falta só preencher o banco e a chave da IA (passos 3 e 4).

### 3. Ter um MongoDB (escolha UMA opção)

#### Opção A: MongoDB Atlas (grátis, na nuvem, sem instalar nada)

1. Crie uma conta em https://www.mongodb.com/cloud/atlas e crie um cluster gratuito (**Free**).
2. Em **Database Access**, crie um usuário e uma senha (anote os dois). Evite símbolos na senha, ou eles precisam ser codificados na URL.
3. Em **Network Access**, clique em **Add IP Address** e libere o seu IP (**Add Current IP Address**). Sem isso o Atlas recusa a conexão.
4. Em **Database**, clique em **Connect**, depois **Drivers**, e copie a string que começa com `mongodb+srv://`.
5. Cole no `src/backend/.env`, trocando `<password>` pela senha do usuário:

```env
MONGODB_URI=mongodb+srv://usuario:SUASENHA@cluster0.xxxxx.mongodb.net/talentscan
```

Dica: cluster gratuito parado por muito tempo pode ser pausado pelo Atlas. Se der erro de conexão depois de um tempo, abra o Atlas e retome o cluster.

#### Opção B: Docker (banco local, um comando)

Com o Docker aberto, na pasta do projeto:

```bash
docker compose up -d mongo
```

O `.env` já vem apontando para ele (`mongodb://127.0.0.1:27017/talentscan`), não precisa mudar nada.

#### Opção C: MongoDB instalado na máquina

Instale o MongoDB Community (https://www.mongodb.com/try/download/community), deixe o serviço rodando e use no `.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/talentscan
```

### 4. Pegar a chave da IA (Gemini)

1. Entre em https://aistudio.google.com/apikey com uma conta Google.
2. Clique em **Create API key** e copie a chave.
3. Cole no `src/backend/.env`:

```env
GEMINI_API_KEY=cole_a_chave_aqui
```

Observações:
- Existe um plano gratuito com limite de requisições por minuto e por dia. Se estourar, o app avisa e basta esperar um pouco. Os limites mudam, confira em https://ai.google.dev/gemini-api/docs/rate-limits.
- No plano gratuito o Google pode usar o conteúdo enviado para melhorar os produtos dele. Não envie currículos de outras pessoas sem autorização. Confira os termos atuais da API.
- A chave é secreta: nunca suba o arquivo `.env` para o GitHub (ele já está no `.gitignore`).

### 5. Conferir se está tudo certo

```bash
npm run doctor
```

Esse comando testa o Node, o `.env`, a conexão com o MongoDB e a chave do Gemini, e **diz o que consertar** em cada problema. Só siga para o próximo passo quando ele terminar com "Tudo certo".

### 6. Rodar

```bash
npm run dev
```

Isso sobe o back-end (porta 3000) e o front-end (porta 5173) juntos. Abra **http://localhost:5173**, crie uma conta e envie um currículo em PDF ou DOCX.

Para parar, use `Ctrl + C` no terminal.

#### Opção: tudo com Docker

Se preferir não instalar o Node, crie um arquivo `.env` **na raiz do projeto** com:

```env
JWT_SECRET=qualquer_texto_longo_e_aleatorio
GEMINI_API_KEY=sua_chave
```

e rode `docker compose up --build`. O front abre em http://localhost:8080 e a API em http://localhost:3000, com o MongoDB incluso.

## Deu erro? Soluções rápidas

| Sintoma | O que fazer |
| --- | --- |
| `Defina JWT_SECRET` ao iniciar | O `.env` não existe ou está vazio. Rode `npm run setup`. |
| `Não consegui conectar no MongoDB` | Rode `npm run doctor`. No Atlas, quase sempre é o IP não liberado em Network Access ou senha errada. Com Docker, confira se o container está rodando (`docker ps`). |
| "Chave do Gemini inválida" | Gere outra em https://aistudio.google.com/apikey e confira se não ficou espaço antes ou depois dela no `.env`. |
| "Modelo do Gemini indisponível" | O Google troca e aposenta modelos. O sistema tenta descobrir outro sozinho. Se persistir, rode `npm run doctor` e coloque o modelo sugerido em `GEMINI_MODEL=` no `.env`. |
| "Limite gratuito do Gemini atingido" | Espere alguns minutos e tente de novo. |
| Tela abre mas o login falha | Confirme que o back-end está rodando (http://localhost:3000 deve mostrar "API funcionando"). |
| Porta 5173 ou 3000 ocupada | Feche o outro programa, ou mude `PORT` no `.env` e crie `src/front/.env` com `VITE_API_URL=http://localhost:NOVAPORTA`. |
| "Não consegui ler texto nesse arquivo" | O PDF é uma imagem escaneada. Envie um PDF com texto selecionável ou um DOCX. |

## Rodar os testes

Não precisam de chave nem de banco (usam um MongoDB em memória e IA simulada):

```bash
npm test
```

## Estrutura

```
assets/screenshots/   prints usados neste README
src/
  backend/   API (rotas, controllers, modelos, serviços de IA e testes)
  front/     interface React
scripts/     setup do projeto
docker-compose.yml
```

## Créditos

Feito por [Gabriel Baumgratz](https://github.com/gabrielbaumgratz), com ajuda de [@WashingtonJLP](https://github.com/WashingtonJLP) e [@riksousa](https://github.com/riksousa) no projeto.
