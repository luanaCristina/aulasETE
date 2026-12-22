# Planejamento curricular 2027 - demais componentes

## Finalidade e fontes

Este documento organiza os componentes do Currículo da Educação Profissional de Pernambuco que ainda não tinham um planejamento novo dedicado, usando como referência o quadro curricular do PDF oficial e os conteúdos já desenvolvidos nos READMEs das disciplinas. Os cronogramas existentes permanecem preservados.

- **Ano de referência:** 2027.
- **Fonte de carga:** quadro de Desenvolvimento de Sistemas no PDF `ETE/ementa da Educação Profissional.pdf`.
- **Fonte de conteúdos:** ementas e cronogramas dos READMEs dos componentes em `ETE/`.
- **Regra de contagem:** aulas presenciais são distribuídas conforme a quantidade semanal e a carga presencial da ementa; atividades EAD e complementares aparecem à parte e não são contadas como encontros presenciais.
- **Aplicação:** o calendário institucional deste documento vale para todos os componentes, inclusive os planos já existentes de Lógica, Desktop, Engenharia de Software e Web.

> A tabela oficial diferencia carga presencial, EAD e complementar. Para Projeto Integrador, Eletiva e Atividades Complementares, conservar a classificação da ementa ao lançar frequência e carga no sistema.

## Calendário institucional comum

| Período de 2027 | Destinação | Orientação para todas as disciplinas |
| --- | --- | --- |
| Até a 1ª semana de dezembro | Conclusão do conteúdo e preparação | Finalizar unidades, portfólios, relatórios, protótipos e ensaios. Não deixar conteúdo essencial para depois da apresentação. |
| 2ª semana de dezembro | Apresentações de projeto | Reservar a semana para apresentação e demonstração dos projetos de todas as disciplinas. Componentes sem projeto de software apresentam o produto, portfólio ou evidência prática correspondente à sua ementa. |
| Penúltima semana de dezembro | Conselho de classe, notas e SIEPE | Realizar conselho, consolidação de resultados, lançamento de notas e fechamento do SIEPE. Não planejar conteúdo novo. |
| Última semana de dezembro | Recuperação e avaliação final | Aplicar recuperação e avaliação final conforme regimento, registrar resultados e encerrar pendências. Não planejar conteúdo novo. |

A semana de apresentação é parte da avaliação do componente quando houver evidência de aprendizagem. Conselho, lançamento/fechamento do SIEPE, recuperação e avaliação final são marcos institucionais de encerramento; não devem ser usados para reduzir a carga de conteúdo prevista na ementa. As datas exatas devem ser confirmadas no calendário escolar da ETE.

## Módulo 1

### Administração de Bancos de Dados - 80h presenciais

**Justificativa:** desenvolver a capacidade de modelar e administrar dados relacionais que sustentam sistemas de informação.

**Objetivos e competências:** reconhecer SGBDs; elaborar modelos conceitual, lógico e físico; normalizar tabelas; criar estruturas e executar operações SQL; justificar integridade e organização dos dados.

| Bimestre | Aulas de referência | Conteúdos/eixos | Práticas e avaliação |
| --- | ---: | --- | --- |
| 1º | 1-20 | Fundamentos de bancos de dados, SGBD, entidades, atributos, relacionamentos e DER | Laboratório de PostgreSQL/pgAdmin e modelo conceitual; avaliar leitura do problema e consistência do DER. |
| 2º | 21-40 | Modelo lógico, chaves, cardinalidade e normalização 1FN-3FN | Converter DER em tabelas; revisar modelo entre pares; avaliar integridade e justificativa de normalização. |
| 3º | 41-60 | Modelo físico, DDL, tipos, constraints e alterações de schema | Scripts CREATE/ALTER/DROP em banco de prática; avaliar scripts executáveis e uso de chaves. |
| 4º | 61-80 | DML, SELECT, filtros, joins, revisão e aplicação integrada | Consultas e CRUD de um domínio real; apresentar modelo e consultas na 2ª semana de dezembro; prova/prática conforme o calendário. |

