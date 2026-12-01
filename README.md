# Kane

Aplicativo Kane de finanças pessoais com visual graffiti/street art e progressão gamificada.

## Stack

- Mobile: React Native, Expo, Tamagui e SQLite local (`expo-sqlite`)
- Backend opcional: Node.js, Express e SQLite (`better-sqlite3`)

## Rodar no Expo Go

Instale as dependências do app:

```bash
npm install --prefix mobile
```

Na raiz do projeto, inicie o app com um comando:

```bash
npm run dev
```

O app grava lançamentos no SQLite do próprio dispositivo, então consultar e registrar dados não depende de internet nem da API. Os dados permanecem após fechar e reabrir o app, mas ficam somente nesse dispositivo e são apagados se os dados do app forem removidos ou ele for desinstalado.

Abra o Expo Go no celular e leia o QR code exibido no terminal integrado do VS Code. O computador e o celular devem estar na mesma rede Wi-Fi. Use `Ctrl+C` para encerrar o Expo.

O backend continua disponível para desenvolvimento independente, mas o app local não o utiliza. Para iniciá-lo, instale as dependências em `backend` e execute `npm run dev:api`.

## Primeiro incremento

- Jornada financeira e painel da guilda com ouro recebido, gastos e análise por categoria.
- Registro de lançamentos com tipo e categoria.
- Exclusão de lançamentos com confirmação.
- Persistência local no SQLite do app.
- Progressão inicial: 10 XP por lançamento e níveis de 100 XP.

O banco `grana-na-rua.db` é criado automaticamente no armazenamento privado do app.
