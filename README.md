# Explorador de Arquivos

Aplicação web moderna de explorador de arquivos desenvolvida como avaliação técnica.

## 🎯 Funcionalidades Implementadas

### ✅ Requisitos Principais

- ✅ **Criação, visualização e exclusão de pastas e arquivos**
- ✅ **Cálculo do tamanho de pastas e arquivos** (recursivo)
- ✅ **Exibir caminho da pasta atual** (breadcrumb navegável)

### 📋 Funcionalidades Adicionais

- ✅ **Operação de busca** - Busca recursiva em todos os arquivos e pastas
- ✅ **Mover arquivos entre pastas** - Menu de contexto para mover itens
- ✅ **Ordenação por drag-and-drop** - Reordene itens arrastando e soltando
- Validação de nomes únicos dentro da mesma pasta
- Interface responsiva e moderna
- Persistência de dados usando LocalStorage
- Atualização automática de tamanhos de pastas
- Ordenação automática (pastas primeiro, depois arquivos, depois por nome)

## 🛠️ Stack Tecnológica

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Zustand** - Gerenciamento de estado
- **Tailwind CSS** - Framework CSS utility-first
- **React Icons** - Biblioteca de ícones (Feather Icons)
- **LocalStorage** - Persistência de dados

## 🚀 Como Executar

### Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn

### Instalação e Execução

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run dev

# Build para produção
npm run build

# Executar em produção
npm start
```

A aplicação estará disponível em `http://localhost:3000`

## 📁 Estrutura do Projeto

```
file-explorer/
├── app/
│   ├── layout.tsx          # Layout principal
│   ├── page.tsx            # Página inicial
│   └── globals.css         # Estilos globais (Tailwind)
├── components/
│   ├── Breadcrumb/         # Componente de navegação
│   ├── FileExplorer/       # Componente principal
│   └── FileItem/           # Componente de item (arquivo/pasta)
├── services/
│   └── storage.ts          # Serviço de persistência
├── store/
│   └── fileSystemStore.ts  # Store Zustand
├── types/
│   └── fileSystem.ts       # Tipos TypeScript
├── utils/
│   └── fileSize.ts         # Utilitários de formatação e cálculo
├── tailwind.config.js      # Configuração do Tailwind CSS
└── postcss.config.js       # Configuração do PostCSS
```

## 🏗️ Arquitetura

### Decisões Arquiteturais

1. **Gerenciamento de Estado (Zustand)**
   - Escolhido por simplicidade e performance
   - Evita prop drilling
   - Fácil de testar e manter

2. **Persistência (LocalStorage)**
   - Simula backend sem necessidade de servidor
   - Dados persistem entre sessões
   - Fácil migração para API real no futuro

3. **Cálculo Recursivo de Tamanhos**
   - Implementado de forma eficiente
   - Atualização automática após operações CRUD
   - Considera todos os arquivos dentro de subpastas

4. **Validação de Nomes Únicos**
   - Case-insensitive
   - Validação em tempo real
   - Mensagens de erro claras

5. **Estilização (Tailwind CSS)**
   - Utility-first CSS para desenvolvimento rápido
   - Design system consistente
   - Responsivo por padrão
   - Purge automático de CSS não utilizado

### Tradeoffs Considerados

- **Simplicidade vs Escalabilidade**: Optei por simplicidade inicial, mas com estrutura que permite escalar facilmente
- **Performance**: Cálculo de tamanhos é feito sob demanda, não em tempo real para evitar overhead
- **UX**: Interface simples mas funcional, focada na experiência básica

## 🔄 Fluxo de Dados

1. **Carregamento**: `loadItems()` busca dados do LocalStorage
2. **Navegação**: `navigateToFolder()` atualiza pasta atual e breadcrumb
3. **Criação**: Valida nome único → cria item → atualiza tamanhos
4. **Exclusão**: Deleta recursivamente → atualiza tamanhos
5. **Movimentação**: Valida destino → atualiza parentId → atualiza tamanhos
6. **Busca**: `searchItems()` busca recursivamente em todos os itens
7. **Ordenação**: `updateItemOrder()` salva ordem customizada
8. **Cálculo**: `updateFolderSizes()` calcula tamanhos recursivamente

## 📝 Limitações Conhecidas

- Dados armazenados apenas localmente (LocalStorage)
- Sem sincronização entre múltiplos usuários em tempo real
- Busca não destaca termos encontrados
- Drag-and-drop para ordenação funciona apenas na pasta atual (não em modo busca)

## 📄 Licença

Este projeto foi desenvolvido como parte de uma avaliação técnica.