**Metodologia:** exposição dialogada, modelagem no quadro, prática individual no pgAdmin, desafios SQL e revisão colaborativa. **Avaliação:** exercícios, scripts, modelos, consultas, projeto aplicado, apresentação e recuperação quando prevista.

### Design Centrado no Usuário - 40h presenciais

**Justificativa:** orientar decisões de produto por necessidades observáveis dos usuários e reduzir soluções baseadas apenas em suposições.

**Objetivos/competências:** planejar pesquisas; sintetizar achados; criar personas, cenários e jornadas; organizar informação; prototipar e testar interfaces; aplicar acessibilidade.

| Bimestre | Aulas de referência | Conteúdos/eixos | Práticas e avaliação |
| --- | ---: | --- | --- |
| 1º | 1-10 | UX/UI, pesquisa, entrevista e análise de dados | Roteiro e pesquisa com usuários; avaliar qualidade das perguntas e evidências. |
| 2º | 11-20 | Personas, cenários, histórias e jornada do usuário | Persona baseada em dados e mapa de jornada; avaliação por rastreabilidade aos achados. |
| 3º | 21-30 | Arquitetura da informação, sitemap e wireframes | Fluxo de navegação e protótipo de baixa fidelidade; revisão por pares. |
| 4º | 31-40 | Protótipo navegável, usabilidade e acessibilidade | Teste com usuários, iteração e apresentação do protótipo na 2ª semana de dezembro. |

**Metodologia:** pesquisa de campo orientada, FigJam/Figma, prototipação rápida, teste de usabilidade e reflexão. **Avaliação:** artefatos, participação, relatório de teste, protótipo e apresentação.

### Design Thinking - 40h presenciais

**Justificativa:** desenvolver resolução colaborativa de problemas por empatia, definição, ideação, prototipagem e teste.

**Objetivos/competências:** observar necessidades; mapear stakeholders; definir POV/HMW; idear e priorizar; prototipar; testar e comunicar uma solução.

| Bimestre | Aulas de referência | Conteúdos/eixos | Práticas e avaliação |
| --- | ---: | --- | --- |
| 1º | 1-10 | Pilares, empatia, entrevistas, observação e mapa de empatia | Pesquisa de problema real; avaliar evidências, escuta e síntese. |
| 2º | 11-20 | Definição do problema, persona, POV e HMW | Declaração de desafio e critérios; avaliação de foco e relação com a pesquisa. |
| 3º | 21-30 | Ideação, brainstorming, SCAMPER, priorização e storytelling | Banco de ideias priorizadas e narrativa da solução; avaliação da colaboração e justificativas. |
| 4º | 31-40 | Protótipo, teste, iteração e pitch | Teste com usuários, registro de feedback e apresentação de solução na 2ª semana de dezembro. |

**Metodologia:** PBL, dinâmicas colaborativas, post-its, Miro/Figma e validação com usuários. **Avaliação:** diário de processo, protótipo, evidências de teste e pitch.

### Projeto Integrador I - 80h totais (40h presenciais + 40h EAD)

**Justificativa:** integrar Lógica, Banco de Dados e Python Desktop em uma aplicação que resolva um problema contextualizado.

**Objetivos/competências:** formar equipe; levantar requisitos; modelar dados; implementar CRUD em Python/Tkinter; testar, documentar e demonstrar o sistema.

| Bimestre | Aulas presenciais de referência | Conteúdos/eixos | Práticas e avaliação |
| --- | ---: | --- | --- |
| 1º | 1-10 | Equipe, problema, público, requisitos e backlog | Termo de abertura, histórias de usuário e backlog priorizado. |
| 2º | 11-20 | DER, normalização, scripts e estrutura da aplicação | Modelo de dados e scripts executáveis; revisão de requisitos. |
| 3º | 21-30 | Camadas Python, repositório, serviços e interface Tkinter | Incremento funcional de CRUD, testes manuais e revisão por sprint. |
| 4º | 31-40 | Integração, correção, documentação e apresentação | Congelar escopo, ensaiar e apresentar na 2ª semana de dezembro. |

**EAD:** registrar orientações, pesquisa, documentação e trabalho assíncrono em horas separadas das aulas presenciais, conforme o quadro oficial. **Avaliação:** entregas incrementais, contribuição individual, funcionamento, documentação, apresentação e recuperação.

