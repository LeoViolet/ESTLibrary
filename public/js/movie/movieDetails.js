let currentMovie = null;
let currentProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id');
    
    if (!movieId) return;
    
    await loadMovie(movieId);
    await loadCurrentProfile();
    displayMovieDetails();
    setupEventListeners();
});

async function loadMovie(movieId) {
    try {
        const response = await fetch('/api/movies/' + movieId);
        const movieData = await response.json();
        
        if (movieData && !movieData.error) {
            let genres = [];
            if (movieData.genre) {
                if (Array.isArray(movieData.genre)) {
                    genres = movieData.genre;
                } else if (typeof movieData.genre === 'string') {
                    genres = movieData.genre.split(',');
                }
            }
            
            currentMovie = new Movie(
                movieData.id, 
                movieData.title, 
                movieData.description,
                genres,
                movieData.year, 
                movieData.score, 
                movieData.imgUrl
            );
        } else {
            alert('Filme nao encontrado!');
            window.location.href = 'movies.html';
        }
    } catch (error) {
        alert('Erro ao carregar detalhes do filme');
    }
}

async function loadCurrentProfile() {
    const selectedProfile = getSelectedProfile();
    
    if (!selectedProfile || !selectedProfile.id) {
        currentProfile = null;
        return;
    }
    
    try {
        const response = await fetch('/api/profile/' + selectedProfile.id);
        const profileData = await response.json();
        
        if (profileData && !profileData.error) {
            currentProfile = new Profile(profileData.id, profileData.name, profileData.imageUrl);
            await currentProfile.loadFavorites();
            await currentProfile.loadHistory();
        } else {
            currentProfile = null;
        }
    } catch (error) {
        currentProfile = null;
    }
}

function displayMovieDetails() {
    if (!currentMovie) return;
    
    const img = document.getElementById('imgUrl');
    const title = document.getElementById('title');
    const rating = document.getElementById('rating');
    const year = document.getElementById('year');
    const desc = document.getElementById('desc');
    const genresContainer = document.getElementById('genres');
    
    if (img) img.src = currentMovie.imageUrl;
    if (title) title.textContent = currentMovie.title;
    if (rating) rating.textContent = currentMovie.score + '/10';
    if (year) year.textContent = currentMovie.year;
    
    if (desc) {
        desc.innerHTML = '<h2>Descricao</h2><p>' + currentMovie.desc + '</p>';
    }
    
    if (genresContainer && currentMovie.genre && currentMovie.genre.length > 0) {
        genresContainer.innerHTML = '';
        currentMovie.genre.forEach(genre => {
            const genreSpan = document.createElement('span');
            genreSpan.className = 'genre-tag';
            genreSpan.textContent = genre;
            genresContainer.appendChild(genreSpan);
        });
    }
}

function setupEventListeners() {
    const favoriteBtn = document.getElementById('favoriteBtn');
    const watchBtn = document.getElementById('watchBtn');
    
    if (favoriteBtn) {
        updateFavoriteButton();
        favoriteBtn.addEventListener('click', toggleFavorite);
    }
    
    if (watchBtn) {
        watchBtn.addEventListener('click', addToHistory);
    }
}

function updateFavoriteButton() {
    const favoriteBtn = document.getElementById('favoriteBtn');
    if (!favoriteBtn || !currentProfile || !currentMovie) return;
    
    const isFavorite = currentProfile.favorites.some(fav => fav.id === currentMovie.id);
    
    if (isFavorite) {
        favoriteBtn.textContent = 'Favoritado';
        favoriteBtn.classList.add('favorited');
    } else {
        favoriteBtn.textContent = 'Favoritar';
        favoriteBtn.classList.remove('favorited');
    }
}

async function toggleFavorite() {
    if (!currentProfile) {
        alert('Selecione um perfil para favoritar filmes!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    const isFavorite = currentProfile.favorites.some(fav => fav.id === currentMovie.id);
    
    let success;
    if (isFavorite) {
        success = await currentProfile.removeFavorite(currentMovie.id);
        if (success) alert('Filme removido dos favoritos!');
    } else {
        success = await currentProfile.addFavorite(currentMovie.id);
        if (success) alert('Filme adicionado aos favoritos!');
    }
    
    if (success) {
        await currentProfile.loadFavorites();
        updateFavoriteButton();
    } else {
        alert('Erro ao atualizar favoritos!');
    }
}

async function addToHistory() {
    if (!currentProfile) {
        alert('Selecione um perfil para adicionar ao historico!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    const movieData = {
        id: currentMovie.id,
        title: currentMovie.title,
        imgUrl: currentMovie.imageUrl,
        score: currentMovie.score,
        year: currentMovie.year
    };
    
    const success = await currentProfile.addToHistory(currentMovie.id, movieData);
    
    if (success) {
        alert('Filme adicionado ao historico!');
    } else {
        alert('Erro ao adicionar ao historico!');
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
            return JSON.parse(cookieValue);
        } catch (e) {
            return null;
        }
    }
    return null;
}