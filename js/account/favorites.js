document.addEventListener('DOMContentLoaded', () => {
    loadFavorites();
});

function getCurrentProfile() {
    const selectedProfile = getSelectedProfile();
    
    if (!selectedProfile || !selectedProfile.name) {
        console.log('Nenhum perfil selecionado');
        return null;
    }
    
    const userList = JSON.parse(localStorage.getItem('userList') || '[]');
    const userEmail = getCookie('userLogged');
    
    const user = userList.find(u => u.email === userEmail);
    
    if (user && user.profiles && Array.isArray(user.profiles)) {
        const profile = user.profiles.find(p => p.name === selectedProfile.name);
        console.log('Perfil encontrado:', profile);
        return profile;
    }
    
    return null;
}

function loadFavorites() {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Por favor, selecione um perfil para ver seus favoritos!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    const favorites = profile.favorites || [];
    const favoritesGrid = document.getElementById('favoritesGrid');
    
    const noFavoritesDiv = document.querySelector('.no-favorites');
    
    if (favorites.length === 0) {
        if (noFavoritesDiv) {
            noFavoritesDiv.style.display = 'block';
        }
        if (favoritesGrid) {
            favoritesGrid.innerHTML = '';
            if (noFavoritesDiv) {
                favoritesGrid.appendChild(noFavoritesDiv);
            }
        }
        return;
    }
    
    if (noFavoritesDiv) {
        noFavoritesDiv.style.display = 'none';
    }
    
    if (favoritesGrid) {
        favoritesGrid.innerHTML = '';
        
        favorites.forEach(movie => {
            const movieCard = document.createElement('div');
            movieCard.className = 'movie-card';
            
            const img = document.createElement('img');
            img.src = movie.imageUrl;
            img.alt = movie.title;
            
            const movieInfo = document.createElement('div');
            movieInfo.className = 'movie-info';
            
            const title = document.createElement('h3');
            title.textContent = movie.title;
            
            const genreContainer = document.createElement('div');
            genreContainer.className = 'genre-tags';
            
            if (movie.genre && Array.isArray(movie.genre)) {
                movie.genre.forEach(genre => {
                    const genreTag = document.createElement('span');
                    genreTag.className = 'genre-tag';
                    genreTag.textContent = genre;
                    genreContainer.appendChild(genreTag);
                });
            } else if (movie.genre && typeof movie.genre === 'string') {
                const genreTag = document.createElement('span');
                genreTag.className = 'genre-tag';
                genreTag.textContent = movie.genre;
                genreContainer.appendChild(genreTag);
            }
            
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
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFromFavorites(movie.id);
            });
            
            buttonsDiv.appendChild(viewBtn);
            buttonsDiv.appendChild(removeBtn);
            
            movieInfo.appendChild(title);
            movieInfo.appendChild(genreContainer);
            movieInfo.appendChild(buttonsDiv);
            
            movieCard.appendChild(img);
            movieCard.appendChild(movieInfo);
            
            favoritesGrid.appendChild(movieCard);
        });
    }
}

function removeFromFavorites(movieId) {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Perfil não encontrado!');
        return;
    }
    
    if (!profile.favorites) {
        profile.favorites = [];
    }
    
    const index = profile.favorites.findIndex(fav => fav.id === movieId);
    
    if (index !== -1) {
        const movieTitle = profile.favorites[index].title;
        profile.favorites.splice(index, 1);
        
        saveCurrentProfile(profile);
        
        alert(`❌ "${movieTitle}" removido dos favoritos!`);
        
        loadFavorites();
    }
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