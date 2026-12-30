let Genres = [];

async function loadGenres() {
    try {
        const response = await fetch('/api/genres');
        const genres = await response.json();
        Genres = genres.map(g => g.name);
        return Genres;
    } catch (error) {
        return [];
    }
}

async function addGenre(genreName) {
    try {
        const response = await fetch('/api/genres', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: genreName })
        });
        
        const data = await response.json();
        
        if (data.success) {
            Genres.push(genreName);
            Genres.sort();
            return true;
        }
        throw new Error(data.error);
    } catch (error) {
        return false;
    }
}

async function deleteGenre(genreName) {
    try {
        const response = await fetch('/api/genres/' + encodeURIComponent(genreName), {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            const index = Genres.indexOf(genreName);
            if (index !== -1) Genres.splice(index, 1);
            return true;
        }
        throw new Error(data.error);
    } catch (error) {
        return false;
    }
}

function populateGenres() {
    const select = document.getElementById('genreSelect');
    if (select) {
        while (select.firstChild) {
            select.removeChild(select.firstChild);
        }
        
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Selecione um genero...';
        select.appendChild(defaultOption);
        
        Genres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            select.appendChild(option);
        });
    }
}

function initGenres() {}