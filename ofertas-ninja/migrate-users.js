const fs = require('fs');
const path = require('path');

// Função para ler JSON
function readJSON(file) {
    try {
        return JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
    } catch {
        return null;
    }
}

// Função para escrever JSON
function writeJSON(file, data) {
    try {
        const filePath = path.join(__dirname, file);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        console.log(`Arquivo salvo: ${file}`);
    } catch (error) {
        console.error('Erro ao salvar arquivo:', file, error);
    }
}

// Função para criar diretório do usuário
function createUserDirectory(userId) {
    const userDir = path.join(__dirname, 'users', userId);
    const bannersDir = path.join(userDir, 'banners');
    const categoryIconsDir = path.join(userDir, 'category-icons');
    
    // Criar diretórios
    [userDir, bannersDir, categoryIconsDir].forEach(dir => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
            console.log(`Diretório criado: ${dir}`);
        }
    });
    
    return userDir;
}

// Função para copiar arquivos
function copyFile(source, destination) {
    try {
        if (fs.existsSync(source)) {
            fs.copyFileSync(source, destination);
            console.log(`Arquivo copiado: ${source} -> ${destination}`);
        }
    } catch (error) {
        console.error(`Erro ao copiar arquivo ${source}:`, error);
    }
}

// Função principal de migração
function migrateUsers() {
    console.log('Iniciando migração de usuários...');
    
    // Criar diretório users se não existir
    const usersDir = path.join(__dirname, 'users');
    if (!fs.existsSync(usersDir)) {
        fs.mkdirSync(usersDir, { recursive: true });
        console.log('Diretório users criado');
    }
    
    // Ler usuários existentes
    const users = readJSON('users.json') || [];
    console.log(`Encontrados ${users.length} usuários`);
    
    // Migrar dados para cada usuário
    users.forEach(user => {
        console.log(`\nMigrando usuário: ${user.name} (${user.id})`);
        
        // Criar diretório do usuário
        const userDir = createUserDirectory(user.id);
        
        // Migrar produtos
        const products = readJSON('products.json') || [];
        writeJSON(`users/${user.id}/products.json`, products);
        
        // Migrar banners
        const banners = readJSON('banners.json') || [];
        writeJSON(`users/${user.id}/banners.json`, banners);
        
        // Migrar categorias
        const categories = readJSON('categories.json') || [];
        writeJSON(`users/${user.id}/categories.json`, categories);
        
        // Migrar cliques
        const clicks = readJSON('clicks.json') || {};
        writeJSON(`users/${user.id}/clicks.json`, clicks);
        
        // Migrar visitas
        const visits = readJSON('visits.json') || { index: 0 };
        writeJSON(`users/${user.id}/visits.json`, visits);
        
        // Migrar banners secundários
        const secondaryBanners = readJSON('secondary-banners.json') || [];
        writeJSON(`users/${user.id}/secondary-banners.json`, secondaryBanners);
        
        // Copiar arquivos de banner se existirem
        const globalBannersDir = path.join(__dirname, 'banners');
        const userBannersDir = path.join(userDir, 'banners');
        
        if (fs.existsSync(globalBannersDir)) {
            const bannerFiles = fs.readdirSync(globalBannersDir);
            bannerFiles.forEach(file => {
                const sourcePath = path.join(globalBannersDir, file);
                const destPath = path.join(userBannersDir, file);
                copyFile(sourcePath, destPath);
            });
        }
        
        // Copiar ícones de categoria se existirem
        const globalCategoryIconsDir = path.join(__dirname, 'category-icons');
        const userCategoryIconsDir = path.join(userDir, 'category-icons');
        
        if (fs.existsSync(globalCategoryIconsDir)) {
            const iconFiles = fs.readdirSync(globalCategoryIconsDir);
            iconFiles.forEach(file => {
                const sourcePath = path.join(globalCategoryIconsDir, file);
                const destPath = path.join(userCategoryIconsDir, file);
                copyFile(sourcePath, destPath);
            });
        }
        
        console.log(`Usuário ${user.name} migrado com sucesso`);
    });
    
    console.log('\nMigração concluída!');
    console.log('\nPróximos passos:');
    console.log('1. Teste o sistema com o super admin (superadmin@ofertasninja.com / admin123)');
    console.log('2. Verifique se todos os dados foram migrados corretamente');
    console.log('3. Faça backup dos arquivos antigos antes de removê-los');
}

// Executar migração
if (require.main === module) {
    migrateUsers();
}

module.exports = { migrateUsers };
