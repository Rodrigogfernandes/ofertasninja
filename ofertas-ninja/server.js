const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Diretórios base
const USERS_DIR = path.join(__dirname, 'users');
const BANNERS_DIR = path.join(__dirname, 'banners');
const CATEGORY_ICONS_DIR = path.join(__dirname, 'category-icons');

// Garante que os diretórios existam
[USERS_DIR, BANNERS_DIR, CATEGORY_ICONS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configura multer para salvar com nome original e extensão preservada
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, BANNERS_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    const timestamp = Date.now();
    cb(null, `${name}-${timestamp}${ext}`);
  }
});
const upload = multer({ storage });

// Storage para ícones de categorias
const storageCategory = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, CATEGORY_ICONS_DIR); },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    const timestamp = Date.now();
    cb(null, `${name}-${timestamp}${ext}`);
  }
});
const uploadCategory = multer({ storage: storageCategory });

app.use(express.json());
// Middleware de arquivos estáticos será definido depois das APIs

// Utilitários para JSON
function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
  } catch {
    return null;
  }
}

function writeJSON(file, data) {
  try {
    const filePath = path.join(__dirname, file);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Erro ao salvar arquivo:', file, error);
    throw error;
  }
}

// Função para ler JSON específico do usuário
function readUserJSON(userId, filename) {
  try {
    const userDir = path.join(USERS_DIR, userId);
    const filePath = path.join(userDir, filename);
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

// Função para escrever JSON específico do usuário
function writeUserJSON(userId, filename, data) {
  try {
    const userDir = path.join(USERS_DIR, userId);
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    const filePath = path.join(userDir, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Erro ao salvar arquivo do usuário:', userId, filename, error);
    throw error;
  }
}

// Função para criar estrutura de pastas do usuário
function createUserDirectory(userId) {
  const userDir = path.join(USERS_DIR, userId);
  const bannersDir = path.join(userDir, 'banners');
  const categoryIconsDir = path.join(userDir, 'category-icons');
  
  // Criar diretórios
  [userDir, bannersDir, categoryIconsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
  
  // Criar arquivos JSON vazios
  writeUserJSON(userId, 'products.json', []);
  writeUserJSON(userId, 'banners.json', []);
  writeUserJSON(userId, 'categories.json', []);
  writeUserJSON(userId, 'clicks.json', {});
  writeUserJSON(userId, 'visits.json', { index: 0 });
  writeUserJSON(userId, 'secondary-banners.json', []);
}

// Middleware de autenticação
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Log para debug das APIs de subdomínio
  if (req.path.includes('/subdomain')) {
    console.log('Autenticando requisição para:', req.method, req.path);
    console.log('Authorization header:', authHeader);
    console.log('Token extraído:', token ? 'Token presente' : 'Token ausente');
  }

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso necessário' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      if (req.path.includes('/subdomain')) {
        console.log('Erro ao verificar token:', err.message);
      }
      return res.status(403).json({ error: 'Token inválido' });
    }
    
    if (req.path.includes('/subdomain')) {
      console.log('Token válido para usuário:', user);
    }
    
    req.user = user;
    next();
  });
}

// Middleware para verificar se é super admin
function requireSuperAdmin(req, res, next) {
  const users = readJSON('users.json') || [];
  const user = users.find(u => u.id === req.user.userId);
  
  // Log para debug das APIs de subdomínio
  if (req.path.includes('/subdomain')) {
    console.log('Verificando permissão de super admin para:', req.user);
    console.log('Usuário encontrado:', user);
    console.log('Role do usuário:', user?.role);
  }
  
  if (!user || user.role !== 'super_admin') {
    if (req.path.includes('/subdomain')) {
      console.log('Acesso negado - usuário não é super admin');
    }
    return res.status(403).json({ error: 'Acesso negado. Apenas super administradores podem acessar este recurso.' });
  }
  
  if (req.path.includes('/subdomain')) {
    console.log('Permissão de super admin verificada com sucesso');
  }
  
  next();
}

