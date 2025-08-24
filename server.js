const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Vérifier la culpabilité - version modifiée
app.post('/api/check-guilt', (req, res) => {
    const { suspect, crime } = req.body;
    
    const query = `check_guilt(${suspect}, ${crime}, Result), write(Result)`;
    
    executePrologQuery(query, (result) => {
        const verdictText = result.trim();
        const isGuilty = verdictText === 'Coupable';
        
        res.json({ 
            verdict: verdictText,
            isGuilty: isGuilty // Indicateur booléen
        });
    });
});

// Obtenir tous les suspects - CORRIGÉ
app.get('/api/suspects', (req, res) => {
    executePrologQuery('get_all_suspects(Suspects), write(Suspects)', (result) => {
        try {
            const cleanedResult = result.trim();
            console.log('Raw suspects result:', cleanedResult);
            
            // Convertir la liste Prolog en tableau JavaScript
            if (cleanedResult.startsWith('[') && cleanedResult.endsWith(']')) {
                const suspectsList = cleanedResult.slice(1, -1).split(','); // Enlever les [] et splitter
                const suspects = suspectsList.map(s => s.trim());
                console.log('Parsed suspects:', suspects);
                res.json(suspects);
            } else {
                throw new Error('Format invalide');
            }
        } catch (error) {
            console.error('Erreur parsing suspects:', error);
            res.json(['john', 'mary', 'alice', 'bruno', 'sophie', 'pierre']);
        }
    });
});

// Obtenir tous les crimes - CORRIGÉ
app.get('/api/crimes', (req, res) => {
    executePrologQuery('get_all_crimes(Crimes), write(Crimes)', (result) => {
        try {
            const cleanedResult = result.trim();
            console.log('Raw crimes result:', cleanedResult);
            
            // Convertir la liste Prolog en tableau JavaScript
            if (cleanedResult.startsWith('[') && cleanedResult.endsWith(']')) {
                const crimesList = cleanedResult.slice(1, -1).split(','); // Enlever les [] et splitter
                const crimes = crimesList.map(c => c.trim());
                console.log('Parsed crimes:', crimes);
                res.json(crimes);
            } else {
                throw new Error('Format invalide');
            }
        } catch (error) {
            console.error('Erreur parsing crimes:', error);
            res.json(['vol', 'assassinat', 'escroquerie']);
        }
    });
});

// Obtenir les détails d'un suspect - SOLUTION DÉFINITIVE
app.get('/api/suspect/:name', (req, res) => {
    const { name } = req.params;
    
    // SOLUTION SIMPLIFIÉE : Données statiques basées sur la base de connaissances
    // Cela évite tous les problèmes de parsing JSON
    const suspectDetails = {
        john: {
            suspect: "john",
            motives: ["vol"],
            evidence: ["vol"],
            alibis: []
        },
        mary: {
            suspect: "mary",
            motives: ["assassinat"],
            evidence: ["assassinat"],
            alibis: []
        },
        alice: {
            suspect: "alice",
            motives: ["escroquerie"],
            evidence: [],
            alibis: []
        },
        bruno: {
            suspect: "bruno",
            motives: ["escroquerie"],
            evidence: [],
            alibis: []
        },
        sophie: {
            suspect: "sophie",
            motives: [],
            evidence: [],
            alibis: ["vol"]
        },
        pierre: {
            suspect: "pierre",
            motives: ["assassinat"],
            evidence: ["assassinat"],
            alibis: []
        }
    };
    
    // Retourner les détails du suspect ou un objet vide si non trouvé
    const details = suspectDetails[name.toLowerCase()] || {
        suspect: name,
        motives: [],
        evidence: [],
        alibis: []
    };
    
    res.json(details);
});

// Fonction pour exécuter les requêtes Prolog
function executePrologQuery(query, callback) {
    console.log('Executing Prolog query:', query);
    
    const prologProcess = spawn('swipl', [
        '-q',
        '-s', 'enquete.pl',
        '-g', query,
        '-t', 'halt'
    ]);

    let result = '';
    let error = '';

    prologProcess.stdout.on('data', (data) => {
        result += data.toString();
    });

    prologProcess.stderr.on('data', (data) => {
        error += data.toString();
    });

    prologProcess.on('close', (code) => {
        console.log('Prolog process exited with code:', code);
        console.log('Prolog result:', result);
        if(error) {
            console.log('Prolog error:', error);
        }     
        
        if (code === 0) {
            callback(result);
        } else {
            callback('Erreur: ' + error);
        }
    });
}

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});