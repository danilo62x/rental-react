# Locação / React

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Gestão de locação/aluguéis em React 19 + Tailwind: site público (imóveis para alugar) e administradora com dashboard (contratos ativos, ocupação, a receber, inadimplência), imóveis, contratos de locação, inquilinos, cobranças mensais (boletos), repasses e manutenção. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Imóveis com status (alugado/disponível/manutenção)
- Contratos de locação (vigência, reajuste)
- Cobranças mensais + inadimplência + repasses
- Dashboard: ocupação, a receber, manutenção
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Imóveis: Para alugar e status
- Contratos: Vigência e reajuste
- Cobranças: Competências e status
- Dashboard: Ocupação e a receber

## Stack

- React 19
- TypeScript
- Vite 6
- Tailwind CSS v4
- Zustand
- React Router 7
- ApexCharts
- Formik

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `gestor@imoveis.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, layout, rn, ui
├── data/
├── hooks/
├── i18n/  locales
├── lib/
├── pages/  app, public
├── stores/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- Vue 3: https://github.com/danilo62x/rental-vue3
- Angular 19: https://github.com/danilo62x/rental-angular
- Laravel 11: https://github.com/danilo62x/rental-laravel
- HTML estático: https://github.com/danilo62x/rental-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