// Função para verificar limites do plano
function checkPlanLimits(userId, action, currentCount) {
  const users = readJSON('users.json') || [];
  const user = users.find(u => u.id === userId);
  
  if (!user) return { allowed: false, reason: 'Usuário não encontrado' };
  
  // Super admin não tem limites
  if (user.role === 'super_admin') {
    return { allowed: true };
  }
  
  const plans = readJSON('plans.json') || {};
  const userPlan = plans[user.plan] || plans.free;
  
  switch (action) {
    case 'products':
      if (currentCount >= userPlan.maxProducts) {
        return { allowed: false, reason: `Limite de ${userPlan.maxProducts} produtos atingido` };
      }
      break;
    case 'banners':
      if (currentCount >= userPlan.maxBanners) {
        return { allowed: false, reason: `Limite de ${userPlan.maxBanners} banners atingido` };
      }
      break;
    case 'clicks':
      if (userPlan.limits.dailyClicks !== 'unlimited' && currentCount >= userPlan.limits.dailyClicks) {
        return { allowed: false, reason: `Limite de ${userPlan.limits.dailyClicks} cliques diários atingido` };
      }
      break;
  }
  
  return { allowed: true };
}

// Criar super usuário se não existir
function createSuperUser() {
  const users = readJSON('users.json') || [];
  const superAdmin = users.find(u => u.role === 'super_admin');
  
  if (!superAdmin) {
    const superUser = {
      id: 'super_admin_1',
      email: 'superadmin@ofertasninja.com',
      password: '$2b$10$07/3BnuPcxtuUF.IvIqNcOT1yf/qnpKeJCq1dF8cAgU5KgQDQxRZu', // senha: admin123
      name: 'Super Administrador',
      role: 'super_admin',
      plan: 'enterprise',
      planExpiresAt: '2030-12-31T23:59:59.999Z',
      maxProducts: 999999,
      maxBanners: 999999,
      features: [
        'all_features',
        'user_management',
        'system_administration',
        'analytics',
        'reports',
        'integrations',
        'priority_support'
      ],
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      status: 'active'
    };
    
    users.push(superUser);
    writeJSON('users.json', users);
    
    // Criar diretório do super admin
    createUserDirectory(superUser.id);
    
    console.log('Super usuário criado com sucesso!');
    console.log('Email: superadmin@ofertasninja.com');
    console.log('Senha: admin123');
  }
}

// Endpoints de autenticação
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }
    
    if (password.length < 8) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres' });
    }
    
    const users = readJSON('users.json') || [];
    
    // Verificar se email já existe
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'Este email já está em uso' });
    }
    
    // Criar novo usuário
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: `user_${Date.now()}`,
      email,
      password: hashedPassword,
      name,
      role: 'user',
      plan: 'free',
      planExpiresAt: null,
      maxProducts: 10,
      maxBanners: 3,
      features: ['basic_analytics', 'email_support'],
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      status: 'active'
    };
    
    users.push(newUser);
    writeJSON('users.json', users);
    
    // Criar estrutura de pastas e arquivos do usuário
    createUserDirectory(newUser.id);
    
    res.json({ 
      ok: true, 
      message: 'Usuário criado com sucesso',
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        plan: newUser.plan,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }
    
    const users = readJSON('users.json') || [];
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }
    
    if (user.status !== 'active') {
      return res.status(401).json({ error: 'Conta desativada' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }
    
    // Atualizar último login
    user.lastLogin = new Date().toISOString();
    writeJSON('users.json', users);
    
    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        plan: user.plan,
        role: user.role
      }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    res.json({
      ok: true,
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        role: user.role,
        features: user.features
      }
    });
  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Middleware para rotas protegidas
app.use('/api/products', authenticateToken);
app.use('/api/banners', authenticateToken);
app.use('/api/categories', authenticateToken);

// Rota para verificar autenticação do dashboard
app.get('/api/dashboard', authenticateToken, (req, res) => {
  res.json({ 
    ok: true, 
    message: 'Autenticação válida',
    user: {
      id: req.user.userId,
      email: req.user.email,
      plan: req.user.plan,
      role: req.user.role
    }
  });
});

// Contador de visitas específico do usuário
app.post('/api/visit', authenticateToken, (req, res) => {
  const visits = readUserJSON(req.user.userId, 'visits.json') || { index: 0, visits: 0 };
  visits.index = (visits.index || 0) + 1;
  visits.visits = (visits.visits || 0) + 1;
  visits.lastVisit = new Date().toISOString();
  
  // Adicionar contagem diária
  const today = new Date().toISOString().split('T')[0];
  if (!visits.daily) visits.daily = {};
  visits.daily[today] = (visits.daily[today] || 0) + 1;
  
  writeUserJSON(req.user.userId, 'visits.json', visits);
  res.json({ ok: true, visits: visits.visits, index: visits.index });
});

// Obter visitas do usuário (sem incrementar) - para dashboard
app.get('/api/visits-get', authenticateToken, (req, res) => {
  const visits = readUserJSON(req.user.userId, 'visits.json') || { index: 0, visits: 0 };
  res.json({ ok: true, visits: visits.visits, index: visits.index, lastVisit: visits.lastVisit, daily: visits.daily });
});

