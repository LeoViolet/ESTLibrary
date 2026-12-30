let selectedGenres = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    loadGenresFromLocalStorage();
    displaybooks();
    setupEventListeners();
    updateProfileImage();
});

function setupEventListeners() {
    const modal = document.getElementById('bookModal');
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
    
    const bookForm = document.getElementById('bookForm');
    if (bookForm) bookForm.addEventListener('submit', handleEditSubmit);
    
    const genreSelect = document.getElementById('genreSelect');
    if (genreSelect) {
        genreSelect.addEventListener('change', (e) => {
            if (e.target.value) addGenre();
        });
    }
}

function displaybooks() {
    const tbody = document.getElementById('booksTableBody');
    if (!tbody) return;
    
    // Clear the tbody properly
    while (tbody.firstChild) {
        tbody.removeChild(tbody.firstChild);
    }
    
    if (book.bookList.length === 0) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = 7;
        emptyCell.style.textAlign = 'center';
        emptyCell.textContent = 'Nenhum filme encontrado';
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
    }
    
    book.bookList.forEach(book => {
        const row = document.createElement('tr');
        
        const idCell = document.createElement('td');
        idCell.textContent = book.id;
        row.appendChild(idCell);
        
        const imgCell = document.createElement('td');
        const img = document.createElement('img');
        img.src = book.imageUrl;
        img.alt = book.title;
        img.onerror = function() { this.src = 'imgs/placeholder.jpg'; };
        imgCell.appendChild(img);
        row.appendChild(imgCell);
        
        const titleCell = document.createElement('td');
        const strong = document.createElement('strong');
        strong.textContent = book.title;
        const br = document.createElement('br');
        const small = document.createElement('small');
        small.textContent = book.synopsis.substring(0, 50) + '...';
        titleCell.appendChild(strong);
        titleCell.appendChild(br);
        titleCell.appendChild(small);
        row.appendChild(titleCell);
        
        const genreCell = document.createElement('td');
        genreCell.textContent = Array.isArray(book.genre) ? book.genre.join(', ') : book.genre;
        row.appendChild(genreCell);
        
        const yearCell = document.createElement('td');
        yearCell.textContent = book.year;
        row.appendChild(yearCell);
        
        const pagesCell = document.createElement('td');
        pagesCell.textContent = book.pages + '/10';
        row.appendChild(pagesCell);
        
        const actionsCell = document.createElement('td');
        
        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.textContent = '✏️ Editar';
        editBtn.onclick = function() { editbook(book.id); };
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️ Eliminar';
        deleteBtn.onclick = function() { deletebook(book.id); };
        
        actionsCell.appendChild(editBtn);
        actionsCell.appendChild(deleteBtn);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}


function editbook(id) {
    const book = book.bookList.find(m => m.id === id);
    if (!book) return;
    
    currentEditId = book.id;
    selectedGenres = [];
    
    document.getElementById('bookId').value = book.id;
    document.getElementById('title').value = book.title;
    document.getElementById('synopsis').value = book.synopsis;
    document.getElementById('year').value = book.year;
    document.getElementById('pages').value = book.pages;
    document.getElementById('imageUrl').value = book.imageUrl;
    
    const bookGenres = Array.isArray(book.genre) ? book.genre : [book.genre];
    bookGenres.forEach(genre => {
        if (!selectedGenres.includes(genre)) {
            selectedGenres.push(genre);
        }
    });
    
    updateGenresList();
    populateGenreSelect();
    
    const modal = document.getElementById('bookModal');
    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('bookModal');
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
    const synopsis = document.getElementById('synopsis').value.trim();
    const year = parseInt(document.getElementById('year').value);
    const pages = parseFloat(document.getElementById('pages').value);
    const imageUrl = document.getElementById('imageUrl').value.trim();
    
    if (selectedGenres.length === 0) {
        alert('Adicione pelo menos um género');
        return;
    }
    
    const bookIndex = book.bookList.findIndex(m => m.id === currentEditId);
    if (bookIndex !== -1) {
        book.bookList[bookIndex].title = title;
        book.bookList[bookIndex].synopsis = synopsis;
        book.bookList[bookIndex].genre = selectedGenres;
        book.bookList[bookIndex].year = year;
        book.bookList[bookIndex].pages = pages;
        book.bookList[bookIndex].imageUrl = imageUrl;
        
        saveToLocalStorage();
        displaybooks();
        closeModal();
        alert('Filme atualizado com sucesso');
    }
}

function deletebook(id) {
    const book = book.bookList.find(m => m.id === id);
    if (!book) return;
    
    if (confirm(`Tem certeza que deseja eliminar o filme "${book.title}"?`)) {
        const index = book.bookList.findIndex(m => m.id === id);
        if (index !== -1) {
            book.bookList.splice(index, 1);
            saveToLocalStorage();
            displaybooks();
            alert('Filme eliminado com sucesso');
        }
    }
}

function saveToLocalStorage() {
    localStorage.setItem('bookList', JSON.stringify(book.bookList));
    console.log('Filmes salvos no localStorage');
}

function loadFromLocalStorage() {
    const savedbooks = localStorage.getItem('bookList');
    if (savedbooks) {
        const booksData = JSON.parse(savedbooks);
        book.bookList = booksData.map(data => {
            const book = new book(data.title, data.synopsis, data.genre, data.year, data.pages, data.imageUrl);
            book.id = data.id;
            return book;
        });
        if (book.bookList.length > 0) {
            const maxId = Math.max(...book.bookList.map(m => m.id));
            book.counter = maxId + 1;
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