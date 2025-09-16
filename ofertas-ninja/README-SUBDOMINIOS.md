# Sistema de Subdomínios - Ofertas Ninja

## 📋 Visão Geral

O sistema de subdomínios permite que cada usuário tenha sua própria URL personalizada para exibir seus produtos. Por exemplo:
- `usuario1.ofertasninja.com`
- `minha-loja.ofertasninja.com`
- `loja123.ofertasninja.com`

## 🚀 Como Funciona

### Para Usuários

1. **Acesse o Dashboard**: Faça login no sistema
2. **Vá para a aba "Subdomínio"**: No dashboard, clique na aba "Subdomínio"
3. **Configure seu subdomínio**:
   - Digite um nome único (apenas letras minúsculas, números e hífens)
   - Configure o título da sua loja
   - Adicione uma descrição (opcional)
4. **Salve**: Clique em "Salvar Subdomínio"
5. **Acesse sua loja**: Use o link gerado para acessar sua loja personalizada

### Para Administradores

1. **Acesse o Painel Admin**: Faça login como super admin
2. **Vá para "Subdomínios"**: No menu lateral, clique em "Subdomínios"
3. **Gerencie subdomínios**: Visualize, busque e gerencie todos os subdomínios do sistema

## 🔧 Configuração Técnica

### Estrutura de Arquivos

```
subdomains.json          # Armazena todos os subdomínios
users/[user_id]/         # Dados específicos de cada usuário
├── products.json        # Produtos do usuário
├── banners.json         # Banners do usuário
├── categories.json      # Categorias do usuário
└── visits.json          # Estatísticas de visitas
```

### APIs Disponíveis

#### Para Usuários
- `GET /api/subdomain` - Obter subdomínio do usuário
- `POST /api/subdomain` - Criar novo subdomínio
- `PUT /api/subdomain` - Atualizar subdomínio
- `DELETE /api/subdomain` - Remover subdomínio

#### Para Administradores
- `GET /api/admin/subdomains` - Listar todos os subdomínios

### Middleware de Subdomínios

O sistema inclui um middleware que:
1. Captura requisições para subdomínios
2. Identifica o usuário pelo subdomínio
3. Serve o `index.html` personalizado com os dados do usuário
4. Registra visitas automaticamente

## 📝 Exemplo de Uso

### 1. Criar Subdomínio

```javascript
// POST /api/subdomain
{
  "name": "minha-loja",
  "storeTitle": "Minha Loja Online",
  "storeDescription": "As melhores ofertas da internet"
}
```

### 2. Acessar Loja

#### Para Desenvolvimento Local:
Após criar o subdomínio, a loja estará disponível em:
`http://localhost:3000/loja/minha-loja`

#### Para Produção:
Após criar o subdomínio, a loja estará disponível em:
`http://minha-loja.ofertasninja.com`

### 3. Dados Personalizados

Cada subdomínio exibe:
- Produtos específicos do usuário
- Banners personalizados
- Categorias próprias
- Estatísticas individuais

## 🔒 Segurança

- **Validação de Nomes**: Apenas letras minúsculas, números e hífens
- **Unicidade**: Cada nome de subdomínio é único
- **Autenticação**: Todas as APIs requerem autenticação JWT
- **Isolamento**: Cada usuário só acessa seus próprios dados

## 🎯 Funcionalidades

### Para Usuários
- ✅ Criar subdomínio personalizado
- ✅ Editar configurações da loja
- ✅ Remover subdomínio
- ✅ Visualizar estatísticas de visitas
- ✅ Link direto para a loja

### Para Administradores
- ✅ Visualizar todos os subdomínios
- ✅ Buscar subdomínios
- ✅ Acessar lojas diretamente
- ✅ Deletar subdomínios
- ✅ Estatísticas gerais

## 🚨 Limitações

1. **Domínio Principal**: O sistema não funciona com `www.ofertasninja.com` ou `ofertasninja.com`
2. **Nomes Reservados**: Evite nomes como `www`, `api`, `admin`, etc.
3. **Comprimento**: Nomes devem ter entre 3 e 63 caracteres
4. **Caracteres Especiais**: Apenas letras minúsculas, números e hífens

## 🖥️ Desenvolvimento Local

Para testar subdomínios localmente:

1. **Acesse via URL**: `http://localhost:3000/loja/[nome-do-subdominio]`
2. **Exemplo**: `http://localhost:3000/loja/ronny`
3. **Página de Teste**: `http://localhost:3000/test-subdomain.html`

O sistema detecta automaticamente se está rodando em localhost e ajusta os links adequadamente.

## 🔧 Configuração de DNS

Para produção, configure os DNS records:

```
*.ofertasninja.com  A  [IP_DO_SERVIDOR]
ofertasninja.com    A  [IP_DO_SERVIDOR]
```

## 📊 Monitoramento

O sistema registra automaticamente:
- Visitas por subdomínio
- Última visita
- Total de visitas
- Dados de performance

## 🆘 Suporte

Para problemas com subdomínios:
1. Verifique se o nome está disponível
2. Confirme que segue as regras de nomenclatura
3. Teste o acesso direto via IP se necessário
4. Consulte os logs do servidor para erros

---

**Desenvolvido para Ofertas Ninja** 🚀
