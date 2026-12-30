document.addEventListener('DOMContentLoaded', () => {
    loadGenresFromLocalStorage();
    loadFromLocalStorage();
    arrangeDisplay();
})

function loadGenresFromLocalStorage() {
    const savedGenres = localStorage.getItem('genresList');
    if (savedGenres) {
        const loadedGenres = JSON.parse(savedGenres);
        Genres.length = 0;
        loadedGenres.forEach(genre => Genres.push(genre));
    }
}

function arrangeDisplay(){
    const container = document.getElementById('main');    
    Genres.forEach(genre => {
            const newCategory = document.createElement('section');
            newCategory.className = 'category';
            const title = document.createElement('h2');
            title.textContent = genre;
            newCategory.appendChild(title);
            const newGrid = document.createElement('div');
            newGrid.className = 'books-grid';
            newCategory.appendChild(newGrid);
            container.appendChild(newCategory);
            listbookUnderGenre(newGrid, genre);
    })
}

function listbookUnderGenre(parent, genre){
    book.bookList.forEach(book => {
        book.genre.forEach(bookGenre => {
            if (bookGenre === genre){              
                const newbook = document.createElement('div');
                newbook.className = 'book-card';
                
                const bookImage = document.createElement('img');
                bookImage.src = book.imageUrl;
                bookImage.alt = 'book Cover';
                bookImage.title = 'book Cover';
                
                const bookSpan = document.createElement('span');
                bookSpan.textContent = book.title;
                
                newbook.appendChild(bookImage);
                newbook.appendChild(bookSpan);
                newbook.addEventListener('click', () => {
                        window.location.href = `bookdetails.html?id=${book.id}`;
                           });
                newbook.style.cursor = 'pointer';
                parent.appendChild(newbook);
            }  
        });
    });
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
        console.log('Filmes carregados do localStorage');
    }
}