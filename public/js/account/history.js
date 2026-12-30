let currentProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadProfileAndHistory();
});

async function loadProfileAndHistory() {
    currentProfile = await getCurrentProfile();
    
    if (!currentProfile) {
        alert('Por favor, selecione um perfil para ver seu historico!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    await currentProfile.loadHistory();
    displayHistory(currentProfile.history);
}

function displayHistory(history) {
    const historyGrid = document.getElementById('historyGrid');
    const noHistoryDiv = document.querySelector('.no-favorites');
    
    if (!history || history.length === 0) {
        if (noHistoryDiv) noHistoryDiv.style.display = 'block';
        if (historyGrid) {
            historyGrid.innerHTML = '';
            if (noHistoryDiv) historyGrid.appendChild(noHistoryDiv);
        }
        return;
    }
    
    if (noHistoryDiv) noHistoryDiv.style.display = 'none';
    
    if (historyGrid) {
        historyGrid.innerHTML = '';
        
        history.forEach(movie => {
            const movieCard = createHistoryCard(movie);
            historyGrid.appendChild(movieCard);
        });
    }
}

function createHistoryCard(movie) {
    const movieCard = document.createElement('div');
    movieCard.className = 'movie-card';
    
    const img = document.createElement('img');
    img.src = movie.imgUrl;
    img.alt = movie.title;
    
    const movieInfo = document.createElement('div');
    movieInfo.className = 'movie-info';
    
    const title = document.createElement('h3');
    title.textContent = movie.title;
    
    const dateSpan = document.createElement('span');
    dateSpan.className = 'watched-date';
    dateSpan.textContent = movie.watched_at ? 'Assistido em: ' + new Date(movie.watched_at).toLocaleDateString() : '';
    
    const buttonsDiv = document.createElement('div');
    buttonsDiv.className = 'movie-buttons';
    
    const viewBtn = document.createElement('button');
    viewBtn.textContent = 'Ver Detalhes';
    viewBtn.className = 'btn-view';
    viewBtn.addEventListener('click', () => {
        window.location.href = `moviedetails.html?id=${movie.id}`;
    });
    
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remover do Historico';
    removeBtn.className = 'btn-remove';
    removeBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await removeFromHistory(movie.id);
    });
    
    buttonsDiv.appendChild(viewBtn);
    buttonsDiv.appendChild(removeBtn);
    
    movieInfo.appendChild(title);
    movieInfo.appendChild(dateSpan);
    movieInfo.appendChild(buttonsDiv);
    
    movieCard.appendChild(img);
    movieCard.appendChild(movieInfo);
    
    return movieCard;
}

async function removeFromHistory(movieId) {
    if (!currentProfile) {
        currentProfile = await getCurrentProfile();
    }
    
    if (!currentProfile) {
        alert('Perfil nao encontrado!');
        return;
    }
    
    const movieTitle = currentProfile.history.find(m => m.id === movieId)?.title;
    
    const success = await currentProfile.removeFromHistory(movieId);
    
    if (success) {
        alert('"' + (movieTitle || 'Filme') + '" removido do historico!');
        await currentProfile.loadHistory();
        displayHistory(currentProfile.history);
    } else {
        alert('Erro ao remover do historico!');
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