// Contador de visitas para subdomínios (sem autenticação)
app.post('/api/visit-subdomain', (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId é obrigatório' });
  
  const visits = readUserJSON(userId, 'visits.json') || { index: 0, visits: 0 };
  visits.index = (visits.index || 0) + 1;
  visits.visits = (visits.visits || 0) + 1;
  visits.lastVisit = new Date().toISOString();
  
  // Adicionar contagem diária
  const today = new Date().toISOString().split('T')[0];
  if (!visits.daily) visits.daily = {};
  visits.daily[today] = (visits.daily[today] || 0) + 1;
  
  writeUserJSON(userId, 'visits.json', visits);
  res.json({ ok: true, visits: visits.visits, index: visits.index });
});

// Contador de visitas global (para página principal) - usar super admin
app.post('/api/visit-global', (req, res) => {
  const visits = readUserJSON('super_admin_1', 'visits.json') || { index: 0, visits: 0 };
  visits.index = (visits.index || 0) + 1;
  visits.visits = (visits.visits || 0) + 1;
  visits.lastVisit = new Date().toISOString();
  
  // Adicionar contagem diária
  const today = new Date().toISOString().split('T')[0];
  if (!visits.daily) visits.daily = {};
  visits.daily[today] = (visits.daily[today] || 0) + 1;
  
  writeUserJSON('super_admin_1', 'visits.json', visits);
  res.json({ ok: true, visits: visits.visits, index: visits.index });
});

// Obter visitas globais - usar super admin
app.get('/api/visits-global', (req, res) => {
  const visits = readUserJSON('super_admin_1', 'visits.json') || { index: 0, visits: 0 };
  res.json(visits);
});

