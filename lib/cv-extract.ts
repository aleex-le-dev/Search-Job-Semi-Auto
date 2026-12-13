export class CvReadError extends Error {}

const MIN_TEXT_LENGTH = 30;

/** Texte d'un CV, lu dans le navigateur : le fichier n'est envoyé à aucun serveur. */
export async function extractCvText(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  let text: string;
  try {
    if (ext === 'pdf') text = await extractPdf(file);
    else if (ext === 'docx') text = await extractDocx(file);
    else if (ext === 'txt' || ext === 'md' || file.type.startsWith('text/')) text = await file.text();
    else throw new CvReadError('Format non pris en charge : utilisez un PDF, DOCX, TXT ou MD.');
  } catch (err) {
    if (err instanceof CvReadError) throw err;
    throw new CvReadError('Fichier illisible : il est peut-être abîmé ou protégé par un mot de passe.');
  }
  if (text.trim().length < MIN_TEXT_LENGTH) {
    throw new CvReadError('Aucun texte trouvé : ce CV est peut-être une image scannée.');
  }
  return text;
}

async function extractPdf(file: File): Promise<string> {
  const url = '/pdfjs/pdf.min.mjs';
  const pdfjs: typeof import('pdfjs-dist') = await import(/* webpackIgnore: true */ url);
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const { items } = await (await pdf.getPage(i)).getTextContent();
    let page = '';
    let lastY: number | null = null;
    for (const item of items) {
      if (!('str' in item)) continue;
      const y: number = item.transform[5];
      // Un changement de hauteur est un retour à la ligne : l'analyse des postes lit le CV ligne par ligne
      if (lastY !== null && Math.abs(y - lastY) > 2 && !page.endsWith('\n')) page += '\n';
      page += item.str;
      if (item.hasEOL) page += '\n';
      lastY = y;
    }
    pages.push(page);
  }
  return pages.join('\n');
}

async function extractDocx(file: File): Promise<string> {
  const mammoth = (await import('mammoth')).default;
  const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return value;
}
