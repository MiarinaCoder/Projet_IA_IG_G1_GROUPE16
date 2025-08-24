class EnqueteApp {
    constructor() {
        this.suspects = [];
        this.crimes = [];
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
    }

    async loadData() {
        try {
            console.log('Chargement des données...');
            
            // Données de secours au cas où l'API échoue
            const fallbackSuspects = ['john', 'mary', 'alice', 'bruno', 'sophie', 'pierre'];
            const fallbackCrimes = ['vol', 'assassinat', 'escroquerie'];
            
            // Charger les suspects
            try {
                const suspectsResponse = await fetch('/api/suspects');
                if (suspectsResponse.ok) {
                    this.suspects = await suspectsResponse.json();
                    console.log('Suspects API:', this.suspects);
                } else {
                    throw new Error('API suspects failed');
                }
            } catch (error) {
                console.warn('Using fallback suspects');
                this.suspects = fallbackSuspects;
            }
            
            this.populateSelect('suspect-select', this.suspects);

            // Charger les crimes
            try {
                const crimesResponse = await fetch('/api/crimes');
                if (crimesResponse.ok) {
                    this.crimes = await crimesResponse.json();
                    console.log('Crimes API:', this.crimes);
                } else {
                    throw new Error('API crimes failed');
                }
            } catch (error) {
                console.warn('Using fallback crimes');
                this.crimes = fallbackCrimes;
            }
            
            this.populateSelect('crime-select', this.crimes);

        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        }
    }

    populateSelect(selectId, items) {
        const select = document.getElementById(selectId);
        select.innerHTML = '<option value="">Sélectionner...</option>';
        
        // Vérifier que items est bien un tableau
        if (!Array.isArray(items)) {
            console.error('Items is not an array:', items);
            return;
        }
        
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item.charAt(0).toUpperCase() + item.slice(1);
            select.appendChild(option);
        });
    }

    setupEventListeners() {
        document.getElementById('investigate-btn').addEventListener('click', () => {
            this.checkGuilt();
        });

        document.getElementById('suspect-select').addEventListener('change', (e) => {
            if (e.target.value) {
                this.loadSuspectDetails(e.target.value);
            }
        });
    }

    async checkGuilt() {
        const suspect = document.getElementById('suspect-select').value;
        const crime = document.getElementById('crime-select').value;

        if (!suspect || !crime) {
            alert('Veuillez sélectionner un suspect et un crime');
            return;
        }

        try {
            const response = await fetch('/api/check-guilt', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ suspect, crime })
            });

            // Dans la fonction checkGuilt()
            const result = await response.json();
            this.displayVerdict(suspect, crime, result.verdict, result.isGuilty);

        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors de la vérification');
        }
    }

    async loadSuspectDetails(suspectName) {
    try {
        const response = await fetch(`/api/suspect/${suspectName}`);
        const details = await response.json();
        
        console.log('Détails reçus:', details);
        this.displaySuspectDetails(details);
        
    } catch (error) {
        console.error('Erreur lors du chargement des détails:', error);
    }
}

displaySuspectDetails(details) {
    const detailsElement = document.getElementById('suspect-details');
    
    // CORRECTION: Gérer à la fois les tableaux et les strings
    const motives = Array.isArray(details.motives) ? details.motives.join(', ') : 
                   (typeof details.motives === 'string' ? details.motives : 'Aucun');
    
    const evidence = Array.isArray(details.evidence) ? details.evidence.join(', ') : 
                    (typeof details.evidence === 'string' ? details.evidence : 'Aucune');
    
    const alibis = Array.isArray(details.alibis) ? details.alibis.join(', ') : 
                   (typeof details.alibis === 'string' ? details.alibis : 'Aucun');
    
    let html = `
        <div class="detail-item">
            <strong>Suspect:</strong> ${details.suspect || 'Inconnu'}
        </div>
        <div class="detail-item">
            <strong>Motifs:</strong> ${motives}
        </div>
        <div class="detail-item">
            <strong>Preuves:</strong> ${evidence}
        </div>
        <div class="detail-item">
            <strong>Alibis:</strong> ${alibis}
        </div>
    `;

    // Afficher les données brutes pour debug (seulement si elles existent)
    if (details.raw && typeof details.raw === 'string') {
        html += `<div class="detail-item"><strong>Données brutes:</strong> ${details.raw}</div>`;
    }
    if (details.error && typeof details.error === 'string') {
        html += `<div class="detail-item error"><strong>Erreur:</strong> ${details.error}</div>`;
    }

    detailsElement.innerHTML = html;
}

    displayVerdict(suspect, crime, verdict) {
    const verdictElement = document.getElementById('verdict');
    const resultPanel = document.getElementById('result-panel');

    verdictElement.textContent = `${suspect.toUpperCase()} est ${verdict.toLowerCase()} de ${crime}`;
    
    // CORRECTION : Vérification exacte du verdict
    if (verdict === 'Coupable') {
        verdictElement.className = 'verdict guilty';
    } else if (verdict === 'Non coupable') {
        verdictElement.className = 'verdict not-guilty';
    } else {
        // Cas par défaut si le verdict est différent
        verdictElement.className = 'verdict';
    }
    
    resultPanel.classList.remove('hidden');
}
}

// Démarrer l'application lorsque la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    new EnqueteApp();
});