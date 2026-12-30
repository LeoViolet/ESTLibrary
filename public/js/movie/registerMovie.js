let movieForm;
let selectedGenres = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadGenres();
    await Movie.loadAllMovies();
    populateGenres();
    
    movieForm = document.getElementById('movieForm');
    movieForm.addEventListener('submit', handleSubmit);

    const genreSelect = document.getElementById('genreSelect');
    if (genreSelect) {
        genreSelect.addEventListener('change', (e) => {
            if (e.target.value) addGenre();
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

function populateGenres() {
    const select = document.getElementById('genreSelect');
    if (select) {
        while (select.firstChild) select.removeChild(select.firstChild);
        
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Selecione um genero...';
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
}

function addGenre() {
    const genreSelect = document.getElementById('genreSelect');
    const selectedGenre = genreSelect.value;
    
    if (!selectedGenre) {
        alert('Por favor, selecione um genero!');
        return;
    }
    
    if (selectedGenres.includes(selectedGenre)) {
        alert('Este genero ja foi adicionado!');
        return;
    }
    
    selectedGenres.push(selectedGenre);
    updateGenresList();
    
    const option = genreSelect.querySelector('option[value="' + selectedGenre + '"]');
    if (option) option.remove();
    
    genreSelect.value = "";
}

function removeGenre(genreToRemove) {
    selectedGenres = selectedGenres.filter(genre => genre !== genreToRemove);
    updateGenresList();
    populateGenres();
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

async function handleSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('movieName').value.trim();
    const desc = document.getElementById('desc').value.trim();
    
    if (selectedGenres.length === 0) {
        alert('Por favor, adicione pelo menos um genero!');
        return;
    }
    
    let year = parseInt(document.getElementById('release').value);
    let score = parseFloat(document.getElementById('rating').value);
    if (score > 10) {
        score = 10;
    }
    if (score < 0) {
        score = 0;
    }
    const imageUrl = document.getElementById('image').value.trim();
    
    try {
        await Movie.create(title, desc, selectedGenres, year, score, imageUrl);
        alert('Filme "' + title + '" adicionado com sucesso!');
        
        movieForm.reset();
        selectedGenres = [];
        updateGenresList();
        populateGenres();
        
    } catch (erro) {
        alert(erro.message);
    }
}