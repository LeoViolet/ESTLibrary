class book {
    static counter = 0;
    static bookList = [];

    constructor(title, desc, genre, year, score, imageUrl) {
        const tituloExiste = book.bookList.some(book => 
              book.title.toLowerCase() === title.toLowerCase());
        
        if (tituloExiste)
            throw new Error(`Filme "${title}" já existe!`);
        
        this.id = book.counter;
        this.title = title;
        this.desc = desc;
        this.genre = Array.isArray(genre) ? genre : [genre];
        this.year = year;
        this.score = score;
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