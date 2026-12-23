let menuOpen = false;

document.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = getCookie('userLogged');
    const selectedProfile = getSelectedProfile();
    
    if (isLoggedIn && selectedProfile) {
        loadLoggedInMenu(selectedProfile);
    } else {
        loadGuestMenu();
    }

    if (isLoggedIn == 'admin@admin.com'){
        addAdminFunctions();
    }
    
    const userIcon = document.querySelector('.user');
    const profileMenu = document.getElementById('profileMenu');
    
    if (userIcon) {
        userIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });
    }
    
    document.addEventListener('click', (e) => {
        if (menuOpen && profileMenu && userIcon && 
            !profileMenu.contains(e.target) && 
            !userIcon.contains(e.target)) {
            closeMenu();
        }
    });
});

function addAdminFunctions(){
    const ul = document.getElementById('tabs');
    const li1 = createElement('li');
    ul.appendChild(li1);
    const a1 = createElement('a');
    a1.href = 'addmovie.html';
    a1.textContent = 'Adicionar Filme';
    li1.appendChild(a1);
    const li2 = createElement('li');
    ul.appendChild(li2);
    const a2 = createElement('a');
    a2.href = 'movie-management.html';
    a2.textContent = 'Gerir Filmes';
    li2.appendChild(a2);
    const li3 = createElement('li');
    ul.appendChild(li3);
    const a3 = createElement('a');
    a3.href = 'genremanagement.html';
    a3.textContent = 'Gerir Géneros';
    li3.appendChild(a3);
}

function loadLoggedInMenu(profile) {
    const usrPfp = document.getElementById('usrPfp');
    if (usrPfp && profile.imageUrl) {
        usrPfp.src = profile.imageUrl;
    }
    
    const menuContent = document.querySelector('#profileMenu .menu-content');
    if (menuContent) {
        while (menuContent.firstChild) {
            menuContent.removeChild(menuContent.firstChild);
        }
        
        const menuUserInfo = document.createElement('div');
        menuUserInfo.className = 'menu-user-info';
        
        const menuUserPfp = document.createElement('img');
        menuUserPfp.id = 'menuUserPfp';
        menuUserPfp.src = profile.imageUrl;
        menuUserPfp.alt = 'Profile';
        
        const menuUserName = document.createElement('span');
        menuUserName.id = 'menuUserName';
        menuUserName.textContent = profile.name;
        
        menuUserInfo.appendChild(menuUserPfp);
        menuUserInfo.appendChild(menuUserName);
        
        const hr1 = document.createElement('hr');
        
        const historyLink = document.createElement('a');
        historyLink.href = 'history.html';
        historyLink.className = 'menu-item';
        const historySpan = document.createElement('span');
        historySpan.textContent = '📜';
        historyLink.appendChild(historySpan);
        historyLink.appendChild(document.createTextNode(' Histórico'));
        
        const trocarLink = document.createElement('a');
        trocarLink.href = 'chooseprofile.html';
        trocarLink.className = 'menu-item';
        const trocarSpan = document.createElement('span');
        trocarSpan.textContent = '👤';
        trocarLink.appendChild(trocarSpan);
        trocarLink.appendChild(document.createTextNode(' Trocar Perfil'));
        
        const hr2 = document.createElement('hr');
        
        const logoutLink = document.createElement('a');
        logoutLink.href = '#';
        logoutLink.id = 'logoutBtn';
        logoutLink.className = 'menu-item logout';
        const logoutSpan = document.createElement('span');
        logoutSpan.textContent = '🚪';
        logoutLink.appendChild(logoutSpan);
        logoutLink.appendChild(document.createTextNode(' Sair / Logout'));
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
        
        menuContent.appendChild(menuUserInfo);
        menuContent.appendChild(hr1);
        menuContent.appendChild(historyLink);
        menuContent.appendChild(trocarLink);
        menuContent.appendChild(hr2);
        menuContent.appendChild(logoutLink);
    }
}

function loadGuestMenu() {
    const usrPfp = document.getElementById('usrPfp');
    if (usrPfp) {
        usrPfp.src = 'imgs/guest.png';
    }
    
    const menuContent = document.querySelector('#profileMenu .menu-content');
    if (menuContent) {
        while (menuContent.firstChild) {
            menuContent.removeChild(menuContent.firstChild);
        }
        
        const menuUserInfo = document.createElement('div');
        menuUserInfo.className = 'menu-user-info';
        
        const menuUserPfp = document.createElement('img');
        menuUserPfp.id = 'menuUserPfp';
        menuUserPfp.src = 'imgs/guest.png';
        menuUserPfp.alt = 'Guest';
        
        const menuUserName = document.createElement('span');
        menuUserName.id = 'menuUserName';
        menuUserName.textContent = 'Visitante';
        
        menuUserInfo.appendChild(menuUserPfp);
        menuUserInfo.appendChild(menuUserName);
        
        const hr = document.createElement('hr');
        
        const loginLink = document.createElement('a');
        loginLink.href = 'login.html';
        loginLink.className = 'menu-item';
        const loginSpan = document.createElement('span');
        loginSpan.textContent = '🔑';
        loginLink.appendChild(loginSpan);
        loginLink.appendChild(document.createTextNode(' Iniciar Sessão'));
        
        const registerLink = document.createElement('a');
        registerLink.href = 'register.html';
        registerLink.className = 'menu-item';
        const registerSpan = document.createElement('span');
        registerSpan.textContent = '📝';
        registerLink.appendChild(registerSpan);
        registerLink.appendChild(document.createTextNode(' Criar Conta'));
        
        menuContent.appendChild(menuUserInfo);
        menuContent.appendChild(hr);
        menuContent.appendChild(loginLink);
        menuContent.appendChild(registerLink);
    }
}

function toggleMenu() {
    const menu = document.getElementById('profileMenu');
    if (menuOpen) {
        closeMenu();
    } else {
        openMenu();
    }
}

function openMenu() {
    const menu = document.getElementById('profileMenu');
    if (menu) {
        menu.classList.add('show');
        menuOpen = true;
    }
}

function closeMenu() {
    const menu = document.getElementById('profileMenu');
    if (menu) {
        menu.classList.remove('show');
        menuOpen = false;
    }
}

function logout() {
    document.cookie = 'userLogged=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'selectedProfile=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    
    window.location.reload();
}

function getCookie(name) {
    const cookies = document.cookie.split('; ');
    for(let cookie of cookies) {
        if(cookie.startsWith(name + '=')) {
            return decodeURIComponent(cookie.split('=')[1]);
        }
    }
    return null;
}

function getSelectedProfile() {
    const cookieValue = getCookie('selectedProfile');
    if (cookieValue) {
        try {
            return JSON.parse(cookieValue);
        } catch (e) {
            console.error('Error parsing profile cookie:', e);
            return null;
        }
    }
    return null;
}