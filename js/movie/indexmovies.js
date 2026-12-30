document.addEventListener('DOMContentLoaded', () =>{
    loadFromLocalStorage();
    addHero();
    addRecent();
})

function addHero(){
    const book = book.bookList[book.bookList.length-1];
    const h1 = document.getElementById('hero-title');
    const info = document.getElementById('info');
    info.addEventListener('click', () => {
        window.location.href = `bookdetails.html?id=${book.id}`;
    });
    h1.textContent = book.title;
    const img = document.getElementById('hero-bg');
    img.style.backgroundImage = `url('${book.imageUrl}')`;
}

function addRecent(){
    const recently = document.getElementById('recently');
    for (let i = book.bookList.length-1; i >= 0; i--) {
        const div = document.createElement('div');
        div.className = 'book-card'
        recently.appendChild(div);
        const book = book.bookList[i];
        const span = document.createElement('span');
        span.textContent = book.title;
        div.appendChild(span);
        const img = document.createElement('img');
        img.src = book.imageUrl;
        img.alt = 'book';
        div.appendChild(img);
        div.addEventListener('click', () => {
            window.location.href = `bookdetails.html?id=${book.id}`;
        });
    }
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