### Habilidades Socioemocionais e Comportamento Empreendedor - 40h presenciais

**Justificativa:** apoiar permanência, colaboração e iniciativa empreendedora durante a formação técnica.

**Objetivos/competências:** praticar comunicação, escuta, autorregulação, trabalho em equipe, resolução de conflitos, criatividade, iniciativa e responsabilidade.

| Bimestre | Conteúdos/eixos | Práticas e avaliação |
| --- | --- | --- |
| 1º | Autoconhecimento, valores, forças e metas | Mapa de competências e metas individuais. |
| 2º | Comunicação, escuta ativa, colaboração e feedback | Dinâmicas em equipe e registro de feedback. |
| 3º | Criatividade, iniciativa, mentalidade empreendedora e proposta de valor | Desafio de oportunidade local e pitch curto. |
| 4º | Resiliência, ética, planejamento e reflexão de percurso | Portfólio reflexivo e apresentação de evidências na 2ª semana de dezembro. |

**Metodologia:** oficinas, estudos de caso, simulações, autoavaliação e projetos colaborativos. **Avaliação:** participação, portfólio, metas revisadas, colaboração e reflexão; evitar avaliação de traços pessoais ou exposição indevida.

### Atividades Complementares I - 80h complementares

**Objetivo:** reconhecer experiências formativas complementares relacionadas ao curso.

**Plano de evidências por bimestre:** 1º pesquisa orientada e registro; 2º oficina, palestra ou visita técnica; 3º atividade de extensão ou produção técnica; 4º organização do portfólio e apresentação das evidências na 2ª semana de dezembro. A coordenação valida previamente atividades aceitas, carga horária, comprovantes e critérios. As horas são registradas como complementares, não como aulas presenciais.

## Módulo 2

### Cultura do Mundo Digital - 40h presenciais

**Justificativa:** formar participação crítica, ética e segura na cultura digital.

**Objetivos/competências:** analisar evolução da Web; reconhecer impactos sociais; avaliar desinformação e algoritmos; adotar conduta ética; identificar riscos e oportunidades profissionais.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Web 1.0, 2.0, 3.0, IA e história digital | Linha do tempo crítica. |
| 2º | 11-20 | Inclusão, trabalho, economia de plataformas e saúde digital | Debate fundamentado e análise de caso. |
| 3º | 21-30 | Fake news, algoritmos, bolhas, cyberbullying e privacidade | Verificação de informação e protocolo de cidadania digital. |
| 4º | 31-40 | Segurança cotidiana, profissões digitais e síntese | Produção crítica e apresentação na 2ª semana de dezembro. |

**Metodologia:** debates regrados, análise de casos, pesquisa de fontes, produção textual e audiovisual. **Avaliação:** participação fundamentada, checagem de fontes, produção e apresentação.

### Edição de Imagens - 40h presenciais

**Justificativa:** desenvolver produção e edição de imagens para comunicação visual e interfaces.

**Objetivos/competências:** escolher formatos; compreender resolução, cor e compressão; editar em camadas; tratar fotografias; exportar assets para diferentes usos.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Pixel, raster/vetor, formatos, resolução e modelos de cor | Comparativo de exportação. |
| 2º | 11-20 | GIMP, interface, camadas, seleção, transformação e texto | Composição em camadas. |
| 3º | 21-30 | Ajustes, correção, retoque, máscaras e fotomontagem | Projeto de tratamento com arquivo editável. |
| 4º | 31-40 | Composição para Web, otimização e revisão | Kit visual/exportações e apresentação na 2ª semana de dezembro. |

**Metodologia:** demonstração, laboratório GIMP, exercícios técnicos e crítica construtiva. **Avaliação:** arquivos editáveis, versões exportadas, critérios técnicos e projeto final.

### Ilustração Vetorial - 40h presenciais

**Justificativa:** preparar produção de ilustrações e assets escaláveis para interfaces e identidade visual.

