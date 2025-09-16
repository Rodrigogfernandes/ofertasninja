/**
 * Função utilitária para logout completo e limpeza de cache
 * Esta função limpa todos os dados de autenticação e cache do navegador
 */
function performCompleteLogout() {
    try {
        // 1. Limpar todos os dados de autenticação
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userPlan');
        
        // 2. Limpar todo o localStorage
        localStorage.clear();
        
        // 3. Limpar sessionStorage
        sessionStorage.clear();
        
        // 4. Limpar cookies
        const cookies = document.cookie.split(";");
        cookies.forEach(function(cookie) {
            const eqPos = cookie.indexOf("=");
            const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        });
        
        // 5. Limpar cache do navegador (Service Workers)
        if ('caches' in window) {
            caches.keys().then(function(names) {
                for (let name of names) {
                    caches.delete(name);
                }
            });
        }
        
        // 6. Limpar cache de imagens e recursos
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(function(registrations) {
                for (let registration of registrations) {
                    registration.unregister();
                }
            });
        }
        
        // 7. Forçar limpeza de cache do navegador
        if (window.location.reload) {
            // Limpar cache antes de redirecionar
            window.location.reload(true);
        }
        
        // 8. Redirecionar para página de login após um pequeno delay
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 100);
        
    } catch (error) {
        console.error('Erro durante logout:', error);
        // Fallback: limpeza básica e redirecionamento
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = 'auth.html';
    }
}

/**
 * Função para logout específico de admin (redireciona para auth.html)
 */
function performAdminLogout() {
    performCompleteLogout();
    // O redirecionamento já está incluído na função principal
}

/**
 * Função para logout específico de dashboard (redireciona para auth.html)
 */
function performDashboardLogout() {
    performCompleteLogout();
    // O redirecionamento já está incluído na função principal
}

/**
 * Função para logout específico de pricing (redireciona para /auth.html)
 */
function performPricingLogout() {
    try {
        // Limpeza completa
        performCompleteLogout();
        
        // Redirecionamento específico para pricing
        setTimeout(() => {
            window.location.href = '/auth.html';
        }, 100);
        
    } catch (error) {
        console.error('Erro durante logout do pricing:', error);
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = '/auth.html';
    }
}

// Exportar funções para uso global
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        performCompleteLogout,
        performAdminLogout,
        performDashboardLogout,
        performPricingLogout
    };
}
