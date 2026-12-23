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
            newGrid.className = 'movies-grid';
            newCategory.appendChild(newGrid);
            container.appendChild(newCategory);
            listMovieUnderGenre(newGrid, genre);
    })
}

function listMovieUnderGenre(parent, genre){
    Movie.movieList.forEach(movie => {
        movie.genre.forEach(movieGenre => {
            if (movieGenre === genre){              
                const newMovie = document.createElement('div');
                newMovie.className = 'movie-card';
                
                const movieImage = document.createElement('img');
                movieImage.src = movie.imageUrl;
                movieImage.alt = 'Movie Cover';
                movieImage.title = 'Movie Cover';
                
                const movieSpan = document.createElement('span');
                movieSpan.textContent = movie.title;
                
                newMovie.appendChild(movieImage);
                newMovie.appendChild(movieSpan);
                newMovie.addEventListener('click', () => {
                        window.location.href = `moviedetails.html?id=${movie.id}`;
                           });
                newMovie.style.cursor = 'pointer';
                parent.appendChild(newMovie);
            }  
        });
    });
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