# EcoColeta Mobile

Aplicativo móvel para localizar pontos de coleta de lixo eletrônico, desenvolvido com React Native e Expo.

## Decisões Técnicas

- **React Native + Expo** com TypeScript e expo-router (file-based routing)
- **Axios** para comunicação com a API Spring Boot
- **react-native-maps** para mapas nativos (iOS/Android)
- **expo-location** para geolocalização
- **expo-secure-store** para armazenamento seguro do token JWT
- **Context API** para gerenciamento de estado (Auth, Settings)
- Crash prevention com optional chaining e null checks

## Arquitetura

```
app/             Telas (expo-router)
  tabs/          Abas: Mapa, Lista, Config
  point/         Detalhes do ponto
  admin/         Área administrativa
components/      Componentes reutilizáveis
constants/       Cores e configurações
contexts/        React Contexts
services/        Camada de API
types/           Interfaces TypeScript
utils/           Utilitários
```

## Configuração

```bash
cd react_native_space
yarn install
npx expo start        # dev server
npx expo start --web   # web preview
```

## URL do Backend

Edite `constants/config.ts`:
```ts
export const API_BASE_URL = 'http://SEU_IP:8080';
```

## Build

- **Dev:** `npx expo start --ios` / `--android`
- **Produção:** Utilize EAS Build via UI do Abacus AI

## Credenciais Admin

| Campo | Valor |
|-------|-------|
| Usuário | `admin` |
| Senha | `admin123` |

Acesse: **Config** → **área Administrativa** → **Entrar**

## Troubleshooting

- **Erro de conexão:** verifique se o backend está rodando e a URL em `config.ts`
- **Mapa não aparece na web:** o mapa funciona apenas no app mobile
- **Token expirado:** faça logout e login novamente
- **Cache:** `npx expo start --clear`