// Contador de cliques global (para página principal) - usar super admin
app.post('/api/click-global', (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId é obrigatório' });
    
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Carregar cliques existentes do super admin
    let clicks = readUserJSON('super_admin_1', 'clicks.json') || {};
    
    // Inicializar estrutura para o produto se não existir
    if (!clicks[productId]) {
      clicks[productId] = { total: 0, daily: {} };
    }
    
    // Incrementar total
    clicks[productId].total = (clicks[productId].total || 0) + 1;
    
    // Incrementar cliques do dia
    if (!clicks[productId].daily[today]) {
      clicks[productId].daily[today] = 0;
    }
    clicks[productId].daily[today]++;
    
    // Salvar de volta
    writeUserJSON('super_admin_1', 'clicks.json', clicks);
    
    res.json({ 
      ok: true, 
      message: 'Clique registrado com sucesso',
      clicks: clicks[productId]
    });
  } catch (error) {
    console.error('Erro ao registrar clique global:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Contador de cliques específico do usuário
app.get('/api/click', (req, res) => {
  const { product, userId } = req.query;
  if (!product || !userId) return res.status(400).send('Produto e usuário não especificados');

  const clicks = readUserJSON(userId, 'clicks.json') || {};
  clicks[product] = (clicks[product] || 0) + 1;
  writeUserJSON(userId, 'clicks.json', clicks);

  const products = readUserJSON(userId, 'products.json') || [];
  const prod = products.find(p => p.id === product);
  if (prod && prod.link) {
    res.redirect(prod.link);
  } else {
    res.status(404).send('Produto não encontrado');
  }
});

// Endpoint para obter cliques do usuário
app.get('/api/clicks', authenticateToken, (req, res) => {
  try {
    const clicks = readUserJSON(req.user.userId, 'clicks.json') || {};
    res.json({ ok: true, clicks });
  } catch (error) {
    console.error('Erro ao obter cliques:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Endpoint para atualizar cliques (usado pelo dashboard)
app.post('/api/update-clicks', authenticateToken, (req, res) => {
  try {
    const clicks = req.body;
    writeUserJSON(req.user.userId, 'clicks.json', clicks);
    res.json({ ok: true, message: 'Cliques atualizados com sucesso' });
  } catch (error) {
    console.error('Erro ao atualizar cliques:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Endpoint para registrar clique com data
app.post('/api/register-click', authenticateToken, (req, res) => {
  try {
    const { productId } = req.body;
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Carregar cliques existentes
    let clicks = readUserJSON(req.user.userId, 'clicks.json') || {};
    
    // Inicializar estrutura para o produto se não existir
    if (!clicks[productId]) {
      clicks[productId] = { total: 0, daily: {} };
    }
    
    // Incrementar total
    clicks[productId].total = (clicks[productId].total || 0) + 1;
    
    // Incrementar cliques do dia
    if (!clicks[productId].daily[today]) {
      clicks[productId].daily[today] = 0;
    }
    clicks[productId].daily[today]++;
    
    // Salvar de volta
    writeUserJSON(req.user.userId, 'clicks.json', clicks);
    
    res.json({ 
      ok: true, 
      message: 'Clique registrado com sucesso',
      clicks: clicks[productId]
    });
  } catch (error) {
    console.error('Erro ao registrar clique:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Produtos específicos do usuário
app.get('/api/products', authenticateToken, (req, res) => {
  const products = readUserJSON(req.user.userId, 'products.json') || [];
  res.json(products);
});

app.post('/api/products', authenticateToken, (req, res) => {
  const products = req.body;
  writeUserJSON(req.user.userId, 'products.json', products);
  res.json({ ok: true });
});

// Banners principais específicos do usuário
app.get('/api/banners', authenticateToken, (req, res) => {
  const banners = readUserJSON(req.user.userId, 'banners.json') || [];
  res.json(banners);
});

app.post('/api/banners', authenticateToken, (req, res) => {
  const banners = req.body;
  writeUserJSON(req.user.userId, 'banners.json', banners);
  res.json({ ok: true });
});

// Listar arquivos da pasta banners do usuário
app.get('/api/banner-files', authenticateToken, (req, res) => {
  try {
    const userBannerDir = path.join(USERS_DIR, req.user.userId, 'banners');
    if (!fs.existsSync(userBannerDir)) {
      fs.mkdirSync(userBannerDir, { recursive: true });
    }
    
    const files = fs.readdirSync(userBannerDir)
      .filter(file => {
        const ext = path.extname(file).toLowerCase();
        return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
      })
      .map(file => ({
        filename: file,
        url: `/users/${req.user.userId}/banners/${file}`,
        size: fs.statSync(path.join(userBannerDir, file)).size,
        createdAt: fs.statSync(path.join(userBannerDir, file)).birthtime
      }));
    res.json(files);
  } catch (error) {
    console.error('Erro ao listar arquivos de banner:', error);
    res.status(500).json({ error: 'Erro ao listar arquivos' });
  }
});

// Excluir arquivo de banner do usuário
app.delete('/api/banner-files/:filename', authenticateToken, (req, res) => {
  try {
    const filename = req.params.filename;
    const userBannerDir = path.join(USERS_DIR, req.user.userId, 'banners');
    const filePath = path.join(userBannerDir, filename);
    
    // Verificar se o arquivo existe
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }
    
    // Excluir o arquivo
    fs.unlinkSync(filePath);
    console.log('Arquivo excluído:', filename);
    
    res.json({ ok: true, message: 'Arquivo excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir arquivo:', error);
    res.status(500).json({ error: 'Erro ao excluir arquivo' });
  }
});

// Banners secundários específicos do usuário
app.get('/api/secondary-banners', authenticateToken, (req, res) => {
  const banners = readUserJSON(req.user.userId, 'secondary-banners.json') || [];
  res.json(banners);
});

app.post('/api/secondary-banners', authenticateToken, (req, res) => {
  writeUserJSON(req.user.userId, 'secondary-banners.json', req.body);
  res.json({ ok: true });
});

// Categorias específicas do usuário
app.get('/api/categories', authenticateToken, (req, res) => {
  const categories = readUserJSON(req.user.userId, 'categories.json') || [];
  res.json(categories);
});

app.post('/api/categories', authenticateToken, (req, res) => {
  writeUserJSON(req.user.userId, 'categories.json', req.body);
  res.json({ ok: true });
});

// Upload de imagem para banners do usuário
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  // Mover arquivo para pasta do usuário
  const userBannerDir = path.join(USERS_DIR, req.user.userId, 'banners');
  if (!fs.existsSync(userBannerDir)) {
    fs.mkdirSync(userBannerDir, { recursive: true });
  }
  
  const newPath = path.join(userBannerDir, req.file.filename);
  fs.renameSync(req.file.path, newPath);

  console.log('Arquivo recebido:', req.file);
  res.json({ url: `/users/${req.user.userId}/banners/${req.file.filename}` });
});

// Upload de imagem para ícones de categoria do usuário
app.post('/api/upload-category', authenticateToken, uploadCategory.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  
  // Mover arquivo para pasta do usuário
  const userCategoryDir = path.join(USERS_DIR, req.user.userId, 'category-icons');
  if (!fs.existsSync(userCategoryDir)) {
    fs.mkdirSync(userCategoryDir, { recursive: true });
  }
  
  const newPath = path.join(userCategoryDir, req.file.filename);
  fs.renameSync(req.file.path, newPath);
  
  res.json({ url: `/users/${req.user.userId}/category-icons/${req.file.filename}` });
});

// Listar arquivos de ícones de categoria do usuário
app.get('/api/category-files', authenticateToken, (req, res) => {
  try {
    const userCategoryDir = path.join(USERS_DIR, req.user.userId, 'category-icons');
    if (!fs.existsSync(userCategoryDir)) {
      fs.mkdirSync(userCategoryDir, { recursive: true });
    }
    
    const files = fs.readdirSync(userCategoryDir)
      .filter(file => ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(path.extname(file).toLowerCase()))
      .map(file => ({
        filename: file,
        url: `/users/${req.user.userId}/category-icons/${file}`,
        size: fs.statSync(path.join(userCategoryDir, file)).size,
        createdAt: fs.statSync(path.join(userCategoryDir, file)).birthtime
      }));
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar ícones de categoria' });
  }
});

// Excluir arquivo de ícone de categoria do usuário
app.delete('/api/category-files/:filename', authenticateToken, (req, res) => {
  try {
    const filename = req.params.filename;
    const userCategoryDir = path.join(USERS_DIR, req.user.userId, 'category-icons');
    const filePath = path.join(userCategoryDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Arquivo não encontrado' });
    }
    fs.unlinkSync(filePath);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir arquivo' });
  }
});

// Endpoints de administração (apenas super admin)
app.get('/api/admin/users', authenticateToken, requireSuperAdmin, (req, res) => {
  try {
    const users = readJSON('users.json') || [];
    // Remover senhas dos dados retornados
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    res.json(usersWithoutPasswords);
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/admin/users/:userId/status', authenticateToken, requireSuperAdmin, (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;
    
    if (!['active', 'inactive', 'suspended'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }
    
    const users = readJSON('users.json') || [];
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    users[userIndex].status = status;
    writeJSON('users.json', users);
    
    res.json({ ok: true, message: 'Status do usuário atualizado com sucesso' });
  } catch (error) {
    console.error('Erro ao atualizar status do usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.delete('/api/admin/users/:userId', authenticateToken, requireSuperAdmin, (req, res) => {
  try {
    const { userId } = req.params;
    
    const users = readJSON('users.json') || [];
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    // Não permitir deletar super admin
    if (users[userIndex].role === 'super_admin') {
      return res.status(403).json({ error: 'Não é possível deletar um super administrador' });
    }
    
    // Remover usuário da lista
    users.splice(userIndex, 1);
    writeJSON('users.json', users);
    
    // Remover pasta do usuário
    const userDir = path.join(USERS_DIR, userId);
    if (fs.existsSync(userDir)) {
      fs.rmSync(userDir, { recursive: true, force: true });
    }
    
    res.json({ ok: true, message: 'Usuário deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ===== APIs DE SUBDOMÍNIO =====

// Função para ler subdomínios
function readSubdomains() {
  try {
    const data = fs.readFileSync('subdomains.json', 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { subdomains: {} };
  }
}

// Função para escrever subdomínios
function writeSubdomains(data) {
  fs.writeFileSync('subdomains.json', JSON.stringify(data, null, 2));
}

// GET - Obter subdomínio do usuário
app.get('/api/subdomain', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    const subdomainsData = readSubdomains();
    
    const userSubdomain = subdomainsData.subdomains[userId];
    
    if (userSubdomain) {
      res.json({ ok: true, subdomain: userSubdomain });
    } else {
      res.json({ ok: true, subdomain: null });
    }
  } catch (error) {
    console.error('Erro ao obter subdomínio:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST - Criar subdomínio
app.post('/api/subdomain', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    const { name, storeTitle, storeDescription } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Nome do subdomínio é obrigatório' });
    }
    
    // Validar formato do nome
    if (!/^[a-z0-9-]+$/.test(name)) {
      return res.status(400).json({ error: 'Nome do subdomínio deve conter apenas letras minúsculas, números e hífens' });
    }
    
    // Verificar se o nome já está em uso
    const subdomainsData = readSubdomains();
    const existingSubdomain = Object.values(subdomainsData.subdomains).find(s => s.name === name);
    
    if (existingSubdomain) {
      return res.status(400).json({ error: 'Este nome de subdomínio já está em uso' });
    }
    
    // Criar subdomínio
    const newSubdomain = {
      name: name,
      storeTitle: storeTitle || '',
      storeDescription: storeDescription || '',
      createdAt: new Date().toISOString(),
      userId: userId
    };
    
    subdomainsData.subdomains[userId] = newSubdomain;
    writeSubdomains(subdomainsData);
    
    res.json({ ok: true, subdomain: newSubdomain });
  } catch (error) {
    console.error('Erro ao criar subdomínio:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT - Atualizar subdomínio
app.put('/api/subdomain', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    const { name, storeTitle, storeDescription } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Nome do subdomínio é obrigatório' });
    }
    
    // Validar formato do nome
    if (!/^[a-z0-9-]+$/.test(name)) {
      return res.status(400).json({ error: 'Nome do subdomínio deve conter apenas letras minúsculas, números e hífens' });
    }
    
    const subdomainsData = readSubdomains();
    const currentSubdomain = subdomainsData.subdomains[userId];
    
    if (!currentSubdomain) {
      return res.status(404).json({ error: 'Subdomínio não encontrado' });
    }
    
    // Se o nome mudou, verificar se já está em uso
    if (name !== currentSubdomain.name) {
      const existingSubdomain = Object.values(subdomainsData.subdomains).find(s => s.name === name);
      if (existingSubdomain) {
        return res.status(400).json({ error: 'Este nome de subdomínio já está em uso' });
      }
    }
    
    // Atualizar subdomínio
    const updatedSubdomain = {
      ...currentSubdomain,
      name: name,
      storeTitle: storeTitle || '',
      storeDescription: storeDescription || '',
      updatedAt: new Date().toISOString()
    };
    
    subdomainsData.subdomains[userId] = updatedSubdomain;
    writeSubdomains(subdomainsData);
    
    res.json({ ok: true, subdomain: updatedSubdomain });
  } catch (error) {
    console.error('Erro ao atualizar subdomínio:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE - Remover subdomínio
app.delete('/api/subdomain', authenticateToken, (req, res) => {
  try {
    const { userId } = req.user;
    const subdomainsData = readSubdomains();
    
    if (!subdomainsData.subdomains[userId]) {
      return res.status(404).json({ error: 'Subdomínio não encontrado' });
    }
    
    // Remover subdomínio
    delete subdomainsData.subdomains[userId];
    writeSubdomains(subdomainsData);
    
    res.json({ ok: true, message: 'Subdomínio removido com sucesso' });
  } catch (error) {
    console.error('Erro ao remover subdomínio:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET - Listar todos os subdomínios (apenas para super admin)
app.get('/api/admin/subdomains', authenticateToken, requireSuperAdmin, (req, res) => {
  try {
    const subdomainsData = readSubdomains();
    res.json({ ok: true, subdomains: subdomainsData.subdomains });
  } catch (error) {
    console.error('Erro ao listar subdomínios:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET - Buscar subdomínio de um usuário específico (apenas para super admin)
app.get('/api/admin/users/:userId/subdomain', authenticateToken, requireSuperAdmin, (req, res) => {
  console.log('API chamada: GET /api/admin/users/:userId/subdomain', req.params);
  try {
    const { userId } = req.params;
    console.log('Buscando subdomínio para usuário:', userId);
    const subdomainsData = readSubdomains();
    
    // Buscar subdomínio do usuário
    const userSubdomain = Object.values(subdomainsData.subdomains).find(s => s.userId === userId);
    console.log('Subdomínio encontrado:', userSubdomain);
    
    if (userSubdomain) {
      res.json({ ok: true, subdomain: userSubdomain });
    } else {
      res.json({ ok: true, subdomain: null });
    }
  } catch (error) {
    console.error('Erro ao buscar subdomínio do usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// PUT - Atualizar subdomínio de um usuário (apenas para super admin)
app.put('/api/admin/users/:userId/subdomain', authenticateToken, requireSuperAdmin, (req, res) => {
  try {
    const { userId } = req.params;
    const { name, storeTitle, storeDescription } = req.body;
    
    const subdomainsData = readSubdomains();
    
    // Verificar se o nome do subdomínio já existe para outro usuário
    const existingSubdomain = Object.values(subdomainsData.subdomains).find(s => 
      s.name === name && s.userId !== userId
    );
    
    if (existingSubdomain) {
      return res.status(400).json({ error: 'Este nome de subdomínio já está em uso' });
    }
    
    // Buscar subdomínio atual do usuário
    let userSubdomain = Object.values(subdomainsData.subdomains).find(s => s.userId === userId);
    
    if (userSubdomain) {
      // Atualizar subdomínio existente
      userSubdomain.name = name;
      userSubdomain.storeTitle = storeTitle;
      userSubdomain.storeDescription = storeDescription;
      userSubdomain.updatedAt = new Date().toISOString();
    } else {
      // Criar novo subdomínio
      userSubdomain = {
        id: `subdomain_${Date.now()}`,
        userId: userId,
        name: name,
        storeTitle: storeTitle,
        storeDescription: storeDescription,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      subdomainsData.subdomains[userSubdomain.id] = userSubdomain;
    }
    
    // Salvar alterações
    writeJSON('subdomains.json', subdomainsData);
    
    res.json({ ok: true, subdomain: userSubdomain });
  } catch (error) {
    console.error('Erro ao atualizar subdomínio:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ===== MIDDLEWARE PARA SUBDOMÍNIOS DINÂMICOS =====

// Middleware para capturar subdomínios
app.use((req, res, next) => {
  const host = req.get('host');
  
  // Verificar se é um subdomínio (ex: usuario.ofertasninja.com)
  if (host && host.includes('.ofertasninja.com')) {
    const subdomain = host.split('.')[0];
    
    // Ignorar se for o domínio principal
    if (subdomain === 'www' || subdomain === 'ofertasninja') {
      return next();
    }
    
    // Buscar usuário pelo subdomínio
    const subdomainsData = readSubdomains();
    const userSubdomain = Object.values(subdomainsData.subdomains).find(s => s.name === subdomain);
    
    if (userSubdomain) {
      // Adicionar informações do subdomínio à requisição
      req.subdomain = userSubdomain;
      req.userId = userSubdomain.userId;
      
      // Se for a página principal, servir o index.html personalizado
      if (req.path === '/' || req.path === '/index.html') {
        return serveSubdomainIndex(req, res);
      }
    }
  }
  
  next();
});

// Rota para acessar subdomínios via localhost (para desenvolvimento)
app.get('/loja/:subdomain', (req, res) => {
  const { subdomain } = req.params;
  
  // Buscar usuário pelo subdomínio
  const subdomainsData = readSubdomains();
  const userSubdomain = Object.values(subdomainsData.subdomains).find(s => s.name === subdomain);
  
  if (userSubdomain) {
    req.subdomain = userSubdomain;
    req.userId = userSubdomain.userId;
    return serveSubdomainIndex(req, res);
  } else {
    res.status(404).send(`
      <html>
        <head><title>Subdomínio não encontrado</title></head>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h1>Subdomínio não encontrado</h1>
          <p>O subdomínio "${subdomain}" não existe.</p>
          <p><a href="/">Voltar ao site principal</a></p>
        </body>
      </html>
    `);
  }
});

// Função para servir index.html personalizado para subdomínios
function serveSubdomainIndex(req, res) {
  try {
    const subdomain = req.subdomain;
    const userId = req.userId;
    
    // Ler dados do usuário
    const userProducts = readUserJSON(userId, 'products.json') || [];
    const userBanners = readUserJSON(userId, 'banners.json') || [];
    const userCategories = readUserJSON(userId, 'categories.json') || [];
    const userSecondaryBanners = readUserJSON(userId, 'secondary-banners.json') || [];
    
    // Ler o template do index.html
    let indexContent = fs.readFileSync('index.html', 'utf8');
    
    // Substituir dados dinamicamente
    indexContent = indexContent.replace(
      /<title>.*?<\/title>/,
      `<title>${subdomain.storeTitle || 'Ofertas Ninja'}</title>`
    );
    
    // Adicionar meta description se existir
    if (subdomain.storeDescription) {
      indexContent = indexContent.replace(
        /<meta name="viewport"/,
        `<meta name="description" content="${subdomain.storeDescription}">\n    <meta name="viewport"`
      );
    }
    
    // Ler dados adicionais do usuário
    const userClicks = readUserJSON(userId, 'clicks.json') || { total: 0 };
    const userVisits = readUserJSON(userId, 'visits.json') || { visits: 0 };
    
    // Substituir dados dos produtos
    const productsScript = `
      <script>
        window.products = ${JSON.stringify(userProducts)};
        window.banners = ${JSON.stringify(userBanners)};
        window.categories = ${JSON.stringify(userCategories)};
        window.secondaryBanners = ${JSON.stringify(userSecondaryBanners)};
        window.clicks = ${JSON.stringify(userClicks)};
        window.visits = ${JSON.stringify(userVisits)};
        window.userId = '${userId}';
        window.subdomain = '${subdomain.name}';
      </script>
    `;
    
    // Inserir script antes do fechamento do </head>
    indexContent = indexContent.replace('</head>', `${productsScript}\n  </head>`);
    
    // Registrar visita
    const visits = readUserJSON(userId, 'visits.json') || { index: 0, visits: 0 };
    visits.index = (visits.index || 0) + 1;
    visits.visits = (visits.visits || 0) + 1;
    visits.lastVisit = new Date().toISOString();
    
    // Adicionar contagem diária
    const today = new Date().toISOString().split('T')[0];
    if (!visits.daily) visits.daily = {};
    visits.daily[today] = (visits.daily[today] || 0) + 1;
    
    writeUserJSON(userId, 'visits.json', visits);
    
    res.setHeader('Content-Type', 'text/html');
    res.send(indexContent);
  } catch (error) {
    console.error('Erro ao servir subdomínio:', error);
    res.status(500).send('Erro interno do servidor');
  }
}

// Servir arquivos estáticos dos usuários
app.use('/users/:userId/banners', (req, res, next) => {
  const { userId } = req.params;
  const userBannerDir = path.join(USERS_DIR, userId, 'banners');
  express.static(userBannerDir)(req, res, next);
});

app.use('/users/:userId/category-icons', (req, res, next) => {
  const { userId } = req.params;
  const userCategoryDir = path.join(USERS_DIR, userId, 'category-icons');
  express.static(userCategoryDir)(req, res, next);
});

// Servir imagens da pasta /banners (global) - redirecionar para super admin
app.use('/banners', (req, res, next) => {
  const superAdminBannerDir = path.join(USERS_DIR, 'super_admin_1', 'banners');
  express.static(superAdminBannerDir)(req, res, next);
});

// Servir imagens da pasta /category-icons (global) - redirecionar para super admin
app.use('/category-icons', (req, res, next) => {
  const superAdminCategoryDir = path.join(USERS_DIR, 'super_admin_1', 'category-icons');
  express.static(superAdminCategoryDir)(req, res, next);
});

// Rota para URLs amigáveis dos produtos
app.get('/produto/:code', (req, res) => {
  const { code } = req.params;
  
  // Ler o arquivo produto.html e enviar
  const produtoPath = path.join(__dirname, 'produto.html');
  if (fs.existsSync(produtoPath)) {
    res.sendFile(produtoPath);
  } else {
    res.status(404).send('Página não encontrada');
  }
});

// Rota para produto.html com parâmetros
app.get('/produto.html', (req, res) => {
  const produtoPath = path.join(__dirname, 'produto.html');
  if (fs.existsSync(produtoPath)) {
    res.sendFile(produtoPath);
  } else {
    res.status(404).send('Página não encontrada');
  }
});

// Rota para teste-produto.html
app.get('/teste-produto/:code', (req, res) => {
  const testePath = path.join(__dirname, 'teste-produto.html');
  if (fs.existsSync(testePath)) {
    res.sendFile(testePath);
  } else {
    res.status(404).send('Página não encontrada');
  }
});

// Servir arquivos JSON globais (redirecionar para super admin)
app.get('/banners.json', (req, res) => {
  const superAdminBanners = readUserJSON('super_admin_1', 'banners.json') || [];
  res.json(superAdminBanners);
});

app.get('/products.json', (req, res) => {
  const superAdminProducts = readUserJSON('super_admin_1', 'products.json') || [];
  res.json(superAdminProducts);
});

app.get('/categories.json', (req, res) => {
  const superAdminCategories = readUserJSON('super_admin_1', 'categories.json') || [];
  res.json(superAdminCategories);
});

app.get('/clicks.json', (req, res) => {
  const superAdminClicks = readUserJSON('super_admin_1', 'clicks.json') || {};
  res.json(superAdminClicks);
});

app.get('/visits.json', (req, res) => {
  const superAdminVisits = readUserJSON('super_admin_1', 'visits.json') || { index: 0, visits: 0 };
  res.json(superAdminVisits);
});

app.get('/secondary-banners.json', (req, res) => {
  const superAdminSecondaryBanners = readUserJSON('super_admin_1', 'secondary-banners.json') || [];
  res.json(superAdminSecondaryBanners);
});

// Servir arquivos estáticos por último (depois de todas as APIs)
app.use(express.static('.'));

// Criar super usuário na inicialização
createSuperUser();

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta ${PORT}`);
  console.log(`Para acessar o dashboard: http://localhost:${PORT}/dashboard.html`);
  console.log(`Para acessar o site: http://localhost:${PORT}`);
  console.log(`Super Admin - Email: superadmin@ofertasninja.com, Senha: admin123`);
});
