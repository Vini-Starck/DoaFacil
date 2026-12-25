# DoaFácil

Aplicativo web de doações colaborativas, desenvolvido em React e Firebase, permitindo que usuários ofereçam e solicitem itens de forma simples e segura.

---

## 🗂️ Organização do código

```
src/
  App.js         rotas (cada tela é carregada sob demanda)
  styles.css     visual do site: cores e medidas ficam em :root
  lib/           regras e acesso a dados
    api.js         todas as gravações no Firebase
    hooks.js       consultas e estados reutilizáveis
    donations.js   regras de doação sem Firebase, com testes
    maps.js        Google Maps e geolocalização
  components/    peças usadas em mais de uma tela
  pages/         uma tela por arquivo
```

---

## 🚀 Scripts NPM

```bash
# inicia em modo desenvolvimento (Hot-Reload)
npm start

# gera a build otimizada
npm run build

# executa testes
npm test

# “eject” — expõe configurações do Create React App
npm run eject

```

# 🛠️ Pré-requisitos
Node.js v18.x ou superior

npm v9.x ou superior

Conta Google / Firebase CLI instalado (npm install -g firebase-tools)

# 🔧 Instalação & Configuração

Clone o repositório

```bash
git clone https://github.com/seu-usuario/doafacil.git
cd doafacil
```


Instale dependências

```bash
npm install
```

Configurar Firebase

 - Crie um projeto no Firebase Console.

 - Habilite Authentication (Email/Senha e Google).

 - Configure Cloud Firestore em modo test (após dev, migre para locked).

 - Habilite Storage para imagens de perfil e itens.

 - Copie as credenciais (API key, Auth domain, etc.) no arquivo src/lib/firebase.js:

 ```bash
// src/lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
```

Inicialize Firebase no projeto

```bash
firebase login
firebase init
```

# 📂 Script de Criação do Banco (Firestore)

O Cloud Firestore é “schema-less”, mas você pode definir regras de segurança e índices em:

 - Regras de segurança (firestore.rules)

 - Definição de índices (firestore.indexes.json)

Exemplo básico de firestore.rules:

```bash
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuários autenticados podem ler/escrever seus próprios dados
    match /users/{userId} {
      allow read, update: if request.auth.uid == userId;
      allow create: if request.auth != null;
    }
    // Tickets de suporte
    match /supportTickets/{ticketId} {
      allow create: if request.auth != null;
      allow read: if request.auth.uid == resource.data.userId;
    }
    // Outros caminhos...
  }
}
```

E um exemplo de firestore.indexes.json para consultas compostas:

```bash
{
  "indexes": [
    {
      "collectionGroup": "avaliations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "toUser", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

Para implantar regras e índices:

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

# ☁️ Deploy (Hosting)

Build:

```bash
npm run build
```

Deploy no Firebase Hosting:
```bash
firebase deploy --only hosting
```

O site ficará disponível em https://<seu-projeto>.web.app

# 🔗 Tecnologias e Ferramentas

 - React 18 (Create React App) e React Router 7

 - Firebase 11 (Auth, Firestore, Storage, Functions, Hosting)

 - Google Maps

 # 🤝 Contribuição

1. Fork do projeto

2. Crie sua branch: git checkout -b feature/nome-da-feature

3. Commit suas alterações: git commit -m 'Adiciona nova feature'

4. Push para sua branch: git push origin feature/nome-da-feature

5. Abra um Pull Request


# Obrigado!