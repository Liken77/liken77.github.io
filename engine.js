import { profile, projects, roles } from './profile.js';
export const normal = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function evaluateRole(id, seniority) {
  const role=roles.find(item=>item.id===id);
  if(!role || !['internship','junior','mid','senior','freelance'].includes(seniority)) return null;
  const advanced=['mid','senior'].includes(seniority);
  const seniorityLabel={internship:'Estágio',junior:'Júnior',mid:'Pleno',senior:'Sênior',freelance:'Freelance'}[seniority];
  const primary=role.focus==='primary';
  const fit=advanced?'Em desenvolvimento para este nível':seniority==='freelance'?'Freelance sob avaliação de escopo':primary?'Área de atuação prioritária':'Em processo de treinamento';
  const conclusion=advanced?'Pedro está desenvolvendo competências para níveis de maior autonomia e responsabilidade. Seu foco atual é estágio e júnior; a senioridade desta vaga deve ser alinhada em entrevista.':seniority==='freelance'?'Pedro está aberto a projetos freelance. Escopo, complexidade, prazo e disponibilidade são alinhados diretamente.':primary?'Perfil direcionado a oportunidades de estágio e júnior, com conhecimentos aplicados e projetos que sustentam sua candidatura.':'Área complementar em desenvolvimento, com fundamentos e estudos relevantes para oportunidades de entrada. Pedro está aberto a conversar sobre requisitos e aprendizado.';
  return { ...role, seniorityLabel, fit, conclusion,
    gaps:[...role.gaps,...(advanced?['Consolidar autonomia técnica, experiência em produção e responsabilidades compatíveis com a função']:[])] };
}
export function filterProjects(category) { return category==='all'?projects:projects.filter(p=>p.category.includes(category)); }
export function moveToken(pos,dx,dy,w=7,h=5) {
  if (![pos?.x,pos?.y,dx,dy,w,h].every(Number.isInteger)||w<1||h<1) return null;
  if(pos.x<0||pos.x>=w||pos.y<0||pos.y>=h)return null;
  return {x:Math.max(0,Math.min(w-1,pos.x+dx)),y:Math.max(0,Math.min(h-1,pos.y+dy))};
}
export function simulatePayment(amount, method) {
  const raw=String(amount).trim().replace(',','.');
  const names={pix:['PixPayment','PIX confirmado'],card:['CardPayment','Cartão autorizado'],slip:['BankSlipPayment','Boleto gerado — pendente']};
  if(!/^\d+(?:\.\d{1,2})?$/.test(raw)||!Object.hasOwn(names,method)) return null;
  const cents=Math.round(Number(raw)*100);
  if(!Number.isSafeInteger(cents)||cents<1||cents>10000000)return null;
  return {cents,strategy:names[method][0],result:names[method][1],formatted:(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
}
export function calculateEnergy(watts, hours, qty) {
  if ([watts,hours,qty].some(v=>String(v).trim()===''))return null;
  const w=Number(watts),h=Number(hours),q=Number(qty);
  if(![w,h,q].every(Number.isFinite)||w<1||w>100000||h<0||h>24||q<1||q>10000||!Number.isInteger(q))return null;
  return {daily:w*h*q/1000,monthly:w*h*q*30/1000};
}
const facts = {
  summary:"Pedro Henrique Andrade (Liken) é estudante de ADS no IFRS Campus Erechim, no 5º semestre conforme currículo atualizado. Seu foco é desenvolvimento web e back-end Java. Está disponível para candidaturas de estágio e júnior, além de projetos freelance sob avaliação de escopo.",
  experience:"Pedro tem experiência profissional fora de TI: sete meses na La Bodega (2024–2025), com atendimento, organização e trabalho em equipe. Sua experiência técnica vem de estudos e projetos, não de um cargo profissional formal de desenvolvimento.",
  education:"Cursa Tecnologia em Análise e Desenvolvimento de Sistemas no IFRS Campus Erechim (5º semestre). Estudou Manutenção e Suporte em Informática no IFRS Campus Sertão (2021–2023, não concluído).",
  certifications:profile.certifications.map(c=>c.title+" — "+c.duration+" ("+c.date+")").join("; ")+". São registros do currículo; não alego validação direta pelo emissor.",
  opportunities:"Pedro está aberto a estágio e júnior, principalmente em desenvolvimento web, front-end, full stack e back-end Java. C++ integra sua formação técnica; dados, mobile, testes, suporte e jogos são áreas complementares em aprimoramento. Também avalia projetos freelance de escopo compatível.",
  contact:"E-mail profissional: "+profile.email+". LinkedIn: "+profile.linkedin+". GitHub: "+profile.github+". Na seção Contato, você pode enviar um e-mail pelo seu aplicativo, copiar o endereço ou baixar o currículo.",
  skills:"Prática demonstrada: Java, Spring Boot, Spring AI, REST, MySQL, SQL, PHP, JavaScript, HTML/CSS, Git, JUnit e Docker Compose. React, React Native, C++, Oracle, H2, Node.js e fundamentos de redes e segurança aparecem como conhecimentos de currículo, estudos ou formação acadêmica.",
  java:"Java é uma área de prática: FinVoice (Spring Boot, REST, Spring AI, JPA/MySQL) e OrderFlow (Java, Strategy, Facade, Singleton e JUnit). São projetos de estudo e prática, com evolução contínua em engenharia de software.",
  data:"Pedro tem prática em SQL, MySQL, modelagem relacional, constraints e consultas através da Biblioteca SQL, StockFlow e FinVoice. H2, Oracle e JPA/JDBC constam em seu currículo como conhecimentos.",
  frontend:"Desenvolvimento web é o foco prioritário: HTML, CSS, JavaScript e PHP em projetos, com prática de interfaces, CRUD e persistência. React e React Native fazem parte do aprimoramento técnico.",
  location:"Pedro estuda no IFRS Campus Erechim, no Rio Grande do Sul, e tem interesse em trabalho remoto. Para condições de trabalho presencial ou híbrido, confirme no LinkedIn.",
  english:"Não tenho um nível de inglês confirmado nas fontes consultadas.",
  ai:"FinVoice demonstra Spring AI, Tool Calling e fluxo por voz. O assistente deste portfólio usa uma base de conhecimento local, sem modelo generativo externo.",
  private:"Respondo apenas sobre informações profissionais publicadas neste portfólio. Não tenho acesso a informações privadas, credenciais ou documentos internos.",
  salary:"Condições de contratação, valores e disponibilidade precisam ser combinados diretamente com Pedro.",
  cplusplus:"C++ faz parte da formação técnica de Pedro, com estudos de lógica e programação. Ele pretende aprofundar a prática e publicar um projeto demonstrável; o portfólio atual não inclui código público específico de C++.",
  fallback:"Não encontrei essa informação na base profissional. Posso responder sobre formação, experiência, tecnologias, certificações, projetos e adequação a vagas. Para confirmar outros detalhes, fale diretamente com Pedro pela seção Contato."
};
const additionalFacts = [
  [/disponib|horario|carga horaria|inicio imediato|quando (pode|comeca)/,"Pedro está aberto a oportunidades, mas não há disponibilidade de horário, data de início ou carga horária confirmadas no dossiê. Confirme diretamente pelo e-mail profissional."],
  [/trabalho em equipe|soft skill|comunicacao|colaboracao/,"Pedro participou do Projeto Integrador Energy Guard em equipe, com documentação, análise e apresentação. Na La Bodega trabalhou com atendimento, organização e colaboração. São evidências de vivência em equipe, não comprovação de liderança técnica."],
  [/git(hub)? actions|\bgit\b|versionamento|ci\/cd|pipeline|junit|testes|docker|gradle|padroes? de projeto/,"Os projetos públicos demonstram Git, testes JUnit, Gradle, documentação de CI e Docker Compose. OrderFlow explora Strategy, Facade e Singleton; FinVoice usa testes e integrações; StockFlow tem validação e ambiente local. Não há experiência de produção confirmada."],
  [/linux|redes|seguranca|arquitetura de computadores|sistemas operacionais|engenharia de software|uml/,"Linux, redes, segurança, arquitetura, sistemas operacionais, UML e engenharia de software fazem parte dos conhecimentos acadêmicos ou do currículo. Não há evidência suficiente para declarar especialização profissional nessas áreas."],
  [/node(\.js)?|\breact\b|expo|asyncstorage|mobile/,"React, React Native, Expo, AsyncStorage e Node.js constam no repertório de estudos e formação. Destiny RPG documenta a proposta mobile com integração REST e histórico; o código final não foi validado publicamente."],
  [/privacidade|dados pessoais|como funciona (o )?assistente|ia generativa/,"Este assistente consulta regras e dados profissionais locais. Não usa uma IA generativa, não transmite perguntas e não acessa dados internos. O portfólio não exige cadastro ou login."],
  [/pontos? fortes|diferenciais?|area mais forte|melhor area|maior experiencia|foco principal|por que contratar|por que (ele|pedro)/,"O diferencial demonstrável é a combinação de fundamentos em software, prática em Java/web/dados, testes e um projeto autoral de produto. Também há estudos de caso e laboratórios interativos. Seu foco é contribuir em desenvolvimento web e back-end Java em oportunidades de estágio e júnior, com evolução técnica contínua."],
];
const techUnverified=/\b(python|rust|golang|kotlin|cobol|swift|angular|aws|azure|kubernetes|terraform|scala|ruby|graphql|flutter)\b|\bc#(?!\w)|\.net/;
const projectRules=[[/cronicas|umbral|tabletop|rpg de mesa/, "umbral"],[/finvoice/, "finvoice"],[/orderflow/, "orderflow"],[/stockflow|estoque/, "stockflow"],[/biblioteca/, "library"],[/energy guard|consumo de energia/, "energy"],[/destiny/, "destiny"],[/rabbit jumper|fio partido|gdevelop/, "rabbit"]];
function projectAnswer(id,q){
  const p=projects.find(x=>x.id===id);
  const lines=[p.title+": "+p.summary];
  if(/arquitetura|stack|tecnologia|linguagem|como funciona/.test(q))lines.push("Tecnologias e estrutura: "+p.stack.join(", ")+". Fluxo: "+p.architecture.join(" → ")+".");
  else if(/planejad|roadmap|evolucao|futuro|falta/.test(q))lines.push("Próximos passos: "+p.future.join("; ")+".");
  else if(/funcionalidade|implementad|entreg|recurso|o que faz|o que tem/.test(q))lines.push("Escopo documentado: "+p.features.join("; ")+".");
  else if(/repositorio|codigo|github|link|publico/.test(q))lines.push(p.links.length?"Evidência pública: "+p.links[0].label+" — "+p.links[0].url+".":"Código privado; consulte o estudo de caso do portfólio.");
  else lines.push(p.detail);
  return [...lines,p.evidence].join(" ");
}
export function answerQuestion(raw) {
  const q=normal(raw).slice(0,500);
  if(!q)return "Escreva uma pergunta sobre o perfil profissional.";
  if(/\b(cpf|rg|senha|segredo|credencial|telefone|whatsapp|endereco residencial|familia|chave da api|token de acesso)\b/.test(q))return facts.private;
  if(/\b(senior|pleno|tech lead|especialista)\b/.test(q)&&/vaga|experiencia|nivel|serve|contrat|\bjava\b|backend|frontend|\bele\b|\bpedro\b|\besta\b/.test(q))return "Pedro está em desenvolvimento para níveis pleno e sênior. Seu foco atual é estágio e júnior; responsabilidades e autonomia para posições mais avançadas devem ser alinhadas em entrevista. "+(/\bjava\b/.test(q)?facts.java:/c\+\+/.test(q)?facts.cplusplus:facts.opportunities);
  if(techUnverified.test(q)&&/domina|sabe|conhec|vaga|experiencia|trabalh|habil|tecnolog|usa|tem|programa/.test(q))return "Essa tecnologia não tem evidência suficiente no dossiê para afirmar domínio. "+facts.skills;
  if(/\b(oi|ola|opa|bom dia|boa tarde|boa noite)\b/.test(q)&&q.length<25)return "Olá! Pergunte sobre projetos, tecnologias, formação, certificados ou vagas.";
  const hit=projectRules.find(([pattern])=>pattern.test(q));if(hit)return projectAnswer(hit[1],q);
  const requestedRole = /c\+\+/.test(q)?'cpp':/\bjava\b|backend|back.end/.test(q)?'java':/mobile|react native/.test(q)?'mobile':/frontend|front.end|react\b|javascript|html|css/.test(q)?'frontend':/full.stack|php|\bweb\b/.test(q)?'fullstack':/sql|banco de dados/.test(q)?'data':/\bqa\b|testes/.test(q)?'qa':/suporte/.test(q)?'support':/jogos|game/.test(q)?'games':null;
  if(requestedRole && /vaga|junior|estagio|serve|freela/.test(q)){
    const level=/freela/.test(q)?'freelance':/estagio/.test(q)?'internship':'junior';
    const r=evaluateRole(requestedRole,level);
    return r.fit + '. ' + r.conclusion + ' Competências e prática: ' + r.basis.join('; ') + '. Desenvolvimento contínuo: ' + r.gaps.join('; ') + '.';
  }
  if(/experiencia|pratica/.test(q) && /\bjava\b|spring boot/.test(q))return facts.java+' '+facts.experience;
  if(/e[- ]?mail|correio|contato|linkedin|curriculo|\bcv\b|falar com/.test(q))return facts.contact;
  if(/\b(senior|pleno|tech lead|especialista)\b/.test(q))return "Pedro está em desenvolvimento para níveis pleno e sênior. "+facts.opportunities;
  const additional=additionalFacts.find(([pattern])=>pattern.test(q));
  if(additional)return additional[1];

  const rules=[
    [/certific|latinoware|santander|\bdio\b|\bcurso(s)? complementar/, "certifications"],
    [/salario|remuneracao|valor do freela|quanto (cobra|ganha)/, "salary"],[/ingles|english/, "english"],
    [/contato|linkedin|github|curriculo|\bcv\b|falar com/, "contact"],
    [/vaga|estagio|junior|freela|remoto|oportunidade|contratacao/, "opportunities"],
    [/experiencia|trabalhou|emprego|carreira|la bodega/, "experience"],
    [/faculdade|formacao|graduacao|semestre|ifrs|estuda/, "education"],
    [/projetos|portfolio|repositorios/, "projects"],
    [/c\+\+/, "cplusplus"],[/spring ai|chatbot|inteligencia artificial|tool calling/, "ai"],
    [/\bjava\b|spring boot|backend|back.end|poo|design pattern/, "java"],
    [/sql|mysql|oracle|banco de dados|modelagem/, "data"],[/frontend|front.end|mobile|react|html|css|javascript|php/, "frontend"],
    [/onde mora|cidade|localiz|presencial|hibrido/, "location"],[/habilidad|competencia|tecnologia|stack|linguagem|programa/, "skills"],
    [/quem e|sobre (ele|pedro)|resumo|perfil/, "summary"]
  ];
  const rule=rules.find(([pattern])=>pattern.test(q));
  if(rule?.[1]==="projects")return projects.map(p=>p.title+" — "+p.subtitle).join("; ")+". Consulte os estudos de caso no portfólio para ver os estados e evidências.";
  return facts[rule?.[1]]||facts.fallback;
}
