# 🤸‍♂️ Alongaí ⏳

Alongaí é um projeto criado para resolver um problema que encontrei em minha rotina: passar muitas horas sentado em frente ao computador. Inspirado no método Pomodoro, o timer alterna períodos para realização de atividades e alongamentos, ajudando a quebrar o ciclo de sedentarismo.

## 🌐 Link da aplicação

- **(Vercel)**: [ https://alongai-ic.vercel.app (Projeto em execução) ].

## ✨ Principais Funcionalidades

O Alongaí oferece:

- ⚡ Tempos personalizáveis (atividade, preparação e alongamento), salvos no navegador
- 🔔 Sinos e música em cada troca de modo, com fade no fim do alongamento
- 🖥️ Notificação do sistema e contagem no título da aba quando o app está em segundo plano
- 🔇 Botão para silenciar só a música do alongamento
- ⏱️ Relógio baseado no horário de término, preciso mesmo com a aba minimizada

## Como Funciona

- ⏳ **Períodos de atividade**: Tempo dedicado a uma atividade qualquer
- 🔄 **Aviso de transição**: Alerta prévio antes de alternar para o modo ativo
- 🧘 **Pausas ativas**: Intervalos para alongamento ou ficar em pé

## 💻 Prévia da aplicação

![Interface do Alongaí mostrando o timer em ação](./src/assets/screenshots/app-preview.png)

## 🛠️ Tecnologias Utilizadas

- React
- TypeScript
- Vite
- Vitest

## 🗂️ Estrutura

```
src/
  lib/         lógica pura e testada (ciclo do timer, fade, limites dos campos, notificações)
  hooks/       useDualTimer (relógio), useTimerAudio (sons), useNumericInput, usePersistentState
  components/  DualTimer, a tela do timer
```

## 🚀 Como Executar

```bash
  npm install
```

```bash
  npm run dev
```

```bash
  npm test
```
