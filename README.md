# Grana na Rua

Aplicativo de finanças pessoais com visual graffiti/street art e progressão gamificada.

## Stack

- Mobile: React Native, Expo e Tamagui
- API: Node.js, Express e SQLite (`better-sqlite3`)

## Rodar no Expo Go

Instale as dependências uma vez:

```bash
npm install
npm install --prefix backend
npm install --prefix mobile
```

Depois, na pasta raiz do projeto, inicie tudo com um comando:

```bash
npm run dev
```

Esse comando inicia a API e o Expo Go em modo LAN no mesmo terminal e mantém o terminal interativo para exibir o QR code. Abra o Expo Go no celular e leia o QR code; o computador e o celular devem estar na mesma rede Wi-Fi. Use o terminal integrado do VS Code (não o painel “Saída” ou “Debug Console”). O servidor da API escuta em `0.0.0.0:3001`, e o app usa automaticamente o host LAN anunciado pelo Expo para alcançá-lo. Use `Ctrl+C` para encerrar os dois serviços.

Se o QR code ainda não aparecer, inicie temporariamente apenas o Expo com `npm --prefix mobile start` em um terminal integrado; o comando também imprime a URL LAN para inserção manual no Expo Go.

Se usar o modo tunnel do Expo ou se a API estiver em outro host, copie `mobile/.env.example` para `mobile/.env`, informe o endereço acessível pelo celular em `EXPO_PUBLIC_API_URL` e reinicie o Expo. Exemplo: `http://192.168.0.10:3001`. Permita o tráfego do Node.js na rede privada do Firewall do Windows quando solicitado.

## Primeiro incremento

- Dashboard com saldo, entradas e despesas do mês.
- Registro de lançamentos com tipo e categoria.
- Persistência local em SQLite através da API.
- Progressão inicial: 10 XP por lançamento e níveis de 100 XP.

O arquivo do banco é criado automaticamente em `backend/data/finance.sqlite`.
