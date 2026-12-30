class Movie {
    static movieList = [];
    
    constructor(id, title, desc, genre, year, score, imageUrl) {
        this.id = id;
        this.title = title;
        this.desc = desc;
        this.genre = Array.isArray(genre) ? genre : (genre ? [genre] : []);
        this.year = year;
        this.score = score;
        this.imageUrl = imageUrl;
    }
    
    static async loadAllMovies() {
        try {
            const response = await fetch('/api/movies');
            
            if (!response.ok) {
                throw new Error('HTTP error! status: ' + response.status);
            }
            
            const movies = await response.json();
            
            Movie.movieList = movies.map(m => {
                let genres = [];
                if (m.genres) {
                    genres = m.genres.split(',').filter(g => g.trim());
                } 
                else if (m.genre) {
                    if (typeof m.genre === 'string') {
                        genres = m.genre.split(',').filter(g => g.trim());
                    } else if (Array.isArray(m.genre)) {
                        genres = m.genre;
                    }
                }
                
                return new Movie(
                    m.id,
                    m.title,
                    m.description,
                    genres,
                    m.year,
                    m.score,
                    m.imgUrl
                );
            });
            
            return Movie.movieList;
        } catch (error) {
            return [];
        }
    }
    
    static async getMovieById(id) {
        try {
            const response = await fetch('/api/movies/' + id);
            
            if (!response.ok) {
                throw new Error('HTTP error! status: ' + response.status);
            }
            
            const m = await response.json();
            
            if (m && !m.error) {
                let genres = [];
                if (m.genre) {
                    if (Array.isArray(m.genre)) {
                        genres = m.genre;
                    } else if (typeof m.genre === 'string') {
                        genres = m.genre.split(',').filter(g => g.trim());
                    }
                }
                
                return new Movie(
                    m.id,
                    m.title,
                    m.description,
                    genres,
                    m.year,
                    m.score,
                    m.imgUrl
                );
            }
            return null;
        } catch (error) {
            return null;
        }
    }
    
    static async create(title, desc, genre, year, score, imageUrl) {
        try {
            const genreArray = Array.isArray(genre) ? genre : [genre];
            const genreJson = JSON.stringify(genreArray);
            
            const response = await fetch('/api/movies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: title,
                    description: desc,
                    genre: genreJson,
                    year: year,
                    score: score,
                    imgUrl: imageUrl
                })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Erro ao criar filme');
            }
            
            const newMovie = new Movie(data.movieId, title, desc, genreArray, year, score, imageUrl);
            Movie.movieList.push(newMovie);
            return newMovie;
        } catch (error) {
            throw new Error(error.message);
        }
    }
    
    async update() {
        try {
            const genreJson = JSON.stringify(this.genre);
            
            const response = await fetch('/api/movies/' + this.id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: this.title,
                    description: this.desc,
                    genre: genreJson,
                    year: this.year,
                    score: this.score,
                    imgUrl: this.imageUrl
                })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Erro ao atualizar filme');
            }
            
            return true;
        } catch (error) {
            return false;
        }
    }
    
    static async delete(id) {
        try {
            const response = await fetch('/api/movies/' + id, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Erro ao deletar filme');
            }
            
            Movie.movieList = Movie.movieList.filter(m => m.id !== id);
            return true;
        } catch (error) {
            return false;
        }
    }
    
    static getMoviesByGenre(genreName) {
        return Movie.movieList.filter(movie => 
            movie.genre.some(g => g.toLowerCase() === genreName.toLowerCase())
        );
    }
    
    static getRecentMovies(limit) {
        var maxLimit = limit || 10;
        return [...Movie.movieList].reverse().slice(0, maxLimit);
    }
}

window.Movie = Movie;