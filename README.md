# 🎓 AulaPronta - Frontend

Frontend da plataforma **AulaPronta**, uma aplicação React para gestão de atividades pedagógicas.

![React](https://img.shields.io/badge/React-18.x-blue)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.x-38B2AC)

---

## 📋 Sobre

Interface web para a plataforma AulaPronta, permitindo:

- ✅ **Autenticação** de professores e alunos
- ✅ **Dashboard Professor** - CRUD completo de atividades
- ✅ **Dashboard Aluno** - Visualização de atividades públicas
- ✅ **Filtros** por disciplina, série e status
- ✅ **Interface responsiva** e intuitiva

## 🛠️ Tecnologias

- **React 18** - Biblioteca UI
- **Vite 6** - Build tool e dev server
- **React Router DOM 7** - Roteamento
- **Axios** - Cliente HTTP
- **Tailwind CSS 3** - Estilização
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
│   │   ├── Navbar.jsx
│   │   ├── AtividadeCard.jsx
│   │   ├── AtividadeModal.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── contexts/            # Context API
│   │   └── AuthContext.jsx
│   │
│   ├── pages/               # Páginas da aplicação
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Registro.jsx
│   │   ├── DashboardProfessor.jsx
│   │   └── DashboardAluno.jsx
│   │
│   ├── services/            # Serviços de API
│   │   ├── api.js
│   │   ├── authService.js
│   │   └── atividadeService.js
│   │
│   ├── App.jsx              # Componente principal e rotas
│   ├── main.jsx             # Entry point
│   └── index.css            # Estilos globais (Tailwind)
│
├── .env                     # Variáveis de ambiente
├── tailwind.config.js       # Configuração Tailwind
└── vite.config.js           # Configuração Vite
```

## 🎯 Funcionalidades V1

### Professor
- ✅ Criar, editar e excluir atividades
- ✅ Duplicar atividades próprias ou públicas
- ✅ Filtrar por disciplina, série e status
- ✅ Marcar atividades como públicas
- ✅ Visualizar estatísticas

### Aluno
- ✅ Visualizar atividades públicas
- ✅ Filtrar por disciplina e série
- ✅ Ver detalhes completos das atividades

## 👥 Equipe

Desenvolvido por **Matheus Carvalho** para o Hackathon FIAP.

---

**Versão 1.0.0** - Fevereiro 2026

