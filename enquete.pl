% =========================
% Base de connaissances
% =========================

% Types de crimes
crime_type(vol).
crime_type(assassinat).
crime_type(escroquerie).

% Suspects
suspect(john).
suspect(mary).
suspect(alice).
suspect(bruno).
suspect(sophie).
suspect(pierre).

% =========================
% Faits (preuves)
% =========================

% Motifs
has_motive(john, vol). % John a des dettes de jeu
has_motive(mary, assassinat). % Mary était la maîtresse de la victime
has_motive(alice, escroquerie). % Alice a besoin d'argent pour ses études
has_motive(bruno, escroquerie). % Bruno mène un train de vie luxueux
has_motive(pierre, assassinat). % Pierre était l'associé de la victime

% Présence sur les lieux
was_near_crime_scene(john, vol).
was_near_crime_scene(mary, assassinat).
was_near_crime_scene(pierre, assassinat).

% Empreintes sur l'arme
has_fingerprint_on_weapon(john, vol).
has_fingerprint_on_weapon(mary, assassinat).
has_fingerprint_on_weapon(pierre, assassinat).

% Transactions bancaires
has_bank_transaction(alice, escroquerie).
has_bank_transaction(bruno, escroquerie).

% Identités fictives
owns_fake_identity(sophie, escroquerie).
owns_fake_identity(bruno, escroquerie).

% Témoignages
eyewitness_identification(mary, assassinat).

% Alibis (preuves d'innocence)
has_alibi(sophie, vol). % Sophie était en voyage pendant le vol

% =========================
% Règles de raisonnement
% =========================

% Vol : motif + présence sur les lieux + empreintes
is_guilty(Suspect, vol) :-
    suspect(Suspect),
    has_motive(Suspect, vol),
    was_near_crime_scene(Suspect, vol),
    has_fingerprint_on_weapon(Suspect, vol),
    \+ has_alibi(Suspect, vol).

% Assassinat : motif + présence + (empreintes OU témoin)
is_guilty(Suspect, assassinat) :-
    suspect(Suspect),
    has_motive(Suspect, assassinat),
    was_near_crime_scene(Suspect, assassinat),
    (has_fingerprint_on_weapon(Suspect, assassinat) ;
     eyewitness_identification(Suspect, assassinat)),
    \+ has_alibi(Suspect, assassinat).

% Escroquerie : motif + (transaction suspecte OU fausse identité)
is_guilty(Suspect, escroquerie) :-
    suspect(Suspect),
    has_motive(Suspect, escroquerie),
    (has_bank_transaction(Suspect, escroquerie) ;
     owns_fake_identity(Suspect, escroquerie)),
    \+ has_alibi(Suspect, escroquerie).

% Règle pour obtenir tous les suspects
get_all_suspects(Suspects) :-
    findall(Suspect, suspect(Suspect), Suspects).

% Règle pour obtenir tous les crimes
get_all_crimes(Crimes) :-
    findall(Crime, crime_type(Crime), Crimes).

% Règle principale pour l'interface web
check_guilt(Suspect, Crime, Result) :-
    (is_guilty(Suspect, Crime) -> Result = 'Coupable' ; Result = 'Non coupable').

% Règle pour obtenir les détails d'un suspect en format JSON
get_suspect_details_json(Suspect, JSON) :-
    suspect(Suspect),
    findall(Motive, has_motive(Suspect, Motive), Motives),
    findall(Crime, (was_near_crime_scene(Suspect, Crime); has_fingerprint_on_weapon(Suspect, Crime)), Evidence),
    findall(Alibi, has_alibi(Suspect, Alibi), Alibis),
    % Créer une chaîne JSON valide
    format(atom(JSON), 
           '{"suspect": "~w", "motives": ~w, "evidence": ~w, "alibis": ~w}',
           [Suspect, Motives, Evidence, Alibis]).