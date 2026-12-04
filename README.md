# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Integração com Supabase

O cliente está em `src/lib/supabase.ts`. O cardápio lê a tabela `Produtos`, e o envio do carrinho chama a função `public.criar_pedido`, que valida disponibilidade e quantidades e grava o pedido e seus itens em uma transação.

Produtos ausentes da tabela `Produtos` aparecem provisoriamente como disponíveis no cardápio. Recarregue o app após cadastrá-los no Supabase para usar os IDs reais do banco nos pedidos.

1. Copie `.env.example` para `.env.local`.
2. No painel do Supabase, abra **Connect** e copie a URL do projeto e a chave **publishable** (`sb_publishable_...`) para `.env.local`.
3. Execute no SQL Editor do projeto Supabase, nesta ordem:
   - `supabase/migrations/20261130021500_integrate_public_orders.sql`
   - `supabase/migrations/20261204134400_seed_cantina_menu.sql`
4. Reinicie o Expo para carregar as variáveis.

As variáveis `EXPO_PUBLIC_` são incluídas no app. Use somente uma chave publicável; nunca coloque uma chave `sb_secret_...` ou `service_role` no aplicativo. A função permite pedidos sem login, valida os produtos e não concede acesso direto de leitura ou edição às tabelas de pedidos.
