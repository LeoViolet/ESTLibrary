document.addEventListener('DOMContentLoaded', async () => {
    try {
        const genresResponse = await fetch('/api/genres');
        const genresData = await genresResponse.json();
        
        Genres.length = 0;
        genresData.forEach(g => Genres.push(g.name));
        
        const moviesResponse = await fetch('/api/movies');
        const moviesData = await moviesResponse.json();
        
        Movie.movieList = moviesData.map(m => {
            let genresArray = [];
            
            if (m.genres) {
                if (typeof m.genres === 'string') {
                    genresArray = m.genres.split(',');
                } else if (Array.isArray(m.genres)) {
                    genresArray = m.genres;
                }
            } else if (m.genre) {
                if (typeof m.genre === 'string') {
                    genresArray = m.genre.split(',');
                } else if (Array.isArray(m.genre)) {
                    genresArray = m.genre;
                }
            }
            
            return new Movie(
                m.id,
                m.title,
                m.description,
                genresArray,
                m.year,
                m.score,
                m.imgUrl
            );
        });
        
        arrangeDisplay();
        
    } catch (error) {
        const container = document.getElementById('main');
        if (container) {
            container.innerHTML = `<h2>Erro ao carregar filmes: ${error.message}</h2>`;
        }
    }
});

function arrangeDisplay() {
    const container = document.getElementById('main');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (Genres.length === 0) {
        container.innerHTML = '<p>Nenhum genero encontrado</p>';
        return;
    }
    
    if (Movie.movieList.length === 0) {
        container.innerHTML = '<p>Nenhum filme encontrado</p>';
        return;
    }
    
    Genres.forEach(genre => {
        const moviesInGenre = Movie.movieList.filter(movie => {
            if (!movie.genre || movie.genre.length === 0) return false;
            return movie.genre.some(g => 
                g.trim().toLowerCase() === genre.trim().toLowerCase()
            );
        });
        
        if (moviesInGenre.length === 0) return;
        
        const category = document.createElement('section');
        category.className = 'category';
        
        const title = document.createElement('h2');
        title.textContent = genre;
        category.appendChild(title);
        
        const grid = document.createElement('div');
        grid.className = 'movies-grid';
        
        moviesInGenre.forEach(movie => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            card.style.cursor = 'pointer';
            card.onclick = () => window.location.href = `moviedetails.html?id=${movie.id}`;
            
            const img = document.createElement('img');
            img.src = movie.imageUrl;
            img.alt = movie.title;
            img.onerror = () => img.src = 'imgs/placeholder.jpg';
            
            const titleSpan = document.createElement('span');
            titleSpan.textContent = movie.title;
            
            card.appendChild(img);
            card.appendChild(titleSpan);
            grid.appendChild(card);
        });
        
        category.appendChild(grid);
        container.appendChild(category);
    });
}