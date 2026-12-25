# Loot

Aplicativo Loot de finanças pessoais com visual cyber brutalista e progressão gamificada.

## Stack

- Mobile: React Native, Expo, Tamagui e SQLite local (`expo-sqlite`)

## Rodar no Expo Go

Instale as dependências do app:

```bash
npm install --prefix mobile
```

Na raiz do projeto, inicie o app com um comando:

```bash
npm run dev
```

O app grava lançamentos no SQLite do próprio dispositivo, então consultar e registrar dados não depende de internet. Os dados permanecem após fechar e reabrir o app, mas ficam somente nesse dispositivo e são apagados se os dados do app forem removidos ou ele for desinstalado. O armazenamento do Expo Go é separado do APK; para atualizar uma instalação APK sem perder dados, instale o novo APK por cima do anterior, sem desinstalar.

Abra o Expo Go no celular e leia o QR code exibido no terminal integrado do VS Code. O computador e o celular devem estar na mesma rede Wi-Fi. Use `Ctrl+C` para encerrar o Expo.

## Primeiro incremento

- Lançamento rápido com teclado numérico, rosca de gastos por categoria e evolução dos últimos 6 meses.
- Backup: exportar e importar os dados em um arquivo JSON (sem senha).
- Visão geral e resumo mensal com saldo, receitas, despesas e análise por categoria.
- Registro de lançamentos com tipo e categoria.
- Exclusão de lançamentos com confirmação.
- Persistência local no SQLite do app.
- Pontuação de 10 bits por lançamento, com um nível de acesso a cada 100 bits.
- Emblema Loot para dispositivos móveis e tela de abertura animada com a identidade visual do app.

A interface fica separada em componentes por responsabilidade, com tema e formatação financeira compartilhados. Cada componente tem sua pasta em `mobile/components`, com o componente em `Nome.tsx` e os estilos em `Nome.styles.ts`; o estado do app fica em `mobile/hooks`.
O acesso ao SQLite também é separado entre conexão, lançamentos e cálculo do resumo.

O banco `grana-na-rua.db` é criado automaticamente no armazenamento privado do app. Atualize o APK existente instalando o novo por cima; não desinstale o app nem limpe os dados. O package Android continua `com.kane.finance`, então a atualização mantém acesso ao banco local existente.

## Gerar APK Android

O perfil EAS `preview` gera um APK Android para instalação direta e testes. O app usa o nome Loot, mas mantém o package Android `com.kane.finance`, o projeto EAS já vinculado e o banco local para permitir atualização por cima da instalação existente. A versão atual é `1.2.0` (`versionCode` `4`).

Na raiz do projeto, confira o login Expo e inicie a compilação:

```powershell
npx eas-cli@latest whoami
npm run build:apk
```

O projeto EAS já está vinculado em `mobile/app.json`; não execute `eas init` nem troque o `projectId`. Para atualizar o app instalado, a APK precisa ser assinada com a mesma chave EAS usada anteriormente. Instale o novo arquivo APK por cima da versão existente. Não desinstale o app antes da atualização, pois o Android apaga o banco privado ao desinstalar.
