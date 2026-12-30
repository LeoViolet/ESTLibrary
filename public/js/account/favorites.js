let currentProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadProfileAndFavorites();
});

async function loadProfileAndFavorites() {
    currentProfile = await getCurrentProfile();
    
    if (!currentProfile) {
        alert('Por favor, selecione um perfil para ver seus favoritos!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    await currentProfile.loadFavorites();
    displayFavorites(currentProfile.favorites);
}

function displayFavorites(favorites) {
    const favoritesGrid = document.getElementById('favoritesGrid');
    const noFavoritesDiv = document.querySelector('.no-favorites');
    
    if (!favorites || favorites.length === 0) {
        if (noFavoritesDiv) noFavoritesDiv.style.display = 'block';
        if (favoritesGrid) {
            favoritesGrid.innerHTML = '';
            if (noFavoritesDiv) favoritesGrid.appendChild(noFavoritesDiv);
        }
        return;
    }
    
    if (noFavoritesDiv) noFavoritesDiv.style.display = 'none';
    
    if (favoritesGrid) {
        favoritesGrid.innerHTML = '';
        
        favorites.forEach(movie => {
            const movieCard = createMovieCard(movie);
            favoritesGrid.appendChild(movieCard);
        });
    }
}

function createMovieCard(movie) {
    const movieCard = document.createElement('div');
    movieCard.className = 'movie-card';
    
    const img = document.createElement('img');
    img.src = movie.imgUrl;
    img.alt = movie.title;
    
    const movieInfo = document.createElement('div');
    movieInfo.className = 'movie-info';
    
    const title = document.createElement('h3');
    title.textContent = movie.title;
    
    const buttonsDiv = document.createElement('div');
    buttonsDiv.className = 'movie-buttons';
    
    const viewBtn = document.createElement('button');
    viewBtn.textContent = 'Ver Detalhes';
    viewBtn.className = 'btn-view';
    viewBtn.addEventListener('click', () => {
        window.location.href = `moviedetails.html?id=${movie.id}`;
    });
    
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remover dos Favoritos';
    removeBtn.className = 'btn-remove';
    removeBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await removeFromFavorites(movie.id);
    });
    
    buttonsDiv.appendChild(viewBtn);
    buttonsDiv.appendChild(removeBtn);
    
    movieInfo.appendChild(title);
    movieInfo.appendChild(buttonsDiv);
    
    movieCard.appendChild(img);
    movieCard.appendChild(movieInfo);
    
    return movieCard;
}

async function removeFromFavorites(movieId) {
    if (!currentProfile) {
        currentProfile = await getCurrentProfile();
    }
    
    if (!currentProfile) {
        alert('Perfil nao encontrado!');
        return;
    }
    
    const movieTitle = currentProfile.favorites.find(m => m.id === movieId)?.title;
    
    const success = await currentProfile.removeFavorite(movieId);
    
    if (success) {
        alert('"' + (movieTitle || 'Filme') + '" removido dos favoritos!');
        await currentProfile.loadFavorites();
        displayFavorites(currentProfile.favorites);
    } else {
        alert('Erro ao remover dos favoritos!');
    }
}

async function getCurrentProfile() {
    const selectedProfile = getSelectedProfile();
    
    if (!selectedProfile || !selectedProfile.id) {
        return null;
    }
    
    const response = await fetch(`/api/profile/${selectedProfile.id}`);
    const profileData = await response.json();
    
    if (profileData) {
        const profile = new Profile(profileData.id, profileData.name, profileData.imageUrl);
        await profile.loadFavorites();
        await profile.loadHistory();
        return profile;
    }
    
    return null;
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