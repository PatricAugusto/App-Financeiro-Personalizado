import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Abre o menu de compartilhar, de onde dá para salvar no Drive, e-mail etc.
export async function saveBackupFile(name: string, content: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Este aparelho não permite compartilhar arquivos.');
  }
  const file = new File(Paths.cache, name);
  if (file.exists) {
    file.delete();
  }
  file.create();
  file.writeSync(content);
  await Sharing.shareAsync(file.uri, {
    dialogTitle: 'Salvar backup',
    mimeType: 'application/json',
    UTI: 'public.json',
  });
}

// Devolve null quando a pessoa fecha o seletor sem escolher.
export async function pickBackupFile(): Promise<string | null> {
  // Alguns gerenciadores não reconhecem o tipo JSON; o conteúdo é validado depois.
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
  if (result.canceled) {
    return null;
  }
  return new File(result.assets[0].uri).text();
}
