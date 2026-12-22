# Administração de Bancos de Dados - 80 aulas (currículo 2027)

**Carga oficial:** 80 aulas presenciais, 4 por semana. **Fonte:** currículo subsequente de Desenvolvimento de Sistemas, ementa do componente. Cada linha corresponde a uma hora-aula.

| Aula | Tema, objetivo e prática |
| ---: | --- |
| 1 | Banco de dados: conceito, finalidade e exemplos cotidianos. Mapear dados usados por um sistema escolar. |
| 2 | Evolução dos bancos de dados. Comparar arquivos, planilhas e SGBDs. |
| 3 | Tipos de banco: relacional, documento, grafo e chave-valor. Classificar cenários. |
| 4 | SGBD e arquitetura cliente-servidor. Desenhar o fluxo aplicação-banco. |
| 5 | PostgreSQL e pgAdmin: papéis e instalação. Conferir ambiente. |
| 6 | Primeiro acesso ao pgAdmin. Conectar ao servidor e explorar objetos. |
| 7 | Banco, schema, tabela, linha e coluna. Criar glossário técnico. |
| 8 | Domínio do problema e regras de negócio. Levantar dados de um cenário. |
| 9 | Entidades e ocorrências. Identificar entidades e exemplos. |
| 10 | Atributos e domínios. Definir atributos e tipos conceituais. |
| 11 | Chaves e identificadores. Propor identificadores estáveis. |
| 12 | Relacionamentos. Descrever relações entre entidades. |
| 13 | Cardinalidade 1:1 e 1:N. Modelar exemplos do cotidiano. |
| 14 | Cardinalidade N:N. Resolver relação com entidade associativa. |
| 15 | DER: notação e leitura. Interpretar diagramas prontos. |
| 16 | DER: primeira versão. Modelar um sistema de biblioteca. |
| 17 | Revisão do DER. Verificar regras, atributos e cardinalidades. |
| 18 | Ferramentas CASE. Criar diagrama digital no draw.io ou ferramenta disponível. |
| 19 | Avaliação prática: modelo conceitual. Entregar DER comentado. |
| 20 | Correção e revisão do modelo conceitual. Registrar decisões alteradas. |
| 21 | Modelo lógico relacional. Converter entidades em tabelas. |
| 22 | Atributos, domínios e tipos relacionais. Escolher tipos adequados. |
| 23 | Chave primária. Definir PKs e testar unicidade. |
| 24 | Chave estrangeira. Representar relações com FKs. |
| 25 | Restrições NOT NULL e UNIQUE. Aplicar regras de obrigatoriedade. |
| 26 | Restrições CHECK e DEFAULT. Implementar validações no schema. |
| 27 | Tabelas de associação. Converter relacionamento N:N. |
| 28 | Integridade referencial. Testar inserção e exclusão relacionadas. |
| 29 | Dependência funcional. Identificar dependências em conjuntos de dados. |
| 30 | Redundância e anomalias. Demonstrar anomalias de inclusão, alteração e exclusão. |
| 31 | Primeira Forma Normal. Separar atributos multivalorados. |
| 32 | Segunda Forma Normal. Remover dependências parciais. |
| 33 | Terceira Forma Normal. Remover dependências transitivas. |
| 34 | Normalização guiada. Normalizar uma planilha de exemplo. |
| 35 | Desnormalização: motivação e riscos. Comparar com modelo normalizado. |
| 36 | Revisão de modelo lógico. Conferir PK, FK, domínios e normalização. |
| 37 | Avaliação prática: DER para modelo lógico. Entregar tabelas e relações. |
| 38 | Correção da avaliação. Refatorar modelo e justificar decisões. |
| 39 | Modelo físico e schema. Preparar banco de laboratório. |
| 40 | SQL: estrutura de consulta e execução. Executar comandos no Query Tool. |
| 41 | CREATE DATABASE e CREATE SCHEMA. Criar ambiente isolado de prática. |
| 42 | CREATE TABLE e tipos SQL. Criar tabelas do modelo. |
| 43 | PK, FK e constraints no DDL. Declarar integridade no banco. |
| 44 | ALTER TABLE. Adicionar e modificar colunas com segurança. |
| 45 | DROP e impacto destrutivo. Avaliar dependências antes de remover objetos. |
| 46 | Dicionário de dados. Documentar campos, tipos e regras. |
| 47 | Dados de teste e INSERT simples. Popular tabelas de laboratório. |
| 48 | INSERT com múltiplos registros. Carregar conjunto coerente. |
| 49 | UPDATE com WHERE. Atualizar dados e conferir linhas afetadas. |
| 50 | DELETE com WHERE. Remover registros de teste com cautela. |
| 51 | SELECT e projeção de colunas. Consultar apenas dados necessários. |
| 52 | WHERE e operadores de comparação. Filtrar registros. |
| 53 | AND, OR e NOT. Compor filtros com precedência explícita. |
| 54 | BETWEEN, IN e LIKE. Aplicar filtros de intervalo e texto. |
| 55 | NULL e IS NULL. Consultar valores ausentes corretamente. |
| 56 | ORDER BY e LIMIT. Ordenar e limitar resultados. |
| 57 | DISTINCT e aliases. Melhorar leitura das consultas. |
| 58 | Funções de agregação. Calcular contagem, soma, média, mínimo e máximo. |
| 59 | GROUP BY. Agrupar indicadores por categoria. |
| 60 | HAVING. Filtrar grupos agregados. |
| 61 | Avaliação prática: DDL e DML. Criar schema e executar operações básicas. |
| 62 | Correção e revisão SQL. Explicar erros e corrigir consultas. |
| 63 | JOIN: conceito e chaves. Relacionar dados de duas tabelas. |
| 64 | INNER JOIN. Consultar registros relacionados existentes. |
| 65 | LEFT JOIN. Identificar registros sem correspondência. |
| 66 | RIGHT JOIN e equivalência. Reescrever consulta de modo legível. |
| 67 | JOIN de três tabelas. Produzir relatório integrado. |
| 68 | Self join. Relacionar registros da mesma entidade. |
| 69 | Subconsultas escalares. Usar resultado de uma consulta em outra. |
| 70 | Subconsultas com IN e EXISTS. Resolver buscas por relacionamento. |
| 71 | Views. Criar consulta reutilizável e documentar uso. |
| 72 | Índices: finalidade e custo. Identificar colunas candidatas. |
| 73 | Transações e propriedades ACID. Simular operação atômica. |
| 74 | COMMIT e ROLLBACK. Confirmar ou desfazer alterações de laboratório. |
| 75 | Backup lógico e restauração introdutória. Exportar e restaurar banco de teste. |
| 76 | Segurança básica: papéis e privilégios. Aplicar princípio do menor privilégio. |
| 77 | Projeto final: requisitos e DER. Escolher domínio e validar modelo. |
| 78 | Projeto final: DDL, dados e consultas. Criar banco funcional. |
| 79 | Projeto final: relatório, teste e documentação. Revisar resultados e preparar demonstração. |
| 80 | Apresentação do projeto e avaliação final. Demonstrar modelo, consultas e decisões técnicas. |

**Avaliação:** exercícios SQL, modelos, scripts, verificações práticas, projeto e apresentação. Conselho, lançamento/fechamento SIEPE e recuperação seguem as semanas institucionais de dezembro e não substituem as 80 aulas presenciais.
