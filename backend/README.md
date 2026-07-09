# PT58 — Backend Documentation

## Relations entre les tables

### Comment naviguer entre les données

**D'un étudiant vers ses résultats**
```php
$user->attempts // tous ses passages
$user->attempts->first()->answers // ses réponses du premier passage
$user->attempts->first()->exam // l'examen qu'il a passé
```

**D'un examen vers ses questions et choix**
```php
$exam->questions // toutes les questions
$exam->questions->first()->choices // les choix de la première question
$exam->attempts // tous les passages de cet examen
```

**Vérifier si une réponse est correcte**
```php
$answer->choice->is_correct // true ou false
$answer->question->content // le texte de la question
```

**Statistiques pour le dashboard**
```php
// Combien d'étudiants ont choisi un certain choix
Choice::find($id)->answers->count()

// Score moyen d'un examen
Attempt::where('exam_id', $id)->where('status', 'submitted')->avg('score')
```

---

## Contraintes — Ce qui est interdit (RESTRICT)

> Ces contraintes sont dans la base de données. Si vous essayez de faire une suppression interdite, Laravel va retourner une `QueryException`. Ce n'est pas un bug dans votre code — c'est voulu.

| Ce que vous voulez supprimer | Pourquoi c'est interdit |
|------------------------------|------------------------|
| Un département | Il a des étudiants ou des examens liés |
| Une matière | Elle a des examens liés |
| Un enseignant | Il a des examens créés |
| Un examen | Il a des passages (attempts) |
| Un étudiant | Il a des passages (attempts) |
| Une question | Elle a des réponses (answers) |
| Un choix | Il a des réponses (answers) |

**Solution** — Désactiver plutôt que supprimer. Utilisez `is_active = false` pour bloquer un utilisateur au lieu de le supprimer.

---

## Contraintes — Ce qui se supprime automatiquement (CASCADE)

| Si vous supprimez... | Sera aussi supprimé automatiquement |
|----------------------|-------------------------------------|
| Un examen | Ses questions + ses choix + ses feedbacks |
| Une question | Ses choix |
| Un passage (attempt) | Ses réponses (answers) |
| Un utilisateur | Ses feedbacks |

---

## Logique métier — À implémenter dans vos controllers

Ces règles ne sont pas dans la base de données — c'est à vous de les valider :

- `starts_at` doit être dans le futur à la création
- `ends_at` doit être après `starts_at`
- `passing_score` doit être <= `total_score`
- Une question doit avoir au moins 2 choix
- Au moins un choix doit avoir `is_correct = true`
- Un étudiant ne voit que les examens de son `department_id` et son `level`
- Un étudiant ne peut pas démarrer un examen s'il a atteint `max_attempts`

---

## Données seedées

```bash
php artisan migrate:fresh --seed
```

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@mail.com | 123456 |
| Teacher | teacher@mail.com | 123456 |
| Student | student@mail.com | 123456 |

**Ce qui est en base après le seed :**
- 3 départements, 5 matières
- 1 admin, 1 enseignant, 15 étudiants
- 3 examens : 1 `published`, 1 `open`, 1 `closed`
- 7 questions avec choix
- 6 passages avec réponses