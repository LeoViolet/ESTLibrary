class Movie {
    static counter = 0;
    static movieList = [];

    constructor(title, desc, genre, year, score, imageUrl) {
        const tituloExiste = Movie.movieList.some(movie => 
              movie.title.toLowerCase() === title.toLowerCase());
        
        if (tituloExiste)
            throw new Error(`Filme "${title}" já existe!`);
        
        this.id = Movie.counter;
        this.title = title;
        this.desc = desc;
        this.genre = Array.isArray(genre) ? genre : [genre];
        this.year = year;
        this.score = score;
        this.imageUrl = imageUrl;
        Movie.counter++;
        Movie.movieList.push(this); 
    }
    
    static insertMovie(movie) {
        Movie.movieList.push(movie);
    }

    static showMovie() {
        Movie.movieList.forEach(movie => {
            console.log(movie);
        });
    }
}