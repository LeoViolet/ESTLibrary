class Profile {
    constructor(id, name, imageUrl) {
        this.id = id;
        this.name = name;
        this.imageUrl = imageUrl;
        this.favorites = [];
        this.history = [];
    }
    
    async loadFavorites() {
        try {
            const response = await fetch(`/api/favorites/${this.id}`);
            const favorites = await response.json();
            this.favorites = favorites;
            return this.favorites;
        } catch (error) {
            return [];
        }
    }
    
    async loadHistory() {
        try {
            const response = await fetch(`/api/history/${this.id}`);
            const history = await response.json();
            this.history = history;
            return this.history;
        } catch (error) {
            return [];
        }
    }
    
    async addFavorite(movieId) {
        try {
            const response = await fetch('/api/favorites', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ movieId, profileId: this.id })
            });
            
            const data = await response.json();
            
            if (data.success) {
                await this.loadFavorites();
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }
    
    async removeFavorite(movieId) {
        try {
            const response = await fetch('/api/favorites', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ movieId, profileId: this.id })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.favorites = this.favorites.filter(m => m.id !== movieId);
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }
    
    async addToHistory(movieId, movieData) {
        try {
            const response = await fetch('/api/history', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ movieId, profileId: this.id })
            });
            
            const data = await response.json();
            
            if (data.success) {
                if (movieData) {
                    this.history.unshift({ ...movieData, watched_at: new Date() });
                }
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }
    
    async removeFromHistory(movieId) {
        try {
            const response = await fetch('/api/history', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ movieId, profileId: this.id })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.history = this.history.filter(m => m.id !== movieId);
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }
}

window.Profile = Profile;