**Objetivos/competências:** distinguir vetor e raster; usar SVG/Inkscape; editar paths e curvas Bézier; aplicar cor e tipografia; exportar assets acessíveis.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Vetores, raster, SVG, interface do Inkscape e formas | Exercícios de formas e exportação. |
| 2º | 11-20 | Paths, nós, Bézier, cores, gradientes e composição | Ilustração vetorial editável. |
| 3º | 21-30 | Tipografia, logotipo, grid e sistema de ícones | Identidade/ícones com consistência. |
| 4º | 31-40 | Aplicação em interface, acessibilidade e exportação | Kit SVG otimizado e apresentação na 2ª semana de dezembro. |

**Metodologia:** demonstração no Inkscape, prática guiada, desafios de desenho e crítica entre pares. **Avaliação:** processo, arquivo-fonte, exportação e projeto final.

### Projeto de Vida - 40h presenciais

**Justificativa:** apoiar autoconhecimento e planejamento pessoal/profissional relacionado às possibilidades da área de tecnologia.

**Objetivos/competências:** mapear valores e competências; pesquisar carreiras; definir metas; desenvolver comunicação; elaborar currículo, perfil profissional e plano de ação.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Autoconhecimento, valores, propósito e análise SWOT pessoal | Mapa reflexivo individual. |
| 2º | 11-20 | Carreiras em TI, trilhas, mercado e pesquisa de oportunidades | Mapa de carreira com fontes. |
| 3º | 21-30 | Metas SMART, gestão do tempo, comunicação e networking | Plano de desenvolvimento e simulação profissional. |
| 4º | 31-40 | LinkedIn, currículo, GitHub/portfólio e plano de vida | Apresentação do plano na 2ª semana de dezembro. |

**Metodologia:** reflexão individual, pesquisa, simulações, oficinas e feedback. **Avaliação:** portfólio, metas revisáveis e apresentação; preservar confidencialidade de relatos pessoais.

### Projeto Integrador II - 80h totais (40h presenciais + 40h EAD)

**Justificativa:** aprofundar o ciclo de desenvolvimento e a colaboração Scrum em um produto funcional.

**Objetivos/competências:** priorizar backlog; modelar solução; desenvolver incremento; testar, documentar, revisar e apresentar produto em equipe.

| Bimestre | Aulas presenciais de referência | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Setup, equipes, problema, requisitos e UML | Backlog, requisitos e diagramas. |
| 2º | 11-20 | Sprints de dados e lógica de negócio | Banco, repositório/serviços e revisão de sprint. |
| 3º | 21-30 | Interface, integração, testes e documentação | Incremento integrado e testes documentados. |
| 4º | 31-40 | Estabilização, revisão final e demonstração | Demo do projeto na 2ª semana de dezembro. |

**EAD:** distribuir pesquisa, documentação e tarefas assíncronas com carga lançada separadamente conforme a ementa. **Avaliação:** entregas de sprint, contribuição individual, qualidade, demonstração e recuperação.

### Eletiva I - 80h totais

A ementa específica deve ser aprovada e comunicada pela escola antes do início do componente. Até essa definição, usar esta estrutura sem fixar conteúdo disciplinar: 1º bimestre diagnóstico e escolha do desafio; 2º pesquisa e fundamentos definidos pelo docente; 3º prática orientada e produção; 4º finalização e apresentação na 2ª semana de dezembro. Registrar objetivos, frequência, critérios e horas somente após a aprovação da ementa da eletiva.

### Atividades Complementares II - 80h complementares

Organizar e validar: 1º participação formativa; 2º oficina/visita/palestra; 3º extensão ou produção autoral; 4º portfólio, comprovação e mostra na 2ª semana de dezembro. A coordenação aprova previamente atividades, comprovantes e equivalência horária. Não contabilizar como aulas presenciais.

## Módulo 3

### Programação em Novas Tecnologias (Mobile) - 160h presenciais

**Justificativa:** capacitar para projetar, implementar, testar e demonstrar aplicações Android, integrando interface, lógica e persistência.

**Objetivos/competências:** configurar Android Studio; programar em Kotlin; criar interfaces; gerir ciclo de vida e navegação; persistir dados; integrar Firebase e testar em emulador/dispositivo.

