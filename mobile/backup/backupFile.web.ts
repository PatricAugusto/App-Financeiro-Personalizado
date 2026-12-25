import * as DocumentPicker from 'expo-document-picker';

// O expo-file-system não funciona no navegador: aqui o arquivo é baixado.
export async function saveBackupFile(name: string, content: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
  if (result.canceled) {
    return null;
  }
  const file = result.assets[0].file;
  if (!file) {
    throw new Error('Não foi possível ler o arquivo.');
  }
  return file.text();
}
