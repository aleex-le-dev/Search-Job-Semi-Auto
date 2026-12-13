![Bannière de JobPilot](docs/banniere.png)

# JobPilot

Prépare des recherches d'emploi ciblées à partir de ton CV, puis ouvre-les sur 18 plateformes françaises en un clic.

## Fonctionnalités

- **Localisation** : ville, rayon, télétravail et types de contrat.
- **CV** : lecture d'un CV en PDF, DOCX, TXT ou Markdown, puis proposition d'intitulés de poste. Les CV scannés en image ne sont pas lus.
- **Anti-bruit** : intitulés normalisés et termes à exclure, comme « stage » ou « alternance ».
- **Cockpit** : lancement des recherches, avec le suivi des plateformes déjà ouvertes.
- **Profils** : plusieurs recherches enregistrées séparément.

Le CV est lu dans le navigateur et n'est envoyé à aucun serveur. Les recherches y sont aussi enregistrées.

## Installation

```bash
npm install
npm run dev
```

L'application s'ouvre sur http://localhost:3000.

## Technologies

Next.js 13, React 18, TypeScript, Tailwind CSS et Radix UI.