| Bimestre | Aulas de referência | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-40 | Android, Kotlin inicial, ambiente, projeto, Activity e ciclo de vida | Aplicação inicial e exercícios Kotlin. |
| 2º | 41-80 | Layouts XML, componentes, eventos, intents e navegação | Aplicativo com múltiplas telas. |
| 3º | 81-120 | Listas, persistência local, SQLite/Room e integração Firebase inicial | CRUD local/remoto e testes. |
| 4º | 121-160 | Autenticação, integração, testes, acabamento e distribuição | App demonstrável e apresentação na 2ª semana de dezembro. |

**Metodologia:** aulas demonstrativas, laboratório Android Studio, programação em pares e projeto incremental. **Avaliação:** checkpoints de código, funcionalidades, testes, documentação, apresentação e recuperação.

### Design de Interfaces Mobile - 40h presenciais

**Justificativa:** criar interfaces móveis utilizáveis, acessíveis e adequadas às convenções de plataforma.

**Objetivos/competências:** aplicar Material Design e HIG; projetar touch targets e navegação; usar Auto Layout/components; prototipar; testar acessibilidade e fazer handoff.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | UI mobile, densidade, guidelines, thumb zone e gestos | Análise comparativa de apps. |
| 2º | 11-20 | Figma, frames, Auto Layout, componentes e tokens | Biblioteca de componentes. |
| 3º | 21-30 | Wireframes, fluxos, prototipação e microinterações | Protótipo interativo. |
| 4º | 31-40 | Acessibilidade, teste, handoff e refinamento | Handoff e apresentação na 2ª semana de dezembro. |

**Metodologia:** análise de interfaces, exercícios Figma, prototipação e teste em smartphone. **Avaliação:** arquivo de design, fluxo, checklist de acessibilidade e apresentação.

### Administração de Bancos de Dados (Cloud) - 80h presenciais

**Justificativa:** desenvolver capacidade de modelar, proteger e operar dados em serviços cloud.

**Objetivos/competências:** comparar on-premise e cloud; configurar Firebase; modelar Firestore/Realtime Database; definir autenticação e regras; integrar aplicações; planejar backup e recuperação.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-20 | Cloud, modelos IaaS/PaaS/SaaS/DBaaS, custos, migração e papel do DBA | Comparativo de arquitetura/custo. |
| 2º | 21-40 | Firebase, Firestore, Realtime Database e modelagem NoSQL | Modelo documental e consultas. |
| 3º | 41-60 | Authentication, IAM, regras, Storage e integração mobile | Aplicação com acesso e regras verificáveis. |
| 4º | 61-80 | Cloud Functions, backup, recuperação, auditoria e projeto integrado | Plano de backup e demo na 2ª semana de dezembro. |

**Metodologia:** laboratório no console Firebase/Google Cloud, estudo de custos, modelagem e integração orientada. **Avaliação:** configuração, regras, integração, documentação, projeto e recuperação.

### Ética e Segurança da Informação - 40h presenciais

**Justificativa:** formar profissionais capazes de proteger dados e sistemas e agir com responsabilidade ética e legal.

**Objetivos/competências:** aplicar CIA Triad; reconhecer ameaças; explicar criptografia e protocolos; planejar backup e riscos; relacionar LGPD e práticas de desenvolvimento; analisar casos de forma defensiva.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Ética digital, CIA, ameaças e engenharia social | Análise defensiva de casos e quiz. |
| 2º | 11-20 | Criptografia conceitual, TLS, firewall, backup e gestão de risco | Modelo de risco e plano de backup. |
| 3º | 21-30 | LGPD, privacidade, consentimento e responsabilidade profissional | Avaliação de impacto simplificada. |
| 4º | 31-40 | OWASP Top 10 em nível conceitual, auditoria autorizada e resposta a incidentes | Plano de proteção e apresentação na 2ª semana de dezembro. |

**Metodologia:** estudos de caso, exercícios de proteção em ambiente controlado, debates e análise documental. **Avaliação:** quizzes, plano de segurança, análise ética e apresentação. Atividades práticas devem ocorrer apenas em sistemas próprios ou autorizados.

