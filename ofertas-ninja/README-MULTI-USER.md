# Sistema Multi-Usuário - Ofertas Ninja

## Visão Geral

O sistema Ofertas Ninja foi atualizado para suportar múltiplos usuários com isolamento completo de dados. Cada usuário tem sua própria pasta com todos os seus dados, garantindo que não haja interferência entre usuários.

## Estrutura de Pastas

```
ofertas-ninja/
├── users/                          # Pasta principal dos usuários
│   ├── super_admin_1/             # Super administrador
│   │   ├── products.json          # Produtos do super admin
│   │   ├── banners.json           # Banners do super admin
│   │   ├── categories.json        # Categorias do super admin
│   │   ├── clicks.json            # Cliques do super admin
│   │   ├── visits.json            # Visitas do super admin
│   │   ├── secondary-banners.json # Banners secundários
│   │   ├── banners/               # Imagens de banners
│   │   └── category-icons/        # Ícones de categorias
│   ├── user_1754979735507/        # Usuário específico
│   │   ├── products.json
│   │   ├── banners.json
│   │   ├── categories.json
│   │   ├── clicks.json
│   │   ├── visits.json
│   │   ├── secondary-banners.json
│   │   ├── banners/
│   │   └── category-icons/
│   └── [outros_usuarios]/
├── banners/                        # Banners globais (legado)
├── category-icons/                 # Ícones globais (legado)
├── server.js                       # Servidor principal
├── admin.html                      # Painel de administração
├── dashboard.html                  # Dashboard dos usuários
├── auth.html                       # Página de autenticação
├── users.json                      # Lista de todos os usuários
└── migrate-users.js                # Script de migração
```

## Tipos de Usuário

### 1. Super Administrador (`super_admin`)
- **Email**: `superadmin@ofertasninja.com`
- **Senha**: `admin123`
- **Privilégios**: 
  - Acesso total ao sistema
  - Gerenciamento de todos os usuários
  - Sem limites de produtos/banners
  - Acesso ao painel de administração

### 2. Administrador (`admin`)
- **Privilégios**: 
  - Acesso completo ao seu próprio dashboard
  - Limites baseados no plano
  - Não pode gerenciar outros usuários

### 3. Usuário Normal (`user`)
- **Privilégios**: 
  - Acesso ao dashboard pessoal
  - Limites baseados no plano
  - Funcionalidades básicas

## Como Usar

### 1. Primeira Execução

```bash
# Instalar dependências
npm install

# Executar migração (se houver dados existentes)
node migrate-users.js

# Iniciar servidor
node server.js
```

### 2. Acesso ao Sistema

1. **Super Admin**: Acesse `http://localhost:3000/auth.html` e faça login com:
   - Email: `superadmin@ofertasninja.com`
   - Senha: `admin123`

2. **Usuários Normais**: Registre-se em `http://localhost:3000/auth.html` ou faça login se já tiver conta.

### 3. Painel de Administração

O super administrador pode acessar o painel de administração através de:
- Botão "Admin" no dashboard principal
- URL direta: `http://localhost:3000/admin.html`

**Funcionalidades do Painel Admin:**
- Visualizar todos os usuários
- Ativar/desativar usuários
- Deletar usuários
- Estatísticas do sistema
- Configurações globais

## APIs Atualizadas

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login de usuário

### Dados Específicos do Usuário
- `GET /api/products` - Produtos do usuário logado
- `POST /api/products` - Salvar produtos do usuário
- `GET /api/banners` - Banners do usuário
- `POST /api/banners` - Salvar banners do usuário
- `GET /api/categories` - Categorias do usuário
- `POST /api/categories` - Salvar categorias do usuário

### Administração (apenas super admin)
- `GET /api/admin/users` - Listar todos os usuários
- `POST /api/admin/users/:userId/status` - Alterar status do usuário
- `DELETE /api/admin/users/:userId` - Deletar usuário

### Uploads
- `POST /api/upload` - Upload de banners (salva na pasta do usuário)
- `POST /api/upload-category` - Upload de ícones (salva na pasta do usuário)

## Segurança

### Isolamento de Dados
- Cada usuário tem sua própria pasta
- Dados são completamente isolados
- Não há compartilhamento entre usuários

### Autenticação
- JWT tokens para autenticação
- Tokens expiram em 7 dias
- Middleware de autenticação em todas as rotas protegidas

### Autorização
- Verificação de roles (super_admin, admin, user)
- Middleware para rotas de administração
- Verificação de limites de plano

## Migração de Dados

Se você tem dados existentes, execute o script de migração:

```bash
node migrate-users.js
```

Este script irá:
1. Criar a estrutura de pastas para cada usuário
2. Copiar dados existentes para as pastas dos usuários
3. Copiar arquivos de imagem
4. Manter dados originais intactos

## Planos e Limites

### Plano Free
- Máximo 10 produtos
- Máximo 3 banners
- Funcionalidades básicas

### Plano Premium
- Máximo 100 produtos
- Máximo 20 banners
- Funcionalidades avançadas

### Plano Enterprise
- Máximo 1000 produtos
- Máximo 50 banners
- Todas as funcionalidades

### Super Admin
- Sem limites
- Acesso total ao sistema

## Troubleshooting

### Problemas Comuns

1. **Erro de autenticação**
   - Verifique se o token está válido
   - Faça logout e login novamente

2. **Dados não aparecem**
   - Verifique se os arquivos JSON existem na pasta do usuário
   - Execute a migração se necessário

3. **Upload não funciona**
   - Verifique permissões das pastas
   - Certifique-se de que a pasta do usuário existe

4. **Acesso negado ao admin**
   - Verifique se o usuário tem role `super_admin`
   - Use as credenciais corretas do super admin

### Logs

O servidor mostra logs detalhados no console:
- Criação de usuários
- Uploads de arquivos
- Erros de autenticação
- Ações administrativas

## Próximos Passos

1. **Teste o sistema** com o super admin
2. **Crie alguns usuários** de teste
3. **Verifique o isolamento** dos dados
4. **Configure backups** regulares
5. **Personalize** as configurações conforme necessário

## Suporte

Para dúvidas ou problemas:
1. Verifique os logs do servidor
2. Teste com o super admin primeiro
3. Verifique a estrutura de pastas
4. Execute a migração se necessário
