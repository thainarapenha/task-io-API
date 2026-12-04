# organizeeAPI

API desenvolvida para o backend do Organizee, uma aplicação mobile voltada à organização de tarefas e responsabilidades compartilhadas entre moradores de uma mesma casa ou apartamento.

O projeto surgiu a partir de uma referência de UI/UX publicada no Behance, que serviu como ponto de partida para a concepção da interface. A partir dela, foram definidos e desenvolvidos fluxos próprios e regras de negócio adaptadas à proposta do produto.

A aplicação busca solucionar dificuldades comuns na convivência compartilhada, especialmente entre universitários que dividem moradia durante a graduação, oferecendo recursos para organizar tarefas domésticas, distribuir responsabilidades e acompanhar as atividades da casa.

Repositório Front-End: [Organizee](https://github.com/thainarapenha/organizee)

<div align="center">Node.js | TypeScript | Express | Prisma | PostgreSQL | Docker | JWT | bcrypt | Zod</div>

##  O que tem feito:

### Autenticação
- [x] Cadastro de usuários
- [x] Login com e-mail e senha
- [x] Hash de senha com bcrypt
- [x] Autenticação via JWT
- [x] Middleware de autenticação
- [x] Geração e validação de JWT para usuários autenticados
- [x] Consulta os dados do usuário autenticado (info na tela de perfil)

### Apartamentos
- [x] Criar apartamento
- [x] Associar automaticamente o criador ao apartamento como administrador
- [x] Gerar código de convite para entrada no apartamento
- [x] Entrar em um apartamento utilizando o código de convite
- [x] Consultar o apartamento do usuário autenticado
- [x] Listar membros do apartamento
- [x] Remover membros do apartamento
- [x] Restringir a remoção ao administrador
- [x] Impedir que o administrador remova a si mesmo
- [x] Transferir a administração para outro membro
- [x] Permitir que um membro saia voluntariamente do apartamento
- [x] Alterar o administrador anterior para membro após a transferência
- [x] Manter apenas um administrador por apartamento

### Tarefas
- [x] Criar tarefa
- [x] Listar tarefas atribuídas ao membro autenticado
- [x] Buscar tarefa por ID
- [x] Atualizar tarefa
- [x] Excluir tarefa
- [x] Concluir e reabrir tarefas
- [x] Preservar ocorrências concluídas após exclusão da tarefa
- [x] Associar tarefas a um apartamento
- [x] Definir responsável e criador da tarefa
- [x] Validar a associação dos membros ao mesmo apartamento
- [x] Preservar o histórico das tarefas após a remoção de um membro
- [x] Tratar ocorrências pendentes do membro removido como não realizadas
- [x] Remover a associação do responsável sem excluir a tarefa
- [x] Preservar o nome histórico do criador da tarefa
- [x] Criar e gerar ocorrências de tarefas com recorrência semanal
- [x] Consultar histórico de tarefas concluídas
- [x] Filtrar histórico por período
- [x] Filtrar histórico por responsável

##  O que falta com prioridade:
- [ ] Recuperação de senha
- [ ] Alteração de senha

##  O que falta sem prioridade:
- [ ] Login com Google
- [ ] Editar nome do Apto
- [ ] Notificações
- [ ] Testes automatizados
- [ ] Code Review das novas features
- [ ] Termos de uso e privacidade
- [ ] Tela de termos de uso e privacidade
- [ ] Atualizar documentação com novas features


## Endpoints


###  Autenticação
| Métodos |  Rotas          |  Descrição                                   |
| ------- | :-------------: | :------------------------------------------: |
| POST    |  /auth/register |   Cadastra um novo usuário                   |
| POST    |  /auth/login    |   Autentica o usuário e retorna um token JWT |

### Usuários
| Métodos |  Rotas          |  Descrição                                   |
| ------- | :-------------: | :------------------------------------------: |
| GET     |  /users/me      |   Consulta os dados do usuário autenticado   |
| PATCH   |  /users/me/password | Altera a senha do usuário autenticado      |

###  Apartamentos
| Métodos | Rotas                          | Descrição                                                              |
| ------- | :----------------------------: | :--------------------------------------------------------------------: |
| POST    |  /apartments                   | Cria um apartamento e associa o usuário autenticado como administrador |
| POST    |  /apartments/invite-code       | Gera um código para entrada no apartamento                             |
| POST    |  /apartments/join              | Associa o usuário a um apartamento utilizando o código                 |
| GET     |  /apartments/me                | Retorna os dados do apartamento do usuário autenticado                 |
| GET     |  /apartments/members           | Lista os membros do apartamento                                        |
| DELETE  |  /apartments/members/:memberId | Remove um membro do apartamento                                        |
| DELETE  |  /apartments/membership         | Permite que o usuário autenticado saia do apartamento                  |
| PATCH   |  /apartments/admin             | Transfere a administração para outro membro do apartamento             |

###  Tarefas
| Métodos | Rotas                          | Descrição                                                              |
| ------- | :----------------------------: | :--------------------------------------------------------------------: |
| POST    |  /tasks                        |   Cria uma nova tarefa no apto do usuário autenticado                  |
| GET     |  /tasks                        |   Lista as tarefas do apto do usuário                                  |
| GET     |  /tasks/:id                    |   Retorna os dados de uma tarefa específica por id                     |
| PATCH   |  /tasks/:id                    |   Atualiza os dados de uma tarefa existente                            |
| DELETE  |  /tasks/:id                    |   Exclui uma tarefa do apartamento do usuário                          |

### Histórico
| Métodos | Rotas                          | Descrição                                                              |
| ------- | :----------------------------: | :--------------------------------------------------------------------: |
| GET     |  /task-occurrences/history     |   Consulta o histórico de ocorrências concluídas                       |

As rotas de tarefas são protegidas por JWT.

O token deve ser enviado no header:

Authorization: Bearer SEU_TOKEN

## JSON

### POST /auth/register
```
{
  "name": "Seu Nome",
  "email": "seu_nome@teste.com",
  "password": "sua_senha"
}
```

### POST /auth/login
```
{
  "email": "seu_nome@teste.com",
  "password": "sua_senha"
}
```

### POST /apartments
```
{
  "name": "Apto 302"
}
```

### POST /apartments/join
```
{
  "inviteCode": "CODIGO_DO_APARTAMENTO"
}
```

### DELETE /apartments/members/memberId
Não exige corpo na requisição. O memberId é informado na URL e o token deve pertencer ao administrador do apartamento.

### PATCH /apartments/admin
Transfere a administração para outro membro do mesmo apartamento.
```
{
  "newAdminId": "bbbb2222-bbbb-bbbb-bbbb-bbbbbbbbbbbb"
}
```

### DELETE /apartments/membership
Não exige corpo ou parâmetros. O apartamento e a associação são identificados pelo usuário autenticado. Em caso de sucesso, retorna `204 No Content`.

### PATCH /users/me/password
```json
{
  "currentPassword": "senha_atual",
  "newPassword": "nova_senha"
}
```
Retorna `204 No Content` em caso de sucesso. A nova senha deve ter entre 8 caracteres e 72 bytes em UTF-8.

### POST /tasks
```
{
  "room": "kitchen",
  "description": "Lavar a louça",
  "scheduledDate": "2026-09-28",
  "recurrenceIntervalWeeks": null
}
```
Os valores aceitos para `room` são: `living_room`, `kitchen`, `bedroom`, `balcony`, `garage`, `bathroom`, `laundry_area`, `bills` e `other`.

### PATCH /tasks/:id
```
{
  "room": "bathroom",
  "description": "Limpar o banheiro",
  "recurrenceIntervalWeeks": 1
}
```

##  Instalando e Executando

Clonando o repositório:

```
https://github.com/thainarapenha/organizeeAPI.git
```

Entrar na pasta do projeto:

```
cd organizeeAPI
```

Instalando todos os pacotes:

```
npm install
```

Configure as variáveis de ambiente necessárias, incluindo a conexão com o PostgreSQL, conforme a configuração do projeto.

Aplicando as migrations do Prisma:
```
npx prisma migrate dev
```

Gerando o Prisma Client:
```
npx prisma generate
```

Rodando o projeto:

```
npm run dev
```

Para verificar a compilação:
```
npm run build
```

## Contato
Site: [thainarapenha.com](https://www.thainarapenha.com/)
LinkedIn: [Thainara Penha](https://www.linkedin.com/in/thainarapenha/)
