document.addEventListener('DOMContentLoaded', () => {
    loadGenresFromLocalStorage();
    displayGenres();
    
    const addGenreBtn = document.getElementById('addGenreBtn');
    if (addGenreBtn) {
        addGenreBtn.addEventListener('click', addNewGenreToList);
    }
    
    const newGenreInput = document.getElementById('newGenreName');
    if (newGenreInput) {
        newGenreInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addNewGenreToList();
            }
        });
    }
});

function addNewGenreToList() {
    const input = document.getElementById('newGenreName');
    const newGenre = input.value.trim();
    
    if (!newGenre) {
        alert('Por favor, insira um nome para o género!');
        return;
    }
    
    if (Genres.includes(newGenre)) {
        alert(`O género "${newGenre}" já existe!`);
        input.value = '';
        return;
    }
    
    Genres.push(newGenre);
    Genres.sort();
    
    saveGenresToLocalStorage();
    displayGenres();
    
    input.value = '';
    alert(`✅ Género "${newGenre}" adicionado com sucesso!`);
}

function displayGenres() {
    const tbody = document.querySelector('.movies-table tbody');
    if (!tbody) return;
    
    while (tbody.firstChild) {
        tbody.removeChild(tbody.firstChild);
    }
    
    const genreCount = {};
    
    Genres.forEach(genre => {
        genreCount[genre] = 0;
    });
    
    if (typeof Movie !== 'undefined' && Movie.movieList) {
        Movie.movieList.forEach(movie => {
            const genres = Array.isArray(movie.genre) ? movie.genre : [movie.genre];
            genres.forEach(genre => {
                if (genreCount[genre] !== undefined) {
                    genreCount[genre]++;
                }
            });
        });
    }
    
    Genres.forEach((genre, index) => {
        const row = document.createElement('tr');
        
        const idCell = document.createElement('td');
        idCell.textContent = index + 1;
        row.appendChild(idCell);
        
        const nameCell = document.createElement('td');
        nameCell.textContent = genre;
        row.appendChild(nameCell);
        
        const countCell = document.createElement('td');
        const count = genreCount[genre];
        countCell.textContent = count;
        
        if (count === 0) {
            countCell.style.color = '#999';
            countCell.style.fontStyle = 'italic';
        } else {
            countCell.style.fontWeight = 'bold';
            countCell.style.color = '#4CAF50';
        }
        row.appendChild(countCell);
        
        const actionsCell = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '🗑️ Eliminar';
        deleteBtn.className = 'delete-genre-btn';
        
        if (count > 0) {
            deleteBtn.disabled = true;
            deleteBtn.title = 'Não é possível eliminar género com filmes associados';
        } else {
            deleteBtn.addEventListener('click', () => deleteGenre(genre));
        }
        
        actionsCell.appendChild(deleteBtn);
        row.appendChild(actionsCell);
        tbody.appendChild(row);
    });
}

function deleteGenre(genreToDelete) {
    if (confirm(`Tem certeza que deseja eliminar o género "${genreToDelete}"?`)) {
        const index = Genres.indexOf(genreToDelete);
        if (index !== -1) {
            Genres.splice(index, 1);
            saveGenresToLocalStorage();
            displayGenres();
            alert(`✅ Género "${genreToDelete}" eliminado com sucesso!`);
        }
    }
}

function loadGenresFromLocalStorage() {
    const savedGenres = localStorage.getItem('genresList');
    if (savedGenres) {
        const loadedGenres = JSON.parse(savedGenres);
        Genres.length = 0;
        loadedGenres.forEach(genre => Genres.push(genre));
    }
}

function saveGenresToLocalStorage() {
    localStorage.setItem('genresList', JSON.stringify(Genres));
}