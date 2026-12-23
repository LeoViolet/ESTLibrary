document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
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

function loadHistory() {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Por favor, selecione um perfil para ver seu histórico!');
        window.location.href = 'chooseprofile.html';
        return;
    }
    
    const history = profile.history || [];
    const historyGrid = document.getElementById('historyGrid');
    
    const noHistoryDiv = document.querySelector('.no-favorites');
    
    if (history.length === 0) {
        if (noHistoryDiv) {
            noHistoryDiv.style.display = 'block';
        }
        if (historyGrid) {
            historyGrid.innerHTML = '';
            if (noHistoryDiv) {
                historyGrid.appendChild(noHistoryDiv);
            }
        }
        return;
    }
    
    if (noHistoryDiv) {
        noHistoryDiv.style.display = 'none';
    }
    
    if (historyGrid) {
        historyGrid.innerHTML = '';
        
        history.forEach(movie => {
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
            removeBtn.textContent = 'Remover do Histórico';
            removeBtn.className = 'btn-remove';
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFromHistory(movie.id);
            });
            
            buttonsDiv.appendChild(viewBtn);
            buttonsDiv.appendChild(removeBtn);
            
            movieInfo.appendChild(title);
            movieInfo.appendChild(genreContainer);
            movieInfo.appendChild(buttonsDiv);
            
            movieCard.appendChild(img);
            movieCard.appendChild(movieInfo);
            
            historyGrid.appendChild(movieCard);
        });
    }
}

function removeFromHistory(movieId) {
    const profile = getCurrentProfile();
    
    if (!profile) {
        alert('Perfil não encontrado!');
        return;
    }
    
    if (!profile.history) {
        profile.history = [];
    }
    
    const index = profile.history.findIndex(hist => hist.id === movieId);
    
    if (index !== -1) {
        const movieTitle = profile.history[index].title;
        profile.history.splice(index, 1);
        
        saveCurrentProfile(profile);
        
        alert(`❌ "${movieTitle}" removido do histórico!`);
        
        loadHistory();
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