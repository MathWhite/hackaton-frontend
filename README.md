# 🎓 AulaPronta - Frontend

Frontend da plataforma **AulaPronta**, uma aplicação React para gestão de atividades pedagógicas com sistema completo de criação, resposta e avaliação de atividades.

![React](https://img.shields.io/badge/React-18.x-blue)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.x-38B2AC)

---

## � Índice

- [📋 Sobre](#-sobre)
- [🛠️ Tecnologias](#️-tecnologias)
- [📦 Pré-requisitos](#-pré-requisitos)
- [🚀 Instalação e Execução](#-instalação-e-execução)
- [⚙️ Configuração](#️-configuração)
- [📁 Estrutura do Projeto](#-estrutura-do-projeto)
- [🎯 Funcionalidades Completas](#-funcionalidades-completas)
  - [🧑‍🏫 Professor](#-professor)
  - [🎓 Aluno](#-aluno)
  - [🔒 Controles de Acesso](#-controles-de-acesso)
  - [📊 Integrações](#-integrações)
- [🗺️ Rotas da Aplicação](#️-rotas-da-aplicação)
- [📝 Tipos de Questões Suportadas](#-tipos-de-questões-suportadas)
- [🎨 Interface e UX](#-interface-e-ux)
- [🔧 Scripts Disponíveis](#-scripts-disponíveis)
- [📱 Navegação da Aplicação](#-navegação-da-aplicação)
- [🚨 Regras de Negócio](#-regras-de-negócio)
- [👥 Equipe](#-equipe)

---

## �📋 Sobre

Interface web para a plataforma AulaPronta, permitindo:

- ✅ **Autenticação** de professores e alunos
- ✅ **Dashboard Professor** - CRUD completo de atividades
- ✅ **Dashboard Aluno** - Visualização e resolução de atividades
- ✅ **Sistema de Respostas** - Alunos podem responder atividades
- ✅ **Gestão de Inscrições** - Professores gerenciam alunos inscritos
- ✅ **Sistema de Entregas** - Acompanhamento de submissões
- ✅ **Avaliação** - Professores podem visualizar respostas dos alunos
- ✅ **Importar/Exportar** - Compartilhamento de atividades em JSON
- ✅ **Filtros avançados** por disciplina, série e status
- ✅ **Interface responsiva** e intuitiva

## 🛠️ Tecnologias

- **React 18** - Biblioteca UI
- **Vite 6** - Build tool e dev server
- **React Router DOM 7** - Roteamento
- **Axios** - Cliente HTTP
- **Tailwind CSS 3** - Estilização
- **Material Design Icons** - Ícones (@mdi/react)
- **Context API** - Gerenciamento de estado

## 📦 Pré-requisitos

- Node.js >= 18.x
- NPM ou Yarn
- Backend rodando em `http://localhost:3000`

## 🚀 Instalação e Execução

```bash
# Instale as dependências
npm install

# Execute em modo desenvolvimento
npm run dev
```

A aplicação estará disponível em: **http://localhost:5173**

## ⚙️ Configuração

O arquivo `.env` já está configurado:

```env
VITE_API_URL=http://localhost:3000/api
```

## 📁 Estrutura do Projeto

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizáveis
│   │   ├── Navbar.jsx           # Barra de navegação
│   │   ├── AtividadeCard.jsx    # Card de atividade
│   │   ├── AtividadeModal.jsx   # Modal de criação/edição (Wizard)
│   │   └── ProtectedRoute.jsx   # Proteção de rotas
│   │
│   ├── contexts/            # Context API
│   │   └── AuthContext.jsx      # Contexto de autenticação
│   │
│   ├── pages/               # Páginas da aplicação
│   │   ├── Home.jsx                # Página inicial
│   │   ├── Login.jsx               # Login de usuários
│   │   ├── Registro.jsx            # Cadastro de usuários
│   │   ├── DashboardProfessor.jsx  # Dashboard do professor
│   │   ├── DashboardAluno.jsx      # Dashboard do aluno
│   │   └── DetalhesAtividade.jsx   # Detalhes e resolução
│   │
│   ├── services/            # Serviços de API
│   │   ├── api.js                  # Configuração Axios
│   │   ├── authService.js          # Serviços de autenticação
│   │   ├── atividadeService.js     # Serviços de atividades
│   │   ├── respostaService.js      # Serviços de respostas
│   │   ├── inscricaoService.js     # Serviços de inscrições
│   │   └── usuarioService.js       # Serviços de usuários
│   │
│   ├── App.jsx              # Componente principal e rotas
│   ├── main.jsx             # Entry point
│   └── index.css            # Estilos globais (Tailwind)
│
├── .env                     # Variáveis de ambiente
├── tailwind.config.js       # Configuração Tailwind
└── vite.config.js           # Configuração Vite
```

## 🎯 Funcionalidades Completas

### 🧑‍🏫 Professor

#### Gestão de Atividades
- ✅ **Criar atividades** com wizard de 3 etapas
  - Informações gerais (título, disciplina, série, tipo)
  - Criação de questões (dissertativa, objetiva, múltipla escolha, verdadeiro/falso)
  - Configurações (status, visibilidade pública/privada)
- ✅ **Editar atividades** existentes
- ✅ **Duplicar atividades** (próprias ou públicas)
- ✅ **Deletar atividades**
- ✅ **Exportar atividades** em JSON
- ✅ **Importar atividades** de JSON (cria nova atividade para o professor)
- ✅ **Filtros avançados** por disciplina, série e status
- ✅ **Abrir/Fechar** atividades para submissões

#### Detalhes da Atividade (Abas)
- ✅ **Aba Atividade** - Visualização e resolução (para professores que respondem)
- ✅ **Aba Detalhes** - Informações completas da atividade
- ✅ **Aba Entregas** - Gerenciamento de submissões
  - Visualização de status (não iniciado, pendente, entregue)
  - Data de entrega automática
  - Estatísticas (total de inscritos, entregas, pendentes)
  - Botão "Avaliar" para visualizar respostas
- ✅ **Aba Inscrições** - Gestão de alunos
  - Adicionar alunos por email (múltiplos)
  - Remover inscrições
  - Visualizar dados completos (nome, email, data de inscrição)

#### Sistema de Avaliação
- ✅ **Modal de avaliação** com visualização de respostas
  - Exibição de todas as questões e respostas do aluno
  - Destaque visual nas alternativas selecionadas
  - Suporte a todos os tipos de questão
  - Informações do aluno (nome, email)

### 🎓 Aluno

#### Visualização e Resolução
- ✅ **Visualizar atividades públicas** no dashboard
- ✅ **Filtrar atividades** por disciplina e série
- ✅ **Status de progresso**:
  - Em andamento (respostas salvas, não enviadas)
  - Finalizadas (atividades enviadas)
- ✅ **Acessar detalhes** da atividade

#### Sistema de Respostas
- ✅ **Responder questões** de múltiplos tipos:
  - Dissertativas (texto longo)
  - Objetivas (escolha única)
  - Múltipla escolha (várias opções)
  - Verdadeiro/Falso
- ✅ **Salvar progresso** - salva respostas sem finalizar
- ✅ **Enviar atividade** - finaliza e impede edição
- ✅ **Auto-save de progresso** - respostas carregadas ao retornar
- ✅ **Bloqueio após envio** - não permite edição após finalização

### 🔒 Controles de Acesso

- ✅ **Atividades fechadas** - professor não pode editar respostas
- ✅ **Atividades enviadas** - aluno não pode mais editar
- ✅ **Proteção de rotas** - autenticação obrigatória
- ✅ **Diferenciação de perfis** - funcionalidades específicas por tipo de usuário

### 📊 Integrações

- ✅ **API de usuários** - busca alunos e professores
- ✅ **Cruzamento de dados** - vinculação de inscrições com usuários
- ✅ **Sistema de respostas** - armazenamento e recuperação
- ✅ **Gestão de status** - acompanhamento de envios

## �️ Rotas da Aplicação

| Rota | Acesso | Descrição |
|------|--------|-----------|
| `/` | Público | Página inicial |
| `/login` | Público | Login de usuários |
| `/registro` | Público | Cadastro de novos usuários |
| `/dashboard` | Professor/Aluno | Redirecionamento inteligente |
| `/atividade/:id` | Autenticado | Detalhes e resolução de atividade |

## 📝 Tipos de Questões Suportadas

1. **Dissertativa** - Resposta em texto longo
2. **Objetiva/Alternativa** - Escolha única entre alternativas
3. **Múltipla Escolha** - Seleção de múltiplas alternativas
4. **Verdadeiro/Falso** - Resposta binária

## 🎨 Interface e UX

- ✅ **Design responsivo** - Funciona em desktop, tablet e mobile
- ✅ **Feedback visual** - Mensagens de sucesso e erro
- ✅ **Loading states** - Indicadores de carregamento
- ✅ **Confirmações** - Dialogs para ações críticas
- ✅ **Ícones MDI** - Interface visual consistente
- ✅ **Cards informativos** - Visualização intuitiva de dados
- ✅ **Wizard de criação** - Processo guiado em etapas
- ✅ **Navegação por abas** - Organização de conteúdo

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview

# Lint do código
npm run lint
```

## 📱 Navegação da Aplicação

### Fluxo Professor
1. Login → Dashboard Professor
2. Criar/Importar/Editar atividade
3. Gerenciar inscrições (adicionar alunos)
4. Acompanhar entregas na aba "Entregas"
5. Avaliar respostas dos alunos
6. Exportar atividades para compartilhar

### Fluxo Aluno
1. Login → Dashboard Aluno
2. Visualizar atividades públicas
3. Acessar detalhes da atividade
4. Responder questões
5. Salvar progresso (opcional)
6. Enviar atividade finalizada

## 🚨 Regras de Negócio

### Professores
- Podem responder suas próprias atividades
- Não podem editar respostas após fechar a atividade
- Só veem entregas de alunos inscritos
- Podem exportar qualquer atividade própria

### Alunos
- Só veem atividades públicas
- Precisam estar inscritos para responder
- Não podem editar após enviar
- Progresso é salvo automaticamente

### Sistema de Status
- **Não iniciado**: Inscrito, mas sem respostas
- **Pendente**: Tem respostas salvas, mas não enviou
- **Entregue**: Atividade finalizada e enviada

## 👥 Equipe

Desenvolvido por **Matheus Carvalho** para o Hackathon FIAP.

---

**Versão 2.0.0** - Fevereiro 2026

### Changelog v2.0.0
- ✨ Sistema completo de respostas para alunos
- ✨ Gestão de inscrições por email
- ✨ Sistema de entregas e avaliação
- ✨ Importação/exportação de atividades
- ✨ Modal de avaliação com visualização de respostas
- ✨ Abas na página de detalhes (Atividade/Detalhes/Entregas/Inscrições)
- ✨ Ícones MDI em toda interface
- ✨ Sistema de status detalhado (não iniciado/pendente/entregue)
- ✨ Integração com API de usuários
- ✨ Auto-save e recuperação de progresso
- 🐛 Correção na importação de atividades (criação ao invés de atualização)
- 🐛 Correção no cruzamento de dados inscrições x usuários
- 🐛 Correção na exibição de respostas no modal de avaliação

