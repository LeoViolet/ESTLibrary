let selectedGenres = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    loadGenresFromLocalStorage();
    displayMovies();
    setupEventListeners();
    updateProfileImage();
});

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
    
    const addGenreBtn = document.getElementById('addGenreBtn');
    if (addGenreBtn) addGenreBtn.addEventListener('click', addGenre);
    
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
    
    // Clear the tbody properly
    while (tbody.firstChild) {
        tbody.removeChild(tbody.firstChild);
    }
    
    if (Movie.movieList.length === 0) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 7;
        emptyCell.style.textAlign = 'center';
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
        img.onerror = function() { this.src = 'imgs/placeholder.jpg'; };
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
        genreCell.textContent = Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre;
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
        editBtn.textContent = '✏️ Editar';
        editBtn.onclick = function() { editMovie(movie.id); };
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️ Eliminar';
        deleteBtn.onclick = function() { deleteMovie(movie.id); };
        
        actionsCell.appendChild(editBtn);
        actionsCell.appendChild(deleteBtn);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}


function editMovie(id) {
    const movie = Movie.movieList.find(m => m.id === id);
    if (!movie) return;
    
    currentEditId = movie.id;
    selectedGenres = [];
    
    document.getElementById('movieId').value = movie.id;
    document.getElementById('title').value = movie.title;
    document.getElementById('desc').value = movie.desc;
    document.getElementById('year').value = movie.year;
    document.getElementById('score').value = movie.score;
    document.getElementById('imageUrl').value = movie.imageUrl;
    
    const movieGenres = Array.isArray(movie.genre) ? movie.genre : [movie.genre];
    movieGenres.forEach(genre => {
        if (!selectedGenres.includes(genre)) {
            selectedGenres.push(genre);
        }
    });
    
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
    updateGenresList();
}

function addGenre() {
    const select = document.getElementById('genreSelect');
    const selectedGenre = select.value;
    
    if (!selectedGenre) {
        alert('Selecione um género');
        return;
    }
    
    if (selectedGenres.includes(selectedGenre)) {
        alert('Género já adicionado');
        return;
    }
    
    selectedGenres.push(selectedGenre);
    updateGenresList();
    
    const option = select.querySelector(`option[value="${selectedGenre}"]`);
    if (option) option.remove();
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
    
    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }
    
    selectedGenres.forEach(genre => {
        const tag = document.createElement('div');
        tag.className = 'genre-tag';
        
        const textNode = document.createTextNode(genre + ' ');
        const removeSpan = document.createElement('span');
        removeSpan.className = 'remove-genre';
        removeSpan.textContent = '×';
        removeSpan.onclick = function() { removeGenre(genre); };
        
        tag.appendChild(textNode);
        tag.appendChild(removeSpan);
        container.appendChild(tag);
    });
}

function populateGenreSelect() {
    const select = document.getElementById('genreSelect');
    if (!select) return;
    
    while (select.firstChild) {
        select.removeChild(select.firstChild);
    }
    
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Selecione um género...';
    select.appendChild(defaultOption);
    
    Genres.forEach(genre => {
        if (!selectedGenres.includes(genre)) {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            select.appendChild(option);
        }
    });
}

function handleEditSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const desc = document.getElementById('desc').value.trim();
    const year = parseInt(document.getElementById('year').value);
    const score = parseFloat(document.getElementById('score').value);
    const imageUrl = document.getElementById('imageUrl').value.trim();
    
    if (selectedGenres.length === 0) {
        alert('Adicione pelo menos um género');
        return;
    }
    
    const movieIndex = Movie.movieList.findIndex(m => m.id === currentEditId);
    if (movieIndex !== -1) {
        Movie.movieList[movieIndex].title = title;
        Movie.movieList[movieIndex].desc = desc;
        Movie.movieList[movieIndex].genre = selectedGenres;
        Movie.movieList[movieIndex].year = year;
        Movie.movieList[movieIndex].score = score;
        Movie.movieList[movieIndex].imageUrl = imageUrl;
        
        saveToLocalStorage();
        displayMovies();
        closeModal();
        alert('Filme atualizado com sucesso');
    }
}

function deleteMovie(id) {
    const movie = Movie.movieList.find(m => m.id === id);
    if (!movie) return;
    
    if (confirm(`Tem certeza que deseja eliminar o filme "${movie.title}"?`)) {
        const index = Movie.movieList.findIndex(m => m.id === id);
        if (index !== -1) {
            Movie.movieList.splice(index, 1);
            saveToLocalStorage();
            displayMovies();
            alert('Filme eliminado com sucesso');
        }
    }
}

function saveToLocalStorage() {
    localStorage.setItem('movieList', JSON.stringify(Movie.movieList));
    console.log('Filmes salvos no localStorage');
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

function loadGenresFromLocalStorage() {
    const savedGenres = localStorage.getItem('genresList');
    if (savedGenres) {
        const loadedGenres = JSON.parse(savedGenres);
        Genres.length = 0;
        loadedGenres.forEach(genre => Genres.push(genre));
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