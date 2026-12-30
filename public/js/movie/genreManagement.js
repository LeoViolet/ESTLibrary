document.addEventListener('DOMContentLoaded', async () => {
    await loadGenres();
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

async function loadGenres() {
    try {
        const response = await fetch('/api/genres');
        const genres = await response.json();
        Genres.length = 0;
        genres.forEach(g => Genres.push(g.name));
    } catch (error) {
        // Silently fail
    }
}

async function addNewGenreToList() {
    const input = document.getElementById('newGenreName');
    const newGenre = input.value.trim();
    
    if (!newGenre) {
        alert('Por favor, insira um nome para o genero!');
        return;
    }
    
    if (Genres.includes(newGenre)) {
        alert('O genero "' + newGenre + '" ja existe!');
        input.value = '';
        return;
    }
    
    const success = await addGenre(newGenre);
    
    if (success) {
        input.value = '';
        await loadGenres();
        displayGenres();
        alert('Genero "' + newGenre + '" adicionado com sucesso!');
    } else {
        alert('Erro ao adicionar genero "' + newGenre + '"');
    }
}

function displayGenres() {
    const tbody = document.querySelector('.movies-table tbody');
    if (!tbody) return;
    
    while (tbody.firstChild) {
        tbody.removeChild(tbody.firstChild);
    }
    
    const genreCount = {};
    Genres.forEach(genre => { genreCount[genre] = 0; });
    
    Movie.movieList.forEach(movie => {
        const genres = Array.isArray(movie.genre) ? movie.genre : [movie.genre];
        genres.forEach(genre => {
            if (genreCount[genre] !== undefined) genreCount[genre]++;
        });
    });
    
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
        countCell.style.color = count === 0 ? '#999' : '#4CAF50';
        countCell.style.fontWeight = count === 0 ? 'italic' : 'bold';
        row.appendChild(countCell);
        
        const actionsCell = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.className = 'delete-genre-btn';
        
        if (count > 0) {
            deleteBtn.disabled = true;
            deleteBtn.title = 'Nao e possivel eliminar genero com filmes associados';
        } else {
            deleteBtn.addEventListener('click', () => confirmDeleteGenre(genre));
        }
        
        actionsCell.appendChild(deleteBtn);
        row.appendChild(actionsCell);
        tbody.appendChild(row);
    });
}

async function confirmDeleteGenre(genreToDelete) {
    if (confirm('Tem certeza que deseja eliminar o genero "' + genreToDelete + '"?')) {
        const success = await deleteGenre(genreToDelete);
        if (success) {
            await loadGenres();
            displayGenres();
            alert('Genero "' + genreToDelete + '" eliminado com sucesso!');
        } else {
            alert('Erro ao eliminar genero "' + genreToDelete + '"');
        }
    }
}