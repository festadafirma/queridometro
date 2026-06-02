# 🎉 Queridômetro

> Votações internas lúdicas para sua empresa — anônimas, divertidas e instantâneas.

![Preview](https://via.placeholder.com/800x400/0a0a0f/ff1ab8?text=Queridometro+Preview)

---

## ✨ Funcionalidades

- 🏢 **Multi-empresa** — gerencie várias empresas em um único painel
- 🗳️ **Votações com emojis** — interface lúdica e divertida
- 🎭 **100% anônimo** — sem cadastro, sem email
- 📱 **Mobile-first** — funciona perfeitamente no celular
- 📊 **Resultados em tempo real** — veja o ranking ao vivo
- 🔒 **Anti-fraude simples** — limitação por dispositivo/navegador
- 📤 **Compartilhamento fácil** — link direto + WhatsApp
- 📥 **Exportação CSV** — exporte resultados para análise
- 🎊 **Confetti!** — animação de celebração ao votar

---

## 🛠️ Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + Vite + TypeScript |
| Estilização | TailwindCSS |
| Backend | Supabase (PostgreSQL + Auth + RLS) |
| Deploy | Vercel (recomendado) ou GitHub Pages |
| Ícones | Lucide React |
| Gráficos | Recharts |
| Notificações | React Hot Toast |
| Confetti | Canvas Confetti |

---

## 🚀 Configuração Rápida

### 1. Clone e instale

```bash
git clone https://github.com/seu-usuario/queridometro.git
cd queridometro
npm install
```

### 2. Configure o Supabase

#### 2.1 Crie um projeto no Supabase
1. Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita
2. Clique em **"New Project"**
3. Escolha um nome (ex: `queridometro`) e uma senha forte para o banco
4. Selecione a região mais próxima (ex: `South America (São Paulo)`)
5. Aguarde ~2 minutos para o projeto ser criado

#### 2.2 Execute o SQL
1. No painel do Supabase, vá em **SQL Editor**
2. Clique em **"New query"**
3. Cole o conteúdo de `supabase/migrations/001_schema.sql`
4. Clique em **"Run"** (▶️)

Isso criará todas as tabelas, índices, políticas RLS e dados de exemplo.

#### 2.3 Crie o usuário admin
1. No Supabase, vá em **Authentication > Users**
2. Clique em **"Add user"** → **"Create new user"**
3. Digite seu email e senha
4. Clique em **"Create User"**

#### 2.4 Pegue as credenciais
1. Vá em **Settings > API**
2. Copie:
   - **Project URL** (ex: `https://xxxx.supabase.co`)
   - **anon public** key

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env`:
```env
VITE_SUPABASE_URL=https://SEU_ID.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_ANON_KEY
```

### 4. Rode localmente

```bash
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173)

---

## 📁 Estrutura do Projeto

