document.addEventListener('DOMContentLoaded', () => {
    
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id');  
    loadFromLocalStorage();
    const book = getbook(bookId);
    
    if (book) {
        let img = document.getElementById('imgUrl');
        let title = document.getElementById('title');
        let rating = document.getElementById('rating');
        let year = document.getElementById('year');
        let synopsis = document.getElementById('synopsis');
        let genresContainer = document.getElementById('genres');
        
        img.src = book.imageUrl;
        title.textContent = book.title;
        rating.textContent = book.pages + "/10";
        year.textContent = book.year;
        
        if (synopsis) {
            synopsis.innerHTML = '<h2>synopsisrição</h2><p>' + book.synopsis + '</p>';
        }
        
        if (genresContainer && book.genre && Array.isArray(book.genre)) {
            genresContainer.innerHTML = '';
            book.genre.forEach(genre => {
                const genreSpan = document.createElement('span');
                genreSpan.textContent = genre;
                genresContainer.appendChild(genreSpan);
            });
        }
        
        const favoriteBtn = document.getElementById('favoriteBtn');
        const watchBtn = document.getElementById('watchBtn');
        
        if (favoriteBtn) {
            updateFavoriteButton(book.id, favoriteBtn);
            
            favoriteBtn.addEventListener('click', () => {
                toggleFavorite(book);
                updateFavoriteButton(book.id, favoriteBtn);
            });
        }
        
        if (watchBtn) {
            watchBtn.addEventListener('click', () => {
                addToHistory(book);
            });
        }
    }
});

function getCurrentProfile() {
    const selectedProfile = getSelectedProfile();
    console.log('getSelectedProfile retornou:', selectedProfile);
    
    if (!selectedProfile || !selectedProfile.name) {
        console.log('Nenhum perfil selecionado');
        return null;
    }
    
    const userList = JSON.parse(localStorage.getItem('userList') || '[]');
    console.log('userList no localStorage:', userList);
    
    const userEmail = getCookie('userLogged');
    console.log('userLogged:', userEmail);
    
    const user = userList.find(u => u.email === userEmail);
    console.log('Usuário encontrado:', user);
    
    if (user && user.profiles && Array.isArray(user.profiles)) {
        const profile = user.profiles.find(p => p.name === selectedProfile.name);
        console.log('Perfil encontrado:', profile);
        return profile;
    }
    
    console.log('Perfil não encontrado');
    return null;
}

function saveCurrentProfile(profile) {
    const selectedProfile = getSelectedProfile();
    if (!selectedProfile || !selectedProfile.name) return;
    
    const userList = JSON.parse(localStorage.getItem('userList') || '[]');
    const userEmail = getCookie('userLogged');
    
    const userIndex = userList.findIndex(u => u.email === userEmail);
    
    if (userIndex !== -1) {
        const profileIndex = userList[userIndex].profiles.findIndex(p => p.name === selectedProfile.name);
        if (profileIndex !== -1) {
            userList[userIndex].profiles[profileIndex] = profile;
            localStorage.setItem('userList', JSON.stringify(userList));
            console.log('Perfil salvo com sucesso');
        }
    }
}

function toggleFavorite(book) {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Por favor, selecione um perfil para favoritar filmes!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    if (!profile.favorites) {
        profile.favorites = [];
    }
    
    const index = profile.favorites.findIndex(fav => fav.id === book.id);
    
    if (index === -1) {
        profile.favorites.push({
            id: book.id,
            title: book.title,
            imageUrl: book.imageUrl,
            pages: book.pages,
            year: book.year,
            genre: book.genre
        });
        alert('✅ Filme adicionado aos favoritos!');
    } else {
        profile.favorites.splice(index, 1);
        alert('❌ Filme removido dos favoritos!');
    }
    
    saveCurrentProfile(profile);
}

function updateFavoriteButton(bookId, button) {
    const profile = getCurrentProfile();
    
    if (!profile || !profile.favorites) {
        if (button) button.textContent = '❤️ Favoritar';
        return;
    }
    
    const isFavorite = profile.favorites.some(fav => fav.id === bookId);
    
    if (isFavorite) {
        button.textContent = '⭐ Favoritado';
        button.classList.add('favorited');
    } else {
        button.textContent = '❤️ Favoritar';
        button.classList.remove('favorited');
    }
}

function addToHistory(book) {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Por favor, selecione um perfil para adicionar ao histórico!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    if (!profile.history) {
        profile.history = [];
    }
    
    const existingIndex = profile.history.findIndex(hist => hist.id === book.id);
    
    if (existingIndex !== -1) {
        profile.history.splice(existingIndex, 1);
    }
    
    profile.history.unshift({
        id: book.id,
        title: book.title,
        imageUrl: book.imageUrl,
        watchedAt: new Date().toISOString()
    });
    
    if (profile.history.length > 50) {
        profile.history = profile.history.slice(0, 50);
    }
    
    saveCurrentProfile(profile);
    alert('🎬 Filme adicionado ao histórico!');
}

function loadFromLocalStorage() {
    const savedbooks = localStorage.getItem('bookList');
    if (savedbooks) {
        const booksData = JSON.parse(savedbooks);
        book.bookList = booksData.map(data => {
            const book = new book(data.title, data.synopsis, data.genre, data.year, data.pages, data.imageUrl);
            book.id = data.id;
            return book;
        });
        if (book.bookList.length > 0) {
            const maxId = Math.max(...book.bookList.map(m => m.id));
            book.counter = maxId + 1;
        }
        console.log('Filmes carregados do localStorage');
    }
}

function getbook(id){
    const book = book.bookList.find(mv => mv.id == id);
    
    if (book) {
        console.log('Filme encontrado:', book);
        return book;
    } else {
        alert("Filme não existe");
        return null;
    }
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
            return JSON.parse(decodeURIComponent(cookieValue));
        } catch (e) {
            console.error('Error parsing profile cookie:', e);
            return null;
        }
    }
    return null;
}