### Empreendedorismo e Inovação - 40h presenciais

**Justificativa:** desenvolver a capacidade de identificar problemas, validar oportunidades e comunicar propostas responsáveis e viáveis.

**Objetivos/competências:** reconhecer necessidades; formular proposta de valor; analisar público e concorrência; testar hipóteses; estimar recursos; comunicar pitch e plano inicial.

| Bimestre | Aulas | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Empreendedorismo, inovação, problemas e oportunidades locais | Mapa de problemas e evidências. |
| 2º | 11-20 | Público, persona, proposta de valor e modelo de negócio inicial | Canvas e hipótese testável. |
| 3º | 21-30 | MVP, protótipo, validação, custos e sustentabilidade | Teste de hipótese e revisão da proposta. |
| 4º | 31-40 | Plano de ação, comunicação, pitch e feedback | Apresentação na 2ª semana de dezembro. |

**Metodologia:** PBL, entrevistas, prototipação rápida, análise de casos e pitch. **Avaliação:** evidências de validação, canvas, plano e apresentação.

### Projeto Integrador III - 80h totais (40h presenciais + 40h EAD)

**Justificativa:** consolidar competências do curso em um capstone com produto funcional, documentação e demonstração pública.

**Objetivos/competências:** planejar sprints; integrar mobile, cloud, design e segurança; testar; documentar; avaliar colaboração; apresentar e defender decisões.

| Bimestre | Aulas presenciais de referência | Conteúdos/eixos | Evidência avaliativa |
| --- | ---: | --- | --- |
| 1º | 1-10 | Equipes, problema, pesquisa, requisitos e arquitetura | Backlog, escopo e arquitetura. |
| 2º | 11-20 | Sprint de design, dados e estrutura mobile | Protótipo, modelo cloud e incremento inicial. |
| 3º | 21-30 | Integração, segurança, testes e refinamento | Versão beta, testes e documentação técnica. |
| 4º | 31-40 | Estabilização, ensaio, demo e defesa | Apresentação do capstone na 2ª semana de dezembro. |

**EAD:** distribuir pesquisa, documentação e tarefas assíncronas, registrando as horas separadamente da carga presencial. **Avaliação:** evidências por sprint, produto, segurança, testes, documentação, apresentação e recuperação.

### Eletiva II - 80h totais

A coordenação e o docente devem divulgar a ementa específica antes do início do componente. Estrutura provisória: 1º diagnóstico e planejamento; 2º fundamentos da eletiva aprovada; 3º prática orientada e produto; 4º finalização e apresentação na 2ª semana de dezembro. A carga, o conteúdo e os critérios definitivos dependem da ementa aprovada; não atribuir horas ou objetivos não autorizados.

### Atividades Complementares III - 80h complementares

Organizar participação em eventos, oficinas, extensão, pesquisa ou produção técnica relacionada ao curso. Dividir evidências ao longo dos bimestres: plano individual; participação comprovada; produção/relato reflexivo; portfólio e mostra na 2ª semana de dezembro. A coordenação valida a carga e os comprovantes. Não contabilizar as horas como encontros presenciais.

## Índice dos planos aula-a-aula oficiais

Cada componente possui um arquivo dentro da pasta correspondente. Para componentes presenciais, uma linha equivale a uma hora-aula. EAD aparece como unidade assíncrona; Atividades Complementares são registros de horas, não aulas presenciais.

