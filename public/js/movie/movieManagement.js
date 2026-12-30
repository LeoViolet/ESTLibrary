let selectedGenres = [];
let currentEditId = null;
let currentEditMovie = null;

document.addEventListener('DOMContentLoaded', async () => {
    await loadGenres();
    await Movie.loadAllMovies();
    displayMovies();
    setupEventListeners();
    updateProfileImage();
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

function setupEventListeners() {
    const modal = document.getElementById('movieModal');
    const closeBtn = document.querySelector('.close-modal');
    const cancelBtn = document.getElementById('cancelBtn');
    
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    
    const movieForm = document.getElementById('movieForm');
    if (movieForm) movieForm.addEventListener('submit', handleEditSubmit);
    
    const genreSelect = document.getElementById('genreSelect');
    if (genreSelect) {
        genreSelect.addEventListener('change', (e) => {
            if (e.target.value) addGenre();
        });
    }
}

function displayMovies() {
    const tbody = document.getElementById('moviesTableBody');
    if (!tbody) return;
    
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    
    if (Movie.movieList.length === 0) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 7;
        emptyCell.textContent = 'Nenhum filme encontrado';
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
    }
    
    Movie.movieList.forEach(movie => {
        const row = document.createElement('tr');
        
        const idCell = document.createElement('td');
        idCell.textContent = movie.id;
        row.appendChild(idCell);
        
        const imgCell = document.createElement('td');
        const img = document.createElement('img');
        img.src = movie.imageUrl;
        img.alt = movie.title;
        img.onerror = () => { img.src = 'imgs/placeholder.jpg'; };
        imgCell.appendChild(img);
        row.appendChild(imgCell);
        
        const titleCell = document.createElement('td');
        const strong = document.createElement('strong');
        strong.textContent = movie.title;
        const br = document.createElement('br');
        const small = document.createElement('small');
        small.textContent = movie.desc.substring(0, 50) + '...';
        titleCell.appendChild(strong);
        titleCell.appendChild(br);
        titleCell.appendChild(small);
        row.appendChild(titleCell);
        
        const genreCell = document.createElement('td');
        genreCell.textContent = movie.genre.join(', ');
        row.appendChild(genreCell);
        
        const yearCell = document.createElement('td');
        yearCell.textContent = movie.year;
        row.appendChild(yearCell);
        
        const scoreCell = document.createElement('td');
        scoreCell.textContent = movie.score + '/10';
        row.appendChild(scoreCell);
        
        const actionsCell = document.createElement('td');
        
        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.textContent = 'Editar';
        editBtn.onclick = () => editMovie(movie.id);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.onclick = () => confirmDeleteMovie(movie.id, movie.title);
        
        actionsCell.appendChild(editBtn);
        actionsCell.appendChild(deleteBtn);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}

async function editMovie(id) {
    currentEditMovie = await Movie.getMovieById(id);
    if (!currentEditMovie) return;
    
    currentEditId = currentEditMovie.id;
    selectedGenres = [...currentEditMovie.genre];
    
    document.getElementById('movieId').value = currentEditMovie.id;
    document.getElementById('title').value = currentEditMovie.title;
    document.getElementById('desc').value = currentEditMovie.desc;
    document.getElementById('year').value = currentEditMovie.year;
    document.getElementById('score').value = currentEditMovie.score;
    document.getElementById('imageUrl').value = currentEditMovie.imageUrl;
    
    updateGenresList();
    populateGenreSelect();
    
    const modal = document.getElementById('movieModal');
    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('movieModal');
    modal.style.display = 'none';
    selectedGenres = [];
    currentEditId = null;
    currentEditMovie = null;
    updateGenresList();
}

function addGenre() {
    const select = document.getElementById('genreSelect');
    const selectedGenre = select.value;
    
    if (!selectedGenre) {
        alert('Selecione um genero');
        return;
    }
    
    if (selectedGenres.includes(selectedGenre)) {
        alert('Genero ja adicionado');
        return;
    }
    
    // Adicionar o gênero à lista
    selectedGenres.push(selectedGenre);
    
    // Atualizar a lista visual
    updateGenresList();
    
    // Remover a opção do select
    const option = select.querySelector(`option[value="${selectedGenre}"]`);
    if (option) {
        option.remove();
    }
    
    // Resetar o select
    select.value = '';
}

function removeGenre(genreToRemove) {
    selectedGenres = selectedGenres.filter(g => g !== genreToRemove);
    updateGenresList();
    populateGenreSelect();
}

function updateGenresList() {
    const container = document.getElementById('selectedGenresList');
    if (!container) return;
    
    while (container.firstChild) container.removeChild(container.firstChild);
    
    selectedGenres.forEach(genre => {
        const tag = document.createElement('div');
        tag.className = 'genre-tag';
        
        const textNode = document.createTextNode(genre + ' ');
        const removeSpan = document.createElement('span');
        removeSpan.className = 'remove-genre';
        removeSpan.textContent = 'x';
        removeSpan.onclick = () => removeGenre(genre);
        
        tag.appendChild(textNode);
        tag.appendChild(removeSpan);
        container.appendChild(tag);
    });
}

function populateGenreSelect() {
    const select = document.getElementById('genreSelect');
    if (!select) return;
    
    // Limpar o select mantendo apenas a primeira opção (placeholder)
    while (select.firstChild) select.removeChild(select.firstChild);
    
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Selecione um genero...';
    select.appendChild(defaultOption);
    
    // Adicionar apenas gêneros que não estão selecionados
    Genres.forEach(genre => {
        if (!selectedGenres.includes(genre)) {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            select.appendChild(option);
        }
    });
}

async function handleEditSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const desc = document.getElementById('desc').value.trim();
    const year = parseInt(document.getElementById('year').value);
    const score = parseFloat(document.getElementById('score').value);
    const imageUrl = document.getElementById('imageUrl').value.trim();
    
    if (selectedGenres.length === 0) {
        alert('Adicione pelo menos um genero');
        return;
    }
    
    if (currentEditMovie) {
        currentEditMovie.title = title;
        currentEditMovie.desc = desc;
        currentEditMovie.genre = selectedGenres;
        currentEditMovie.year = year;
        currentEditMovie.score = score;
        currentEditMovie.imageUrl = imageUrl;
        
        const success = await currentEditMovie.update();
        
        if (success) {
            await Movie.loadAllMovies();
            displayMovies();
            closeModal();
            alert('Filme atualizado com sucesso');
        } else {
            alert('Erro ao atualizar filme');
        }
    }
}

async function confirmDeleteMovie(id, title) {
    if (confirm('Tem certeza que deseja eliminar o filme "' + title + '"?')) {
        const success = await Movie.delete(id);
        if (success) {
            await Movie.loadAllMovies();
            displayMovies();
            alert('Filme eliminado com sucesso');
        } else {
            alert('Erro ao eliminar filme');
        }
    }
}

function updateProfileImage() {
    const selectedProfile = getSelectedProfile();
    const usrPfp = document.getElementById('usrPfp');
    if (selectedProfile && selectedProfile.imageUrl && usrPfp) {
        usrPfp.src = selectedProfile.imageUrl;
    }
}

function getSelectedProfile() {
    const cookieValue = getCookie('selectedProfile');
    if (cookieValue) {
        try {
            return JSON.parse(decodeURIComponent(cookieValue));
        } catch (e) {
            return null;
        }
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