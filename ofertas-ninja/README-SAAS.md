# 🚀 Ofertas Ninja - SaaS

**Transforme seu negócio com ofertas que convertem!**

Ofertas Ninja é uma plataforma SaaS completa para criação, gerenciamento e análise de ofertas e produtos promocionais. Ideal para e-commerces, marketplaces e empresas que desejam aumentar suas vendas através de ofertas estratégicas.

## ✨ Funcionalidades Principais

### 🎯 **Gestão de Produtos**
- Cadastro ilimitado de produtos (conforme plano)
- Preços antigos e atuais para cálculo de desconto
- Categorização inteligente
- Upload de imagens otimizadas
- Links diretos para compra

### 🎨 **Sistema de Banners**
- Banners principais e secundários
- Upload de imagens personalizadas
- Posicionamento estratégico
- A/B testing integrado

### 📊 **Analytics Avançados**
- Contador de cliques em tempo real
- Análise de conversão
- Relatórios de performance
- Gráficos interativos
- Filtros por período

### 🔄 **Carrossel de Ofertas**
- "Mais Buscados do Dia" automático
- Ordenação por popularidade
- Lazy loading para performance
- Navegação touch-friendly
- Cálculo automático de desconto

## 💰 Planos de Assinatura

### 🆓 **Gratuito**
- **Preço:** R$ 0/mês
- **Produtos:** Até 10
- **Banners:** Até 3
- **Cliques/dia:** 100
- **Visitas/mês:** 1.000
- **Recursos:** Analytics básicos, Suporte por email

### 🚀 **Básico**
- **Preço:** R$ 29,90/mês
- **Produtos:** Até 100
- **Banners:** Até 10
- **Cliques/dia:** 1.000
- **Visitas/mês:** 10.000
- **Recursos:** Analytics avançados, Relatórios, Domínio personalizado

### ⭐ **Profissional** *(Mais Popular)*
- **Preço:** R$ 79,90/mês
- **Produtos:** Até 500
- **Banners:** Até 25
- **Cliques/dia:** 5.000
- **Visitas/mês:** 50.000
- **Recursos:** Integrações, Suporte prioritário, White label

### 🏢 **Enterprise**
- **Preço:** R$ 199,90/mês
- **Produtos:** Até 1.000
- **Banners:** Até 50
- **Cliques/dia:** Ilimitado
- **Visitas/mês:** Ilimitado
- **Recursos:** API completa, Suporte dedicado, Personalização total

## 🛠️ Tecnologias Utilizadas

### **Frontend**
- HTML5, CSS3, JavaScript ES6+
- Design responsivo e moderno
- Interface intuitiva e acessível
- Animações suaves e transições

### **Backend**
- Node.js com Express
- Autenticação JWT
- Criptografia bcrypt
- Sistema de arquivos otimizado

### **Segurança**
- Autenticação segura
- Criptografia de senhas
- Tokens JWT com expiração
- Validação de dados
- Proteção contra ataques comuns

## 🚀 Como Usar

### **1. Primeiro Acesso**
1. Acesse [auth.html](/auth.html)
2. Crie sua conta gratuita
3. Escolha seu plano
4. Comece a usar imediatamente

### **2. Configuração Inicial**
1. Adicione suas categorias
2. Configure banners principais
3. Cadastre seus primeiros produtos
4. Personalize cores e layout

### **3. Gestão Diária**
1. Monitore cliques e conversões
2. Analise relatórios de performance
3. Otimize produtos baseado em dados
4. Ajuste estratégias conforme necessário

## 📱 Recursos por Plano

| Recurso | Gratuito | Básico | Profissional | Enterprise |
|---------|----------|---------|--------------|------------|
| Produtos | 10 | 100 | 500 | 1.000 |
| Banners | 3 | 10 | 25 | 50 |
| Analytics | Básico | Avançado | Avançado | Avançado |
| Relatórios | ❌ | ✅ | ✅ | ✅ |
| Domínio Personalizado | ❌ | ✅ | ✅ | ✅ |
| White Label | ❌ | ❌ | ✅ | ✅ |
| API Access | ❌ | ❌ | ❌ | ✅ |
| Suporte | Email | Email | Prioritário | Dedicado |

## 🔐 Segurança e Privacidade

- **Dados Criptografados:** Todas as senhas são criptografadas com bcrypt
- **Tokens JWT:** Autenticação segura com expiração automática
- **Isolamento de Dados:** Cada usuário tem seus dados isolados
- **Backup Automático:** Sistema de backup para preservar dados
- **SSL/HTTPS:** Conexões criptografadas (em produção)

## 📈 Roadmap

### **Versão 2.0** *(Q2 2024)*
- [ ] Integração com gateways de pagamento
- [ ] Sistema de notificações push
- [ ] App mobile nativo
- [ ] Integração com WhatsApp Business

### **Versão 3.0** *(Q3 2024)*
- [ ] IA para otimização de preços
- [ ] Sistema de cupons automáticos
- [ ] Integração com redes sociais
- [ ] Marketplace de templates

### **Versão 4.0** *(Q4 2024)*
- [ ] Sistema de afiliados
- [ ] Multi-idiomas
- [ ] Integração com CRMs
- [ ] Analytics preditivo

## 🤝 Suporte

### **Gratuito**
- Documentação completa
- Base de conhecimento
- Suporte por email (48h)

### **Pago**
- Suporte prioritário (24h)
- Suporte dedicado (Enterprise)
- Treinamento personalizado
- Implementação assistida

## 💡 Casos de Uso

### **E-commerce**
- Gestão de ofertas flash
- Análise de conversão
- Otimização de preços
- Campanhas sazonais

### **Marketplace**
- Gestão de vendedores
- Controle de comissões
- Analytics por categoria
- Relatórios de performance

### **Agencias**
- Gestão de múltiplos clientes
- White label completo
- Relatórios personalizados
- API para integrações

## 🔧 Desenvolvimento

### **Instalação Local**
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/ofertas-ninja.git

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env

# Inicie o servidor
npm start
```

### **Variáveis de Ambiente**
```env
PORT=3000
JWT_SECRET=sua-chave-secreta-aqui
NODE_ENV=development
```

### **Estrutura do Projeto**
```
ofertas-ninja/
├── auth.html              # Página de autenticação
├── pricing.html           # Página de planos
├── checkout.html          # Página de checkout
├── dashboard.html         # Dashboard principal
├── index.html            # Página principal
├── produto.html          # Página de produto
├── server.js             # Servidor Node.js
├── users.json            # Base de usuários
├── plans.json            # Configuração de planos
├── user_data/            # Dados por usuário
├── banners/              # Imagens de banners
├── category-icons/       # Ícones de categorias
└── README-SAAS.md        # Este arquivo
```

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🙏 Agradecimentos

- Comunidade open source
- Contribuidores do projeto
- Usuários beta testers
- Equipe de desenvolvimento

## 📞 Contato

- **Email:** contato@ofertasninja.com
- **Website:** [ofertasninja.com](https://ofertasninja.com)
- **LinkedIn:** [Ofertas Ninja](https://linkedin.com/company/ofertas-ninja)
- **Twitter:** [@ofertasninja](https://twitter.com/ofertasninja)

---

**Transforme seu negócio hoje mesmo com Ofertas Ninja! 🚀**

*Desenvolvido com ❤️ pela equipe Ofertas Ninja*

