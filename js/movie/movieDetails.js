document.addEventListener('DOMContentLoaded', () => {
    
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id');  
    loadFromLocalStorage();
    const movie = getMovie(movieId);
    
    if (movie) {
        let img = document.getElementById('imgUrl');
        let title = document.getElementById('title');
        let rating = document.getElementById('rating');
        let year = document.getElementById('year');
        let desc = document.getElementById('desc');
        let genresContainer = document.getElementById('genres');
        
        img.src = movie.imageUrl;
        title.textContent = movie.title;
        rating.textContent = movie.score + "/10";
        year.textContent = movie.year;
        
        if (desc) {
            desc.innerHTML = '<h2>Descrição</h2><p>' + movie.desc + '</p>';
        }
        
        if (genresContainer && movie.genre && Array.isArray(movie.genre)) {
            genresContainer.innerHTML = '';
            movie.genre.forEach(genre => {
                const genreSpan = document.createElement('span');
                genreSpan.textContent = genre;
                genresContainer.appendChild(genreSpan);
            });
        }
        
        const favoriteBtn = document.getElementById('favoriteBtn');
        const watchBtn = document.getElementById('watchBtn');
        
        if (favoriteBtn) {
            updateFavoriteButton(movie.id, favoriteBtn);
            
            favoriteBtn.addEventListener('click', () => {
                toggleFavorite(movie);
                updateFavoriteButton(movie.id, favoriteBtn);
            });
        }
        
        if (watchBtn) {
            watchBtn.addEventListener('click', () => {
                addToHistory(movie);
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

function toggleFavorite(movie) {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Por favor, selecione um perfil para favoritar filmes!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    if (!profile.favorites) {
        profile.favorites = [];
    }
    
    const index = profile.favorites.findIndex(fav => fav.id === movie.id);
    
    if (index === -1) {
        profile.favorites.push({
            id: movie.id,
            title: movie.title,
            imageUrl: movie.imageUrl,
            score: movie.score,
            year: movie.year,
            genre: movie.genre
        });
        alert('✅ Filme adicionado aos favoritos!');
    } else {
        profile.favorites.splice(index, 1);
        alert('❌ Filme removido dos favoritos!');
    }
    
    saveCurrentProfile(profile);
}

function updateFavoriteButton(movieId, button) {
    const profile = getCurrentProfile();
    
    if (!profile || !profile.favorites) {
        if (button) button.textContent = '❤️ Favoritar';
        return;
    }
    
    const isFavorite = profile.favorites.some(fav => fav.id === movieId);
    
    if (isFavorite) {
        button.textContent = '⭐ Favoritado';
        button.classList.add('favorited');
    } else {
        button.textContent = '❤️ Favoritar';
        button.classList.remove('favorited');
    }
}

function addToHistory(movie) {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Por favor, selecione um perfil para adicionar ao histórico!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    if (!profile.history) {
        profile.history = [];
    }
    
    const existingIndex = profile.history.findIndex(hist => hist.id === movie.id);
    
    if (existingIndex !== -1) {
        profile.history.splice(existingIndex, 1);
    }
    
    profile.history.unshift({
        id: movie.id,
        title: movie.title,
        imageUrl: movie.imageUrl,
        watchedAt: new Date().toISOString()
    });
    
    if (profile.history.length > 50) {
        profile.history = profile.history.slice(0, 50);
    }
    
    saveCurrentProfile(profile);
    alert('🎬 Filme adicionado ao histórico!');
}

function loadFromLocalStorage() {
    const savedMovies = localStorage.getItem('movieList');
    if (savedMovies) {
        const moviesData = JSON.parse(savedMovies);
        Movie.movieList = moviesData.map(data => {
            const movie = new Movie(data.title, data.desc, data.genre, data.year, data.score, data.imageUrl);
            movie.id = data.id;
            return movie;
        });
        if (Movie.movieList.length > 0) {
            const maxId = Math.max(...Movie.movieList.map(m => m.id));
            Movie.counter = maxId + 1;
        }
        console.log('Filmes carregados do localStorage');
    }
}

function getMovie(id){
    const movie = Movie.movieList.find(mv => mv.id == id);
    
    if (movie) {
        console.log('Filme encontrado:', movie);
        return movie;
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