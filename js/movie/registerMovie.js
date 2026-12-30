let bookForm;
let selectedGenres = [];

document.addEventListener('DOMContentLoaded', () => {
    populateGenres();  
    loadFromLocalStorage();
    bookForm = document.getElementById('bookForm');
    bookForm.addEventListener('submit', handleSubmit);

    const genreSelect = document.getElementById('genreSelect');
    
    if (genreSelect) {
        genreSelect.addEventListener('change', (e) => {
            if (e.target.value) {
                addGenre();
            }
        });
    }
});

function loadGenresFromLocalStorage() {
    const savedGenres = localStorage.getItem('genresList');
    if (savedGenres) {
        return JSON.parse(savedGenres);
    }
    return [];
}

function populateGenres() {
    const select = document.getElementById('genreSelect');
    if (select) {
        while (select.firstChild) {
            select.removeChild(select.firstChild);
        }
        
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Selecione um género...';
        select.appendChild(defaultOption);
        
        const genresFromStorage = loadGenresFromLocalStorage();
        
        genresFromStorage.forEach(genre => {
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
        alert('Por favor, selecione um género!');
        return;
    }
    
    if (selectedGenres.includes(selectedGenre)) {
        alert('Este género já foi adicionado!');
        return;
    }
    
    selectedGenres.push(selectedGenre);
    updateGenresList();
    
    const option = genreSelect.querySelector(`option[value="${selectedGenre}"]`);
    if (option) {
        option.remove();
    }
    
    genreSelect.value = "";
    
    document.getElementById('genresArray').value = JSON.stringify(selectedGenres);
}

function removeGenre(genreToRemove) {
    selectedGenres = selectedGenres.filter(genre => genre !== genreToRemove);
    updateGenresList();
    
    const genreSelect = document.getElementById('genreSelect');
    const option = document.createElement('option');
    option.value = genreToRemove;
    option.textContent = genreToRemove;
    
    let inserted = false;
    for (let i = 0; i < genreSelect.options.length; i++) {
        if (genreSelect.options[i].value > genreToRemove) {
            genreSelect.insertBefore(option, genreSelect.options[i]);
            inserted = true;
            break;
        }
    }
    if (!inserted) {
        genreSelect.appendChild(option);
    }
    
    document.getElementById('genresArray').value = JSON.stringify(selectedGenres);
}

function updateGenresList() {
    const container = document.getElementById('selectedGenresList');
    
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

function handleSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('bookName').value.trim();
    const synopsis = document.getElementById('synopsis').value.trim();
    
    if (selectedGenres.length === 0) {
        alert('Por favor, adicione pelo menos um género!');
        return;
    }
    
    const year = parseInt(document.getElementById('release').value);
    const pages = parseFloat(document.getElementById('rating').value);
    const imageUrl = document.getElementById('image').value.trim();
    
    try {
        const newbook = new book(title, synopsis, selectedGenres, year, pages, imageUrl);
        saveToLocalStorage();
        alert(`✅ Filme "${title}" adicionado com ${selectedGenres.length} género(s)!`);
        
        bookForm.reset();
        selectedGenres = [];
        updateGenresList();
        document.getElementById('genresArray').value = '[]';
        
        populateGenres();
        
    } catch (erro) {
        alert(erro.message);
    }
}

function saveToLocalStorage() {
    localStorage.setItem('bookList', JSON.stringify(book.bookList));
    console.log('✅ Filmes salvos no localStorage!');
}
    
function loadFromLocalStorage() {
    const savedbooks = localStorage.getItem('bookList');
    if (savedbooks) {
        const booksData = JSON.parse(savedbooks);
        
        book.bookList = booksData.map(data => {
            const book = new book(data.title, data.synopsis, data.author, data.isbn, data.genre, data.year, data.pages, data.imageUrl);
            book.id = data.id;
            return book;
        });
        
        if (book.bookList.length > 0) {
            const maxId = Math.max(...book.bookList.map(m => m.id));
            book.counter = maxId + 1;
        }
        
        console.log('✅ Filmes carregados do localStorage!');
    }
}