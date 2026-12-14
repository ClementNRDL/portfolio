# Portfolio de Clément Casse, BTS SIO option SISR

Site statique en HTML, CSS et JavaScript, sans framework ni dépendance externe.
Hébergé sur Netlify, déployé automatiquement à chaque modification de ce dépôt GitHub.

## Organisation des fichiers

```
index.html            Accueil
profil.html           Mon profil et mon projet professionnel
competences.html      Mes compétences informatiques
outils.html           Mes outils et environnements techniques
projets.html          Mes projets réalisés en formation
projets/              Une page par fiche projet
experiences.html      Mes expériences professionnelles
experiences/          Fiche du stage
veille.html           Ma veille technologique
reseaux.html          Mes réseaux professionnels
contact.html          Me contacter (formulaire Netlify)
bilan.html            Conclusion du portfolio
documents.html        Tous les comptes rendus
merci.html, 404.html  Pages techniques (confirmation du formulaire, page introuvable)

css/style.css         Feuille de style unique, commentée
js/main.js            Menu sur mobile (seul script du site)
fonts/                Polices IBM Plex et Space Grotesk hébergées sur le site (licence SIL OFL)
img/                  Images, rangées par projet (format WebP)
docs/                 Comptes rendus PDF, rangés par thème
_headers              En-têtes HTTP de sécurité appliqués par Netlify
_redirects            Redirections des anciennes adresses vers les nouvelles
```

## Modifier le site

1. Ouvrir le dossier dans Visual Studio Code et modifier la page voulue.
2. Vérifier le résultat en ouvrant le fichier dans un navigateur, ou avec l'extension Live Server.
3. Envoyer la modification sur GitHub (commit puis push) : Netlify redéploie le site en une minute environ.

Règles à respecter :

- noms de fichiers en minuscules, sans espace ni accent (les serveurs Linux distinguent les majuscules) ;
- chemins relatifs (`img/...`, `../img/...`), jamais de chemin qui commence par `/` sauf dans `404.html` ;
- pas de style ni de script écrit directement dans les pages : la politique de sécurité du contenu les bloquerait ;
- relire chaque capture avant publication et masquer mots de passe, adresses et identifiants.

## Hébergement et sécurité

- **Netlify** publie le dossier racine tel quel : aucune commande de construction n'est nécessaire.
- **Formulaire de contact** : géré par Netlify Forms (attribut `data-netlify="true"`). Les messages arrivent dans le tableau de bord Netlify, rubrique *Forms* ; on peut y activer une notification par courriel.
- **En-têtes de sécurité** : fichier `_headers` (cadres interdits, type MIME strict, politique de référent, permissions, HTTPS forcé) et politique de sécurité du contenu dans la balise `meta` de chaque page.
- **Redirections** : `_redirects` renvoie les anciennes adresses (par exemple `/comptes_rendus.html` ou les anciens PDF à la racine) vers les nouvelles, avec un code 301.
- **Sauvegarde** : l'historique Git sur GitHub permet de revenir à n'importe quelle version.
