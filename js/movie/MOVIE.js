class book {
    static counter = 0;
    static bookList = [];

    constructor(title, synopsis, author, isbn, genre, year, pages, imageUrl) {
        const tituloExiste = book.bookList.some(book => 
              book.title.toLowerCase() === title.toLowerCase());
        
        if (tituloExiste)
            throw new Error(`Livro "${title}" já existe!`);
        
        this.id = book.counter;
        this.title = title;
        this.synopsis = synopsis;
        this.isbn = isbn;
        this.author = Array.isArray(author) ? author : [author];
        this.genre = Array.isArray(genre) ? genre : [genre];
        this.year = year;
        this.pages = pages;
        this.imageUrl = imageUrl;
        book.counter++;
        book.bookList.push(this); 
    }
    
    static insertbook(book) {
        book.bookList.push(book);
    }

    static showbook() {
        book.bookList.forEach(book => {
            console.log(book);
        });
    }
}