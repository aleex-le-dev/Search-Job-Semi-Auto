![Bannière de JobPilot](docs/banniere.png)

# JobPilot

Prépare des recherches d'emploi ciblées à partir de ton CV, puis ouvre-les sur 18 plateformes françaises en un clic.

## Fonctionnalités

- **Localisation** : ville, rayon, télétravail et types de contrat.
- **CV** : proposition d'intitulés de poste à partir d'un CV en TXT ou Markdown. Les PDF et DOCX sont acceptés, mais leur texte n'est pas encore extrait correctement.
- **Anti-bruit** : intitulés normalisés et termes à exclure, comme « stage » ou « alternance ».
- **Cockpit** : lancement des recherches, avec le suivi des plateformes déjà ouvertes.
- **Profils** : plusieurs recherches enregistrées séparément.

Les données restent dans le navigateur : l'application n'a pas de serveur qui les enregistre.

## Installation

```bash
npm install
npm run dev
```

L'application s'ouvre sur http://localhost:3000.

## Technologies

Next.js 13, React 18, TypeScript, Tailwind CSS et Radix UI.
