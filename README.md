# Gameteca - Plataforma de Microsserviços

Esta é uma mini-plataforma de coleção de jogos (estilo "Steam mini") construída com arquitetura de microsserviços em Node.js e Express. O sistema é dividido em três serviços independentes que se comunicam via HTTP.

---

## 🏗️ Visão Geral da Arquitetura

O sistema é composto por:

1. **`catalogo-service` (Porta 3001)**: Responsável pelo CRUD de jogos.
2. **`usuarios-service` (Porta 3002)**: Responsável pelo CRUD de usuários.
3. **`biblioteca-service` (Porta 3000)**: Responsável pela relação usuário-jogo. Consome os dados dos outros serviços para retornar informações completas.

```
                  ┌──────────────────────┐
                  │  biblioteca-service  │ (Porta 3000)
                  └──────────┬───────────┘
                             │
            ┌────────────────┴────────────────┐
            ▼                                 ▼
┌──────────────────────┐           ┌──────────────────────┐
│   catalogo-service   │ (3001)    │   usuarios-service   │ (3002)
└──────────────────────┘           └──────────────────────┘
```

---

## 🚀 Como Executar o Projeto

Para executar os microsserviços, você precisará ter o [Node.js](https://nodejs.org/) instalado.

### 1. Instalar as dependências
Navegue para cada pasta e instale as dependências executando:
```bash
# Instalar dependências no catalogo-service
cd catalogo-service
npm install
cd ..

# Instalar dependências no usuarios-service
cd usuarios-service
npm install
cd ..

# Instalar dependências no biblioteca-service
cd biblioteca-service
npm install
cd ..
```

### 2. Iniciar os Serviços
Você deve abrir 3 terminais separados e iniciar cada serviço:

*   **Terminal 1 (catalogo-service):**
    ```bash
    cd catalogo-service
    npm start
    ```
*   **Terminal 2 (usuarios-service):**
    ```bash
    cd usuarios-service
    npm start
    ```
*   **Terminal 3 (biblioteca-service):**
    ```bash
    cd biblioteca-service
    npm start
    ```

---

## 📡 Endpoints e Exemplos de Uso

Você pode testar as requisições importando o arquivo `gameteca_collection.postman_collection.json` no Postman/Insomnia, ou usar os comandos `curl` abaixo:

### 1. Catalogo Service (Porta 3001)

*   **Listar todos os jogos:**
    ```bash
    curl -X GET http://localhost:3001/jogos
    ```
*   **Obter jogo por ID:**
    ```bash
    curl -X GET http://localhost:3001/jogos/1
    ```
*   **Cadastrar novo jogo:**
    ```bash
    curl -X POST http://localhost:3001/jogos \
      -H "Content-Type: application/json" \
      -d '{"titulo": "Hollow Knight Silksong", "plataforma": "PC", "genero": "Metroidvania"}'
    ```
*   **Excluir jogo por ID:**
    ```bash
    curl -X DELETE http://localhost:3001/jogos/4
    ```

### 2. Usuarios Service (Porta 3002)

*   **Listar todos os usuários:**
    ```bash
    curl -X GET http://localhost:3002/usuarios
    ```
*   **Obter usuário por ID:**
    ```bash
    curl -X GET http://localhost:3002/usuarios/1
    ```
*   **Cadastrar novo usuário:**
    ```bash
    curl -X POST http://localhost:3002/usuarios \
      -H "Content-Type: application/json" \
      -d '{"nome": "Julia", "email": "julia@email.com"}'
    ```

### 3. Biblioteca Service (Porta 3000)

*   **Obter biblioteca do usuário (composição de dados completa):**
    ```bash
    curl -X GET http://localhost:3000/biblioteca/1
    ```
*   **Adicionar jogo à biblioteca:**
    ```bash
    curl -X POST http://localhost:3000/biblioteca \
      -H "Content-Type: application/json" \
      -d '{"usuarioId": 1, "jogoId": 3}'
    ```

---

## 🧠 Reflexão sobre a Abordagem de Microsserviços

**O que acontece com a biblioteca se o catalogo-service estiver fora do ar? E se for o usuarios-service?**
Se o `catalogo-service` estiver fora do ar, o `biblioteca-service` não consegue buscar os detalhes dos jogos vinculados aos usuários. Com a implementação do tratamento de erros (Bônus 1), a API detectará a queda da conexão e responderá de forma limpa com o status `503 Service Unavailable`, informando que o serviço de catálogo está indisponível. Da mesma forma, se o `usuarios-service` estiver offline, o `biblioteca-service` não conseguirá validar o usuário e também responderá com `503 Service Unavailable`. Em uma arquitetura síncrona sem mecanismos de cache ou resiliência adicionais (como disjuntores/circuit breakers ou filas de mensagens), a queda de um serviço dependente interrompe o funcionamento correto do fluxo composto.

**Quais são as vantagens dessa separação em comparação a um servidor único (monolito) que faria tudo?**
A principal vantagem é o desacoplamento e a especialização dos serviços. Cada microsserviço cuida apenas de sua regra de negócio e pode ser desenvolvido, testado, implantado e escalado de forma independente. Por exemplo, se o `catalogo-service` receber um fluxo massivo de acessos por novos jogos, podemos escalar horizontalmente apenas ele, sem precisar duplicar recursos para a gerência de usuários. Além disso, falhas pontuais são isoladas: um erro fatal ou vazamento de memória no cadastro de novos usuários não interrompe a busca de jogos no catálogo. Permite também que diferentes times trabalhem em tecnologias diferentes mais adequadas para cada problema.

**Que problemas novos surgem ao trabalhar com microsserviços que não existiam no monolito?**
Surgem problemas de complexidade operacional e de rede. Enquanto no monolito as consultas ocorrem em memória ou via JOINs eficientes no banco de dados, nos microsserviços precisamos fazer chamadas via rede HTTP, o que introduz maior latência, risco de falhas de comunicação e a necessidade de lidar com consistência eventual. O monitoramento também se torna desafiador, necessitando de ferramentas de rastreamento distribuído para entender o fluxo de uma requisição. Por fim, há uma complexidade maior no gerenciamento de transações que afetam múltiplos serviços e na manutenção de múltiplos repositórios e ambientes de execução local.
