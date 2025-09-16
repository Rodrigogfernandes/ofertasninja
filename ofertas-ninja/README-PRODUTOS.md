# URLs dos Produtos - Ofertas Ninja

## Como Funciona

O sistema agora suporta URLs amigáveis para cada produto, permitindo que você divulgue produtos específicos usando links curtos e fáceis de lembrar.

## Formatos de URL Suportados

### 1. URL Amigável (Recomendado)
```
https://seudominio.com/produto/CODIGO_DO_PRODUTO
```

**Exemplo:**
```
https://seudominio.com/produto/001
https://seudominio.com/produto/ABC123
```

### 2. URL com Parâmetros
```
https://seudominio.com/produto.html?code=CODIGO_DO_PRODUTO&id=ID_DO_PRODUTO
```

**Exemplo:**
```
https://seudominio.com/produto.html?code=001&id=produto_123
```

## Como Usar

### Para Divulgação
1. **Encontre o código do produto** no arquivo `products.json`
2. **Use o formato amigável**: `https://seudominio.com/produto/CODIGO`
3. **Compartilhe o link** diretamente

### Exemplo Prático
Se você tem um produto com `sequentialId: "001"` no `products.json`:

```json
{
  "id": "produto_123",
  "sequentialId": "001",
  "title": "Produto Incrível",
  "description": "Descrição do produto...",
  "image": "imagem.jpg",
  "link": "https://afiliado.com/produto"
}
```

A URL para divulgação será:
```
https://seudominio.com/produto/001
```

## Benefícios

✅ **URLs Curtas**: Fáceis de lembrar e compartilhar  
✅ **SEO Amigável**: URLs limpas para melhor indexação  
✅ **Rastreamento**: Mantém o sistema de clicks funcionando  
✅ **Responsivo**: Funciona em todos os dispositivos  
✅ **Página Dedicada**: Cada produto tem sua própria página  

## Estrutura da Página do Produto

A página `produto.html` exibe:

- **Badge do produto** (código sequencial)
- **Título do produto**
- **Imagem em alta resolução**
- **Informações técnicas** (ID, Link)
- **Descrição completa**
- **Botão "Ver Oferta"** (com rastreamento de clicks)
- **Botão "Voltar"** para a página principal

## Configuração do Servidor

O arquivo `.htaccess` já está configurado para:

- **URLs amigáveis** funcionarem
- **Compressão GZIP** para melhor performance
- **Cache de arquivos estáticos**
- **CORS** para arquivos JSON

## Compatibilidade

- ✅ **Apache** (com mod_rewrite)
- ✅ **Nginx** (configuração similar necessária)
- ✅ **Servidores locais** (XAMPP, WAMP, etc.)
- ✅ **Hospedagem compartilhada**

## Troubleshooting

### Se as URLs amigáveis não funcionarem:
1. Verifique se o mod_rewrite está habilitado
2. Confirme se o `.htaccess` está na raiz do site
3. Teste com URLs com parâmetros como fallback

### Para testar localmente:
```
http://localhost/produto/001
http://localhost/produto.html?code=001
```

## Exemplos de URLs para Divulgação

```
https://seudominio.com/produto/001
https://seudominio.com/produto/002
https://seudominio.com/produto/ABC123
https://seudominio.com/produto/PRODUTO_ESPECIAL
```

Agora você pode divulgar produtos específicos usando URLs curtas e profissionais! 🚀 