| Módulo | Componente | Carga do quadro curricular | Plano aula-a-aula |
| --- | --- | --- | --- |
| 1 | Programação em Novas Tecnologias (Desktop) | 80h presenciais | [Plano](programacao-python-desktop/aulas-curriculo-2027.md) |
| 1 | Lógica e Pensamento Computacional | 120h presenciais | [Plano](logica-pensamento-computacional/aulas-curriculo-2027.md) |
| 1 | Administração de Bancos de Dados | 80h presenciais | [Plano](administracao-bancos-de-dados/aulas-curriculo-2027.md) |
| 1 | Design Centrado no Usuário | 40h presenciais | [Plano](design-centrado-no-usuario/aulas-curriculo-2027.md) |
| 1 | Design Thinking | 40h presenciais | [Plano](design-thinking/aulas-curriculo-2027.md) |
| 1 | Projeto Integrador I | 40h presenciais + 40h EAD | [Plano](projeto-integrador-1/aulas-curriculo-2027.md) |
| 1 | Habilidades Socioemocionais e Comportamento Empreendedor | 80h EAD | [Plano](habilidades-socioemocionais-comportamento-empreendedor/aulas-curriculo-2027.md) |
| 1 | Atividades Complementares I | 80h complementares | [Plano de evidências](atividades-complementares-1/aulas-curriculo-2027.md) |
| 2 | Cultura do Mundo Digital | 40h presenciais | [Plano](cultura-mundo-digital/aulas-curriculo-2027.md) |
| 2 | Programação em Novas Tecnologias (Web) | 160h presenciais | [Plano](programacao-web-html-css/aulas-curriculo-2027.md) |
| 2 | Engenharia de Software | 40h presenciais | [Plano](engenharia-de-software/aulas-curriculo-2027-oficial.md) |
| 2 | Edição de Imagens | 40h presenciais | [Plano](edicao-de-imagens/aulas-curriculo-2027.md) |
| 2 | Ilustração Vetorial | 40h presenciais | [Plano](ilustracao-vetorial/aulas-curriculo-2027.md) |
| 2 | Projeto de Vida | 40h presenciais | [Plano](projeto-de-vida/aulas-curriculo-2027.md) |
| 2 | Projeto Integrador II | 40h presenciais + 40h EAD | [Plano](projeto-integrador-2/aulas-curriculo-2027.md) |
| 2 | Eletiva I | 80h EAD | [Plano flexível](eletiva-1/aulas-curriculo-2027.md) |
| 2 | Atividades Complementares II | 80h complementares | [Plano de evidências](atividades-complementares-2/aulas-curriculo-2027.md) |
| 3 | Programação em Novas Tecnologias (Mobile) | 160h presenciais | [Plano](programacao-mobile-android/aulas-curriculo-2027.md) |
| 3 | Design de Interfaces Mobile | 40h presenciais | [Plano](design-interfaces-mobile/aulas-curriculo-2027.md) |
| 3 | Administração de Bancos de Dados (Cloud) | 80h presenciais | [Plano](banco-dados-cloud/aulas-curriculo-2027.md) |
| 3 | Ética e Segurança da Informação | 40h presenciais | [Plano](etica-seguranca-informacao/aulas-curriculo-2027.md) |
| 3 | Empreendedorismo e Inovação | 40h presenciais | [Plano](empreendedorismo-inovacao/aulas-curriculo-2027.md) |
| 3 | Projeto Integrador III | 40h presenciais + 40h EAD | [Plano](projeto-integrador-3/aulas-curriculo-2027.md) |
| 3 | Eletiva II | 80h EAD | [Plano flexível](eletiva-2/aulas-curriculo-2027.md) |
| 3 | Atividades Complementares III | 80h complementares | [Plano de evidências](atividades-complementares-3/aulas-curriculo-2027.md) |

> **Conferência necessária:** o quadro do PDF informa totais de 1.200h presenciais, 360h EAD e 240h complementares, cuja soma é 1.800 h/a; o total impresso no rodapé aparece como 1.720 h/a. Os planos seguem as cargas das linhas individuais dos componentes. A coordenação deve confirmar o total geral antes do registro oficial.

## Procedimentos avaliativos comuns

- Avaliação diagnóstica no início de cada componente.
- Evidências formativas por bimestre: exercícios, artefatos, entregas parciais, participação e autoavaliação.
- Rubricas comunicadas antes das entregas e vinculadas às competências da ementa.
- Apresentação/produto final na 2ª semana de dezembro para todas as disciplinas.
- Registro tempestivo de resultados no SIEPE; conselho e fechamento na penúltima semana de dezembro.
- Recuperação e avaliação final na última semana de dezembro, conforme regimento escolar.
- Para EAD e Atividades Complementares, registrar carga e evidências em categorias próprias, sem convertê-las automaticamente em aulas presenciais.
