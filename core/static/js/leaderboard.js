class Leaderboard {
    constructor() {
        this.apiUrl = '/api/scores/';
        this.loadScores();
    }

    async loadScores() {
        try {
            const res = await fetch(this.apiUrl);
            if (!res.ok) throw new Error("HTTP " + res.status);
            const scores = await res.json();
            this.render(scores);
        } catch (e) {
            document.getElementById('scoresBody').innerHTML = '<tr><td colspan="6">Ошибка загрузки</td></tr>';
        }
    }

    render(scores) {
        const tbody = document.getElementById('scoresBody');
        tbody.innerHTML = '';
        scores.sort((a, b) => b.score - a.score || new Date(a.created_at) - new Date(b.created_at));

        scores.forEach((s, i) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${i + 1}</td>
                <td><input type="text" class="edit-name" value="${s.player_name}" data-id="${s.id}"></td>
                <td><strong>${s.score}</strong></td>
                <td>${this.format(s.difficulty)}</td>
                <td>${new Date(s.created_at).toLocaleString()}</td>
                <td><button class="delete-btn" data-id="${s.id}">Удалить</button></td>
            `;
            tbody.appendChild(tr);
        });
        this.bindEvents();
    }

    bindEvents() {
        document.querySelectorAll('.edit-name').forEach(input => {
            let t;
            input.addEventListener('input', (e) => {
                clearTimeout(t);
                const id = e.target.dataset.id;
                const name = e.target.value.trim();
                if (name) t = setTimeout(() => this.update(id, name), 800);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm('Удалить?')) {
                    fetch(`${this.apiUrl}${btn.dataset.id}/`, { method: 'DELETE' }).then(() => this.loadScores());
                }
            });
        });
    }

    async update(id, name) {
        await fetch(`${this.apiUrl}${id}/`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player_name: name })
        });
    }

    format(d) {
        return { easy: 'Лёгкий', medium: 'Средний', hard: 'Сложный' }[d] || d;
    }
}

new Leaderboard();