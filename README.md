# Grana na Rua

Aplicativo de finanças pessoais com visual graffiti/street art e progressão gamificada.

## Stack

- Mobile: React Native, Expo e Tamagui
- API: Node.js, Express e SQLite (`better-sqlite3`)

## Rodar localmente

Instale as dependências em `backend` e `mobile` (`npm install` em cada pasta). Em dois terminais, na pasta raiz:

```bash
npm run dev:api
npm run dev:mobile
```

A API fica em `http://localhost:3001`; o Expo inicia o app no dispositivo ou simulador.

Para testar em um dispositivo físico, configure `EXPO_PUBLIC_API_URL` no ambiente do Expo com o endereço IP local do computador e a porta `3001` (por exemplo, `http://192.168.0.10:3001`). O dispositivo e o computador precisam estar na mesma rede.

## Primeiro incremento

- Dashboard com saldo, entradas e despesas do mês.
- Registro de lançamentos com tipo e categoria.
- Persistência local em SQLite através da API.
- Progressão inicial: 10 XP por lançamento e níveis de 100 XP.

O arquivo do banco é criado automaticamente em `backend/data/finance.sqlite`.
