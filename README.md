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

- Visão geral e resumo mensal com saldo, receitas, despesas e análise por categoria.
- Registro de lançamentos com tipo e categoria.
- Exclusão de lançamentos com confirmação.
- Persistência local no SQLite do app.
- Pontuação de 10 pontos por lançamento, com faixas de progresso a cada 100 pontos.
- Tela de abertura vetorial com identidade visual Kane.

A interface fica separada em componentes por responsabilidade, com tema e formatação financeira compartilhados.
O acesso ao SQLite também é separado entre conexão, lançamentos e cálculo do resumo.

O banco `grana-na-rua.db` é criado automaticamente no armazenamento privado do app.

## Gerar APK Android

O perfil EAS `preview` gera um APK Android para instalação direta e testes. Na raiz do projeto, confira o login Expo e inicie a compilação:

```powershell
npx eas-cli@latest whoami
npm run build:apk
```

O build usa a identidade atual do Kane (`com.kane.finance`, versão `1.0.0`). Para uma primeira compilação EAS, vincule o app a um projeto EAS existente ou crie um novo, executando `npx eas-cli@latest init` dentro de `mobile`. Não reutilize o projeto EAS nem os identificadores de outro aplicativo.