```
queridometro/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AdminLayout.tsx      # Layout + sidebar admin
│   │   │   └── ProtectedRoute.tsx   # Proteção de rotas
│   │   └── ui/
│   │       ├── Button.tsx           # Botão reutilizável
│   │       ├── Card.tsx             # Cards, Modal, EmptyState
│   │       ├── FormControls.tsx     # Input, Select, Toggle, Badge
│   │       └── Input.tsx            # Input com label e error
│   ├── hooks/
│   │   ├── useAuth.tsx              # Contexto de autenticação
│   │   └── useDashboardStats.ts    # Stats do dashboard
│   ├── lib/
│   │   ├── device.ts               # Fingerprint anti-fraude
│   │   ├── supabase.ts             # Cliente Supabase
│   │   └── utils.ts                # Helpers gerais
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── LoginPage.tsx        # Login admin
│   │   │   ├── DashboardPage.tsx    # Dashboard com stats
│   │   │   ├── CompaniesPage.tsx    # CRUD empresas
│   │   │   ├── VotingsPage.tsx      # CRUD votações + participantes + emojis
│   │   │   ├── ResultsPage.tsx      # Resultados + exportação
│   │   │   └── SettingsPage.tsx     # Configurações
│   │   └── public/
│   │       ├── HomePage.tsx         # Tela inicial (inserir código)
│   │       ├── VotingPage.tsx       # Página de votação pública
│   │       └── ResultsPage.tsx      # Resultados públicos
│   ├── services/
│   │   ├── companies.ts             # API empresas
│   │   ├── participants.ts          # API participantes
│   │   ├── reactions.ts             # API reações/emojis
│   │   ├── votings.ts              # API votações
│   │   └── votes.ts                # API votos + resultados
│   ├── types/
│   │   └── index.ts                # Tipos TypeScript
│   ├── App.tsx                     # Router principal
│   ├── main.tsx                    # Entry point
│   └── index.css                   # Estilos globais
├── supabase/
│   └── migrations/
│       └── 001_schema.sql          # Schema completo + dados mock
├── .env.example
├── index.html
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🌐 Deploy no Vercel (Recomendado)

### Opção A: Via GitHub (automático)

1. Faça push do projeto para um repositório GitHub
2. Acesse [vercel.com](https://vercel.com) e conecte sua conta GitHub
3. Clique em **"New Project"** e importe o repositório
4. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL` = sua URL do Supabase
   - `VITE_SUPABASE_ANON_KEY` = sua chave anon
5. Clique em **"Deploy"**

✅ Pronto! O Vercel faz deploy automático a cada push.

### Opção B: Via CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## 📄 Deploy no GitHub Pages

1. Edite `vite.config.ts` e adicione `base: '/queridometro/'`
2. Crie o arquivo `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

3. Em GitHub > Settings > Secrets, adicione as variáveis de ambiente

---

## 🎮 Como Usar

### Fluxo do Administrador

1. Acesse `/admin/login` e faça login
2. **Empresas** → Crie sua empresa
3. **Votações** → Crie uma votação e defina o status como "Ativa"
4. Na votação, clique para expandir → adicione **Participantes** e **Emojis**
5. Copie o link e compartilhe com sua equipe
6. **Resultados** → Visualize, exporte ou resete os votos

### Fluxo do Votante

1. Acesse o link recebido (ex: `/v/oscar-da-firma-2026`)
2. Selecione os emojis para cada colega
3. Clique em "Enviar Votação"
4. 🎉 Confetti! Voto registrado!

---

## 🛣️ Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Tela inicial (inserir código de votação) |
| `/v/:slug` | Página pública de votação |
| `/resultados/:slug` | Resultados públicos |
| `/admin/login` | Login admin |
| `/admin` | Dashboard |
| `/admin/empresas` | CRUD de empresas |
| `/admin/votacoes` | CRUD de votações |
| `/admin/resultados` | Análise de resultados |
| `/admin/configuracoes` | Configurações |

---

## 🔒 Segurança

- **Row Level Security (RLS)** no Supabase — usuários anônimos só podem inserir votos e ler dados públicos
- **Admin autenticado** via Supabase Auth com JWT
- **Anti-fraude simples** — hash do dispositivo salvo no localStorage + verificação no servidor
- **Sem dados pessoais** — votos são completamente anônimos
- **Inputs sanitizados** — slugify nos campos de URL

---

## 🎨 Customização

### Mudar o nome do sistema
Edite em `index.html`, `src/App.tsx` e `tailwind.config.js`

### Mudar cores
Edite as variáveis em `tailwind.config.js`:
```js
brand: {
  500: '#ff1ab8', // cor principal
}
```

### Adicionar emojis padrão
Edite o array `DEFAULT_EMOJIS` em `src/pages/admin/VotingsPage.tsx`

---

## 📊 Dados de Teste

Após executar o SQL, você terá:
- **2 empresas**: Acme Corp e Tech Startup
- **1 votação ativa**: "Oscar da Firma 2026" em `/v/oscar-da-firma-2026`
- **5 participantes**: Ana, Bruno, Carla, Diego, Eva
- **12 emojis**: ❤️🤯😂🔥🐍🏆🫶🤬💡🦂🪴😴

---

## 📝 Licença

MIT — faça bom uso! 🎉
