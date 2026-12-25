import { useState } from 'react';
import { View } from 'react-native';
import { pickBackupFile, saveBackupFile } from '../../backup/backupFile';
import { parseBackup } from '../../backup/parseBackup';
import type { BackupData } from '../../backup/types';
import { readBackupData, replaceAllData } from '../../financeDatabase';
import { dateInputValue } from '../../financeDate';
import { HEX } from '../../theme';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Btn } from '../Btn/Btn';
import { Txt } from '../Txt/Txt';
import { styles } from './BackupModal.styles';

export function BackupModal({
  onClose,
  onImported,
}: {
  onClose: () => void;
  onImported: () => Promise<void>;
}) {
  const [pending, setPending] = useState<BackupData | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setError('');
    setMessage('');
    try {
      await action();
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : 'Algo deu errado.');
    } finally {
      setBusy(false);
    }
  }

  function exportBackup() {
    return run(async () => {
      setBusy(true);
      const data = await readBackupData();
      await saveBackupFile(
        `loot-backup-${dateInputValue(new Date())}.json`,
        JSON.stringify(data),
      );
    });
  }

  function chooseBackup() {
    // Sem "busy" aqui: no navegador, cancelar o seletor não avisa o app.
    return run(async () => {
      const content = await pickBackupFile();
      if (content !== null) {
        setPending(parseBackup(content));
      }
    });
  }

  function importBackup(data: BackupData) {
    return run(async () => {
      setBusy(true);
      await replaceAllData(data);
      setPending(null);
      await onImported();
      setMessage('Backup restaurado.');
    });
  }

  return (
    <BottomSheet busy={busy} onClose={busy ? () => {} : onClose} title="Backup" visible>
      {pending ? (
        <View style={styles.content}>
          <Txt size={14} weight="bold">
            {pending.transactions.length} lançamentos · {pending.categories.length} categorias
          </Txt>
          <Txt color={HEX.ash} size={12}>
            Salvo em {new Date(pending.exportedAt).toLocaleDateString('pt-BR')}
          </Txt>
          <Txt color={HEX.alert} size={12}>
            Isso apaga os dados atuais deste aparelho e coloca os do arquivo no lugar.
          </Txt>
          <View style={styles.actions}>
            <Btn disabled={busy} label="Cancelar" onPress={() => setPending(null)} style={styles.flex} />
            <Btn
              disabled={busy}
              label={busy ? 'Restaurando...' : 'Substituir'}
              onPress={() => void importBackup(pending)}
              selected
              style={styles.flex}
              variant="danger"
            />
          </View>
        </View>
      ) : (
        <View style={styles.content}>
          <Btn
            arrow
            disabled={busy}
            label="Exportar dados"
            onPress={() => void exportBackup()}
            variant="primary"
          />
          <Btn disabled={busy} label="Importar arquivo" onPress={() => void chooseBackup()} />
          <Txt color={HEX.ash} size={11}>
            O arquivo não tem senha. Guarde em um lugar só seu.
          </Txt>
        </View>
      )}
      {message ? <Txt color={HEX.acid} size={12}>{message}</Txt> : null}
      {error ? <Txt color={HEX.alert} size={12}>{error}</Txt> : null}
    </BottomSheet>
  );
}
