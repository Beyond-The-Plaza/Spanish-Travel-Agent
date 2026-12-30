1/* Conversation cards for meetups (conversation-cards.html), built from Book 1 (Modules 1–6):
   the same examples, scenes and speaking challenges as the lessons.

   band     — which level button deals the card: 'A1' (M1–M2) · 'A2' (M3–M5) · 'B1' (M6)
   kind     — 'talk': a question everyone answers · 'roleplay': two roles act a scene ·
              'game': a group game with its own rules
   roles    — roleplay only: [Person A, Person B]
   starter  — a first line to get going [Spanish, English]
   phrases  — on the back of the card: useful lines [Spanish, English]
   followUps— on the back: questions that keep the conversation going [Spanish, English]
   minutes  — suggested timer */
export const cards = [
  /* ── Module 1 · Who Are You? (ser vs estar) ── */
  { module: 1, topic: 'Who are you?', band: 'A1', kind: 'talk', minutes: 2,
    title: '¿Quién eres?', titleEn: 'Who are you?',
    task: 'Introduce yourself: your name, where you’re from, and what you do. Then ask your partner the same.',
    starter: ['Hola, me llamo… Soy de Canadá.', 'Hi, my name is… I’m from Canada.'],
    phrases: [['Me llamo…', 'My name is…'], ['Soy de…', 'I’m from…'], ['Soy bombero / maestra / estudiante.', 'I’m a firefighter / teacher / student.'], ['Vivo en…', 'I live in…'], ['Mucho gusto.', 'Nice to meet you.']],
    followUps: [['¿De dónde eres?', 'Where are you from?'], ['¿Cuál es tu trabajo?', 'What’s your job?'], ['¿Dónde vives?', 'Where do you live?']] },

  { module: 1, topic: 'Who are you?', band: 'A1', kind: 'talk', minutes: 2,
    title: '¿Cómo estás hoy?', titleEn: 'How are you today?',
    task: 'Say how you feel today with ESTAR, and one thing that’s always true about you with SER.',
    starter: ['Hoy estoy cansado, pero soy muy feliz.', 'Today I’m tired, but I’m a very happy person.'],
    phrases: [['Estoy cansado / cansada.', 'I’m tired.'], ['Estoy feliz.', 'I’m happy (right now).'], ['Estoy ocupado / ocupada.', 'I’m busy.'], ['Soy inteligente / elegante.', 'I’m smart / elegant (always).'], ['¿Y tú?', 'And you?']],
    followUps: [['¿Cómo estás?', 'How are you?'], ['¿Estás cansado hoy?', 'Are you tired today?'], ['¿Cómo eres?', 'What are you like?']] },

  { module: 1, topic: 'Who are you?', band: 'A1', kind: 'roleplay', minutes: 3,
    title: 'Nuevos amigos', titleEn: 'New friends',
    task: 'Two people meet at a party.',
    roles: ['Introduce yourself. Say two things that are always true about you (ser) and one about today (estar).', 'Listen, then describe someone in your family the same way: who they are, and how they are today.'],
    starter: ['Hola, mucho gusto. Me llamo…', 'Hi, nice to meet you. My name is…'],
    phrases: [['Mi hermana es carismática.', 'My sister is charismatic.'], ['Hoy está cansada.', 'Today she’s tired.'], ['Nosotros somos de Toronto.', 'We’re from Toronto.'], ['Mi perro está durmiendo.', 'My dog is sleeping.']],
    followUps: [['¿Cómo es tu familia?', 'What’s your family like?'], ['¿Dónde está tu familia ahora?', 'Where is your family now?']] },

  { module: 1, topic: 'Ser vs estar', band: 'A1', kind: 'game', minutes: 4,
    title: '¿Ser o estar?', titleEn: 'Ser or estar?',
    task: 'Take turns saying a sentence about yourself, but leave out the verb (“Yo ___ de Canadá”). Everyone else shouts the missing verb: soy or estoy?',
    starter: ['Yo ___ de Canadá. Hoy yo ___ cansado.', 'I ___ from Canada. Today I ___ tired.'],
    phrases: [['soy · eres · es', 'ser: identity, origin, job'], ['estoy · estás · está', 'estar: mood, location, right now'], ['Ayer fui…', 'Yesterday I was / went…'], ['Mañana voy a estar en…', 'Tomorrow I’m going to be in…']],
    followUps: [['¿Por qué ser?', 'Why ser?'], ['¿Por qué estar?', 'Why estar?']] },

  /* ── Module 2 · Going Places (IR + near future) ── */
  { module: 2, topic: 'Going places', band: 'A1', kind: 'talk', minutes: 3,
    title: '¿A dónde vas este fin de semana?', titleEn: 'Where are you going this weekend?',
    task: 'Say where you’re going and what you’re going to do there. Use voy a…, vamos a… and después.',
    starter: ['Este fin de semana voy a ir al parque.', 'This weekend I’m going to go to the park.'],
    phrases: [['Voy a ir al restaurante.', 'I’m going to go to the restaurant.'], ['Vamos a la biblioteca.', 'We’re going to the library.'], ['Después quiero ir a caminar.', 'Afterwards I want to go for a walk.'], ['al mercado · a la escuela', 'to the market · to the school']],
    followUps: [['¿A dónde vas?', 'Where are you going?'], ['¿Qué vas a hacer?', 'What are you going to do?'], ['¿Con quién vas?', 'Who are you going with?']] },

  { module: 2, topic: 'Going places', band: 'A1', kind: 'roleplay', minutes: 3,
    title: '¿Vamos?', titleEn: 'Shall we go?',
    task: 'Make plans for tonight.',
    roles: ['Invite your partner somewhere to eat. Don’t give up easily!', 'Say no to the first idea and suggest a different place. Then agree on a time.'],
    starter: ['¿A dónde vas a ir a comer?', 'Where are you going to go eat?'],
    phrases: [['¿Vamos al restaurante?', 'Shall we go to the restaurant?'], ['Mejor vamos al mercado.', 'Let’s go to the market instead.'], ['Voy a comer a las siete.', 'I’m going to eat at seven.'], ['¡Vámonos!', 'Let’s go!']],
    followUps: [['¿Qué vas a comer?', 'What are you going to eat?'], ['¿Y después?', 'And afterwards?']] },

  { module: 2, topic: 'Speaking challenge', band: 'A1', kind: 'talk', minutes: 5,
    title: '¿A dónde vas ahora?', titleEn: 'Where are you off to next?',
    task: 'Speaking challenge: talk for as long as you can about your next trip or plan. Keep going with voy a…, vamos a…, después…',
    starter: ['Voy a viajar a Chile. Mi amigo y yo vamos en bicicleta…', 'I’m going to travel to Chile. My friend and I are going by bike…'],
    phrases: [['Vamos a comprar mucho pan y queso.', 'We’re going to buy lots of bread and cheese.'], ['Voy a ir con mi familia.', 'I’m going to go with my family.'], ['Después vamos a…', 'Afterwards we’re going to…'], ['¡Es bueno estar hidratado!', 'It’s good to stay hydrated!']],
    followUps: [['¿Cuándo vas a ir?', 'When are you going to go?'], ['¿Por qué ahí?', 'Why there?']] },

  { module: 2, topic: 'Going places', band: 'A1', kind: 'game', minutes: 4,
    title: '¿Al o a la?', titleEn: 'Al or a la?',
    task: 'Go around the circle. Each person names a place they’re going to tomorrow. The next person repeats it and adds one more: “Voy al mercado y a la biblioteca…” How long can the list get?',
    starter: ['Mañana voy al mercado…', 'Tomorrow I’m going to the market…'],
    phrases: [['al restaurante · al trabajo · al parque', 'a + el = al'], ['a la biblioteca · a la escuela · a la casa', 'a la stays apart'], ['y después…', 'and then…']],
    followUps: [['¿A dónde vas mañana?', 'Where are you going tomorrow?']] },

  /* ── Module 3 · What, Where, Why? ── */
  { module: 3, topic: 'Speaking challenge', band: 'A2', kind: 'talk', minutes: 2,
    title: '¿Cuál es tu color favorito y por qué?', titleEn: 'What’s your favourite colour, and why?',
    task: 'Answer in full sentences. Every answer needs at least one porque.',
    starter: ['Mi color favorito es el verde, porque…', 'My favourite colour is green, because…'],
    phrases: [['Mi color favorito es…', 'My favourite colour is…'], ['porque…', 'because…'], ['Soy la única persona en mi familia con…', 'I’m the only person in my family with…'], ['No me gusta el…', 'I don’t like…']],
    followUps: [['¿Y por qué?', 'And why?'], ['¿Cuál es tu color menos favorito?', 'What’s your least favourite colour?']] },

  { module: 3, topic: 'Speaking challenge', band: 'A2', kind: 'talk', minutes: 2,
    title: '¿Cuál es tu clima favorito?', titleEn: 'What’s your favourite weather?',
    task: 'Say your favourite weather and your least favourite, with a porque for each.',
    starter: ['Mi clima favorito es el sol, porque no me gusta la lluvia.', 'My favourite weather is sunshine, because I don’t like rain.'],
    phrases: [['Hace calor.', 'It’s hot.'], ['Hay demasiado calor afuera.', 'It’s way too hot outside.'], ['la lluvia · el sol · la nieve', 'rain · sun · snow'], ['Ciertamente…', 'Certainly…']],
    followUps: [['¿Por qué?', 'Why?'], ['¿Qué haces cuando llueve?', 'What do you do when it rains?']] },

  { module: 3, topic: 'Question words', band: 'A2', kind: 'roleplay', minutes: 4,
    title: 'La entrevista', titleEn: 'The interview',
    task: 'A reporter interviews someone famous.',
    roles: ['You’re the reporter. Ask at least five questions, each with a different question word: qué, dónde, cuándo, por qué, cuál, cuánto.', 'You’re someone famous: an actor, a doctor, an athlete. Answer in full sentences, never just one word.'],
    starter: ['¿Qué piensas de tu trabajo?', 'What do you think of your job?'],
    phrases: [['¿Dónde trabajas?', 'Where do you work?'], ['¿Cuándo vas a…?', 'When are you going to…?'], ['¿Cuál es tu… favorito?', 'What’s your favourite…?'], ['¡Suena perfecto!', 'Sounds perfect!'], ['¡Muy impresionante!', 'Very impressive!']],
    followUps: [['¿Por qué?', 'Why?'], ['¿Qué especialidad tienes?', 'What’s your specialty?']] },

  { module: 3, topic: 'Question words', band: 'A2', kind: 'game', minutes: 5,
    title: 'Cadena de preguntas', titleEn: 'Question chain',
    task: 'Ask the person next to you a question. They answer in a full sentence, then ask the next person a question with a different question word. No repeats until all six are used!',
    starter: ['¿Qué vas a hacer mañana?', 'What are you going to do tomorrow?'],
    phrases: [['¿Qué? · ¿Dónde? · ¿Cuándo?', 'What? · Where? · When?'], ['¿Por qué? · ¿Cuál? · ¿Cuánto?', 'Why? · Which? · How much?'], ['Bien, ¿y vos?', 'Good, and you? (Argentina, Central America)']],
    followUps: [['¿Y tú?', 'And you?']] },

  /* ── Module 4 · A Day in the Life (reflexives) ── */
  { module: 4, topic: 'A day in the life', band: 'A2', kind: 'talk', minutes: 3,
    title: 'Un día en mi vida', titleEn: 'A day in my life',
    task: 'Walk through your day in order: primero, después, finalmente. Use at least three reflexive verbs.',
    starter: ['Primero me levanto a las siete…', 'First I get up at seven…'],
    phrases: [['Me levanto / me despierto.', 'I get up / I wake up.'], ['Me baño y me arreglo.', 'I shower and get ready.'], ['Después desayuno.', 'Then I have breakfast.'], ['Finalmente me duermo a las…', 'Finally I fall asleep at…']],
    followUps: [['¿A qué hora te levantas?', 'What time do you get up?'], ['¿Te bañas en la mañana o en la noche?', 'Do you shower in the morning or at night?']] },

  { module: 4, topic: 'A day in the life', band: 'A2', kind: 'roleplay', minutes: 4,
    title: 'La tía Filomena', titleEn: 'Aunt Filomena',
    task: 'Interview Tía Filomena about her day.',
    roles: ['Ask her about her morning, afternoon and evening. Find out at least three times of day.', 'You’re Tía Filomena: retired, up at six, market in the afternoon, “Caso Cerrado” while you cook, asleep by nine.'],
    starter: ['Tía, ¿a qué hora se levanta?', 'Auntie, what time do you get up?'],
    phrases: [['Me levanto a las seis.', 'I get up at six.'], ['Voy al mercado a comprar comida.', 'I go to the market to buy food.'], ['Como a las tres voy a platicar con mi amiga.', 'Around three I go chat with my friend.'], ['Me duermo a las nueve de la noche.', 'I fall asleep at nine at night.']],
    followUps: [['¿Qué le gusta cocinar?', 'What do you like to cook?'], ['¿Qué hace en la noche?', 'What do you do at night?']] },

  { module: 4, topic: 'Gustar & encantar', band: 'A2', kind: 'talk', minutes: 3,
    title: '¿Qué te gusta desayunar?', titleEn: 'What do you like for breakfast?',
    task: 'Talk about food you like, love, and don’t like. Watch the -n: me gusta el café, me encantan los panqueques.',
    starter: ['Me encantan los panqueques con café.', 'I love pancakes with coffee.'],
    phrases: [['Me gusta el café.', 'I like coffee.'], ['Me encantan las tostadas.', 'I love toast.'], ['No me gusta el tocino.', 'I don’t like bacon.'], ['huevos · fruta · yogur · jugo de naranja', 'eggs · fruit · yogurt · orange juice']],
    followUps: [['¿Qué desayunas normalmente?', 'What do you usually have for breakfast?'], ['¿Qué te encanta comer?', 'What do you love to eat?']] },

  { module: 4, topic: 'Telling time', band: 'A2', kind: 'game', minutes: 4,
    title: '¿A qué hora?', titleEn: 'What time?',
    task: 'Ask each other what time you do things: get up, eat lunch, go to sleep. The group guesses who’s the earliest bird and who’s the night owl.',
    starter: ['¿A qué hora te levantas?', 'What time do you get up?'],
    phrases: [['a las seis', 'at six'], ['diez y media', '10:30'], ['cuarto para las once', '10:45'], ['de la mañana / tarde / noche', 'a.m. / afternoon / night']],
    followUps: [['¿A qué hora almuerzas?', 'What time do you have lunch?'], ['¿A qué hora te duermes?', 'What time do you fall asleep?']] },

  /* ── Module 5 · Your First Real Conversations ── */
  { module: 5, topic: 'Signing up', band: 'A2', kind: 'roleplay', minutes: 4,
    title: 'Inscribirse', titleEn: 'Signing up',
    task: 'Sign someone up for a class: karate, dance, a gym or a language class. Hit all five moves: introduce → offer help → what you want → age & schedule → when to start.',
    roles: ['You want to sign up your sister (or yourself). You’re only free some days.', 'You’re the instructor. Introduce yourself and recommend a class.'],
    starter: ['Hola, me llamo… Soy el instructor. ¿Con qué te puedo ayudar?', 'Hi, my name is… I’m the instructor. How can I help you?'],
    phrases: [['Me gustaría inscribir a mi hermana.', 'I’d like to sign up my sister.'], ['¿Cuántos años tiene? — Tiene once años.', 'How old is she? — She’s eleven.'], ['Estoy disponible lunes y miércoles.', 'I’m available Monday and Wednesday.'], ['¿Cuándo puede empezar?', 'When can she start?'], ['No te preocupes.', 'Don’t worry.']],
    followUps: [['¿A qué hora son las clases?', 'What time are the classes?'], ['¿Qué me recomendarías?', 'What would you recommend?']] },

  { module: 5, topic: 'Market', band: 'A2', kind: 'roleplay', minutes: 4,
    title: 'En el mercado de Lima', titleEn: 'At the market in Lima',
    task: 'An open-air market in Lima, Peru. Prices are in soles, and haggling is normal.',
    roles: ['Buy two different things and try to get a discount on both.', 'You’re the vendor. Start high, give one discount, and refuse the other.'],
    starter: ['¡Buenos días! ¿Con qué le puedo ayudar?', 'Good morning! What can I help you with?'],
    phrases: [['Quisiera un kilo de papas, por favor.', 'I’d like a kilo of potatoes, please.'], ['¿Cuánto cuesta?', 'How much is it?'], ['¿Me puede hacer un descuento?', 'Can you give me a discount?'], ['Está caro. / Está barato.', 'It’s expensive. / It’s cheap.'], ['Se lo dejo en…', 'I’ll let you have it for…'], ['¡Ya!', 'Deal! (Peru, Chile)']],
    followUps: [['¿Algo más?', 'Anything else?'], ['¡Vuelva pronto!', 'Come back soon!']] },

  { module: 5, topic: 'Café', band: 'A2', kind: 'roleplay', minutes: 3,
    title: 'Un café en Santiago', titleEn: 'A café in Santiago',
    task: 'A café in Santiago, Chile. Prices are in pesos.',
    roles: ['Order something that isn’t the dish of the day, then pay with cash instead of card.', 'You’re the server. Recommend the dish of the day, and bring the bill.'],
    starter: ['Quisiera ver el menú, por favor.', 'I’d like to see the menu, please.'],
    phrases: [['¿Desea probar el plato del día?', 'Would you like to try the dish of the day?'], ['¡La comida está deliciosa!', 'The food is delicious!'], ['La cuenta, por favor.', 'The bill, please.'], ['¿Puedo pagar en efectivo?', 'Can I pay in cash?'], ['Ocho mil pesos.', 'Eight thousand pesos.']],
    followUps: [['¿Qué me recomienda?', 'What do you recommend?'], ['¿Aceptan tarjeta?', 'Do you take card?']] },

  { module: 5, topic: 'Meet & greet', band: 'A2', kind: 'talk', minutes: 2,
    title: 'Tú o usted', titleEn: 'Tú or usted',
    task: 'Greet your partner twice: once like a friend (tú), once like a stranger or a vendor (usted). Notice what changes.',
    starter: ['Buenos días, ¿con qué le puedo ayudar?', 'Good morning, how can I help you? (usted)'],
    phrases: [['¿Cómo te llamas?', 'What’s your name? (tú)'], ['¿Cómo se llama?', 'What’s your name? (usted)'], ['Es un gusto conocerte.', 'It’s a pleasure to meet you.'], ['Buenas tardes.', 'Good afternoon.']],
    followUps: [['¿Con qué te puedo ayudar?', 'How can I help you? (tú)']] },

  { module: 5, topic: 'Break the script', band: 'B1', kind: 'game', minutes: 5,
    title: 'Rompe el guion', titleEn: 'Break the script',
    task: 'Two people start the market or café scene. Every 30 seconds, someone in the group shouts a twist (“¡No hay papas!”, “¡Solo efectivo!”), and the actors have to keep going.',
    starter: ['Buenos días. Quisiera…', 'Good morning. I’d like…'],
    phrases: [['Lo siento, no hay…', 'Sorry, there’s no…'], ['Entonces quisiera…', 'Then I’d like…'], ['Está bien.', 'That’s fine.'], ['¿Me puede hacer un descuento?', 'Can you give me a discount?']],
    followUps: [['¿Y ahora qué?', 'And now what?']] },

  /* ── Module 6 · Verb Conjugation Mastery ── */
  { module: 6, topic: 'The present ladder', band: 'B1', kind: 'talk', minutes: 3,
    title: 'Ahora, siempre, ¡ya!', titleEn: 'Now, always, right now!',
    task: 'Tell your partner something you do in general, something you’re doing right now, and give them a command. Then swap.',
    starter: ['Yo corro los sábados. Ahora estoy hablando contigo. ¡Canta!', 'I run on Saturdays. Right now I’m talking with you. Sing!'],
    phrases: [['Camino / como / vivo…', 'I walk / eat / live… (in general)'], ['Estoy cantando / escribiendo.', 'I’m singing / writing (right now).'], ['¡Corre! ¡Come! ¡Escribe!', 'Run! Eat! Write!']],
    followUps: [['¿Qué haces los fines de semana?', 'What do you do on weekends?'], ['¿Qué estás haciendo ahora?', 'What are you doing right now?']] },

  { module: 6, topic: 'The future ladder', band: 'B1', kind: 'talk', minutes: 3,
    title: 'Promesas', titleEn: 'Promises',
    task: 'Make three promises for next year with the simple future (correré, escribiré…), and say one thing you can already do with poder.',
    starter: ['El próximo año correré un maratón.', 'Next year I’ll run a marathon.'],
    phrases: [['Puedo cantar / caminar…', 'I can sing / walk…'], ['Voy a escribir más.', 'I’m going to write more.'], ['Viviré en España.', 'I’ll live in Spain.'], ['Comeré menos azúcar.', 'I’ll eat less sugar.']],
    followUps: [['¿Puedes correr cinco kilómetros?', 'Can you run five kilometres?'], ['¿Qué vas a hacer este año?', 'What are you going to do this year?']] },

  { module: 6, topic: 'A peek at the past', band: 'B1', kind: 'talk', minutes: 4,
    title: 'De niño, de niña', titleEn: 'As a kid',
    task: 'What did you use to do as a kid? Use the imperfecto: the “home video” past.',
    starter: ['De niña, yo corría mucho en el parque.', 'As a kid, I used to run a lot in the park.'],
    phrases: [['Solía ir a…', 'I used to go to…'], ['Corría / comía / vivía…', 'I used to run / eat / live…'], ['Mi familia hablaba bastante.', 'My family used to talk a lot.']],
    followUps: [['¿Dónde vivías?', 'Where did you use to live?'], ['¿Qué comías?', 'What did you use to eat?']] },

  { module: 6, topic: 'A peek at the past', band: 'B1', kind: 'roleplay', minutes: 4,
    title: 'Foto o video', titleEn: 'Snapshot or home video',
    task: 'One tells a story, the other listens for the two pasts.',
    roles: ['Tell a short story about yesterday: what you did, once (pretérito: fui, comí, corrí).', 'Listen, then tell a story about a habit you used to have (imperfecto: iba, comía, corría). Point out one snapshot verb your partner used.'],
    starter: ['Ayer fui al mercado y compré…', 'Yesterday I went to the market and bought…'],
    phrases: [['Ayer comí / corrí / escribí…', 'Yesterday I ate / ran / wrote…'], ['Antes iba / comía…', 'I used to go / eat…'], ['Tú me enseñaste…', 'You taught me…']],
    followUps: [['¿Y después?', 'And then?'], ['¿Qué hacías los domingos?', 'What did you use to do on Sundays?']] },

  { module: 6, topic: 'Verb relay', band: 'B1', kind: 'game', minutes: 5,
    title: 'Relevos de verbos', titleEn: 'Verb relay',
    task: 'Pick one verb: caminar, cantar, correr, comer, escribir or vivir. Go around the circle, and each person uses it in a different tense. Stuck? You’re out, and the next person picks a new verb.',
    starter: ['¡Canta! · Estoy cantando · Voy a cantar…', 'Sing! · I’m singing · I’m going to sing…'],
    phrases: [['¡Corre!', 'command'], ['Estoy corriendo.', 'right now'], ['Corro.', 'habit'], ['Puedo correr.', 'ability'], ['Voy a correr. / Correré.', 'plan / future'], ['Corrí. / Corría.', 'snapshot / home video']],
    followUps: [['¿Cuál falta?', 'Which one is missing?']] }
];
