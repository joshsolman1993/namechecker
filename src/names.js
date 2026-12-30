// A | separates records, ~ introduces an alias and @ a Wikidata ID.
const groups = {
  "Grand Theft Auto V":
    "Michael De Santa~Michael Townley@Q15008050|Trevor Philips|Franklin Clinton|Lester Crest|Lamar Davis|Amanda De Santa|Jimmy De Santa|Tracey De Santa|Dave Norton|Steve Haines|Devin Weston|Ron Jakowski|Brad Snider|Wade Hebert|Martin Madrazo|Tanisha Jackson",
  "Grand Theft Auto":
    "Carl Johnson~CJ@Q376682|Tommy Vercetti|Niko Bellic|Roman Bellic|Victor Vance|Lance Vance|Toni Cipriani|Melvin Harris~Big Smoke|Sean Johnson~Sweet|Lance Wilson~Ryder|Frank Tenpenny|Salvatore Leone|Luis Lopez|Johnny Klebitz",
  "Videójáték-karakter":
    "Arthur Morgan|John Marston|Dutch van der Linde|Sadie Adler|Max Payne|Lara Croft|Leon Kennedy~Leon S Kennedy|Jill Valentine|Nathan Drake|Joel Miller|Ellie Williams|Geralt of Rivia|Ezio Auditore|Alan Wake|Gordon Freeman|Johnny Silverhand|Tommy Angelo|Simon Riley~Ghost|Soap MacTavish|Marcus Fenix|Aiden Pearce",
  "Film- vagy sorozatszereplő":
    "Walter White~Heisenberg|Jesse Pinkman|Saul Goodman~Jimmy McGill|Gustavo Fring~Gus Fring|Hank Schrader|Michael Scofield|Lincoln Burrows|Thomas Shelby~Tommy Shelby|Arthur Shelby|Tony Montana|Vito Corleone|Michael Corleone|John Wick~Jardani Jovonovich|James Bond|Jason Bourne|Jack Reacher|Dominic Toretto~Dom Toretto|Brian O’Conner|John McClane|Jack Sparrow|Harry Potter|Hermione Granger|Ron Weasley|Luke Skywalker|Anakin Skywalker~Darth Vader|Han Solo|Bruce Wayne~Batman|Peter Parker~Spider-Man|Clark Kent~Superman|Tony Stark~Iron Man|Steve Rogers|Sherlock Holmes|Rick Grimes|Dexter Morgan|Tony Soprano|Patrick Bateman|Harvey Specter|Mike Ross|Damon Salvatore|Dean Winchester|Sam Winchester|Homer Simpson|Peter Griffin|Forrest Gump|Rocky Balboa|Tyler Durden|Barney Stinson|Draco Malfoy|Ragnar Lothbrok|Jon Snow|Naruto Uzumaki|Son Goku",
  Sportoló:
    "Cristiano Ronaldo~Cristiano Ronaldo dos Santos Aveiro@Q11571|Lionel Messi~Leo Messi@Q615|Neymar~Neymar da Silva Santos Junior|Kylian Mbappé|Erling Haaland|Jude Bellingham|David Beckham|Zlatan Ibrahimović|Wayne Rooney|Mohamed Salah|Robert Lewandowski|Karim Benzema|Harry Kane|Luka Modrić|Ronaldinho|Sergio Ramos|Luis Suárez|Diego Maradona|Pelé|Puskás Ferenc@Q482931|Szoboszlai Dominik|Sallai Roland|Dzsudzsák Balázs|Hosszú Katinka|Michael Jordan|LeBron James|Kobe Bryant|Stephen Curry|Shaquille O’Neal|Kevin Durant|Mike Tyson|Muhammad Ali~Cassius Clay|Conor McGregor|John Cena|Floyd Mayweather|Max Verstappen|Lewis Hamilton|Michael Schumacher|Charles Leclerc|Ayrton Senna|Fernando Alonso|Lando Norris|Roger Federer|Rafael Nadal|Serena Williams|Novak Djokovic|Usain Bolt|Tom Brady|Tiger Woods",
  "Zenei előadó":
    "Eminem~Marshall Mathers~Marshall Bruce Mathers III~Slim Shady|Drake~Aubrey Graham|Snoop Dogg~Calvin Broadus|Tupac Shakur~2Pac|Travis Scott~Jacques Webster|Kanye West|Jay-Z~Shawn Carter|The Weeknd~Abel Tesfaye|Post Malone~Austin Post|50 Cent~Curtis Jackson|Juice WRLD~Jarad Higgins|XXXTentacion~Jahseh Onfroy|Kendrick Lamar|Michael Jackson|Taylor Swift|Justin Bieber|Selena Gomez|Dua Lipa|Billie Eilish|Ariana Grande|Lady Gaga~Stefani Germanotta|Rihanna~Robyn Rihanna Fenty|Beyoncé~Beyoncé Knowles|Freddie Mercury~Farrokh Bulsara|Elvis Presley|Ed Sheeran|Harry Styles|Katy Perry|Miley Cyrus|Bruno Mars~Peter Hernandez|David Guetta|Avicii~Tim Bergling|Bob Marley|John Lennon|Kurt Cobain|Madonna|Shakira|Adele|Azahriah~Baukó Attila|Majka~Majoros Péter|Krúbi~Horváth Krisztián|Dzsúdló~Juhász Márton|Zámbó Jimmy|Manuel~Gödöllei Emánuel",
  Színész:
    "Will Smith@Q40096|Dwayne Johnson~The Rock|Jason Statham|Tom Cruise|Keanu Reeves|Brad Pitt|Leonardo DiCaprio|Johnny Depp|Robert Downey Jr|Morgan Freeman|Samuel L Jackson|Tom Hanks|Tom Holland|Denzel Washington|Paul Walker|Vin Diesel~Mark Sinclair|Sylvester Stallone|Arnold Schwarzenegger|Chuck Norris|Christian Bale|Ryan Reynolds|Ryan Gosling|Adam Sandler|Jim Carrey|Nicolas Cage|Matt Damon|Bruce Willis|Al Pacino|Robert De Niro|Cillian Murphy|Pedro Pascal|Bryan Cranston|Aaron Paul|Chris Evans|Chris Hemsworth|Henry Cavill|Emma Watson|Angelina Jolie|Jennifer Lawrence|Scarlett Johansson|Margot Robbie|Megan Fox|Emma Stone|Zendaya|Jenna Ortega|Millie Bobby Brown|Jackie Chan|Bruce Lee|Bud Spencer~Carlo Pedersoli|Terence Hill~Mario Girotti|Kevin Hart|Adam Driver|Harrison Ford|George Clooney|Daniel Radcliffe|Daniel Craig|Jake Gyllenhaal",
  "Internetes személyiség":
    "MrBeast~Jimmy Donaldson~James Stephen Donaldson|Kai Cenat|Logan Paul|Jake Paul|PewDiePie~Felix Kjellberg|IShowSpeed~Darren Watkins Jr|Andrew Tate|Tristan Tate|Ninja~Tyler Blevins|KSI~Olajide Olatunji|Pokimane~Imane Anys|Adin Ross|xQc~Félix Lengyel|Szirmai Gergely|Dancsó Péter|Nessaj~Péter Gábor",
  "Közismert személy":
    "Donald Trump~Donald John Trump|Barack Obama|Joe Biden|Vladimir Putin~Vlagyimir Putyin|Orbán Viktor|Magyar Péter|Elon Musk|Bill Gates|Mark Zuckerberg|Jeff Bezos|Steve Jobs|Warren Buffett|Sam Altman|Albert Einstein|Nikola Tesla|Isaac Newton|Leonardo da Vinci|Marie Curie|Stephen Hawking|Charles Darwin|Napoleon Bonaparte|Adolf Hitler|Winston Churchill|Abraham Lincoln|George Washington|Martin Luther King Jr|Nelson Mandela|Mahatma Gandhi|William Shakespeare|Pablo Picasso|Vincent van Gogh|Petőfi Sándor|Kossuth Lajos|Széchenyi István|Pablo Escobar|Al Capone|Joaquín Guzmán~El Chapo",
};
export const people = Object.entries(groups).flatMap(([desc, entries]) =>
  entries.split("|").map((raw) => {
    const [names, id] = raw.split("@"),
      [name, ...aliases] = names.split("~");
    return { name, aliases, desc, id };
  }),
);
export const fold = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .replace(/[’'.,]/g, "")
    .replace(/[_\s-]+/g, " ")
    .trim();
export const clean = (s) => s.trim().replace(/[\s_]+/g, " ");
const surnames = new Set(
  fold(
    "Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas Balogh Papp Lakatos Takács Juhász Oláh Mészáros Simonka Rácz Fekete Szilágyi Török Fehér Balázs Gál Kis Szűcs Orsós Kocsis Pintér Fodor Sándor Németh Hegedűs Jakab Bálint Vörös Gulyás Budai Király László Sipos Kerekes Katona Székely Kádár Orbán Szász Magyar Pál Kovacs Szalai Somogyi Puskás Kelemen Vass Lukács Bognár Veres Váradi Orosz Barta Szőke Fülöp Major Szücs Szoboszlai Kertész Petőfi Kossuth Széchenyi",
  ).split(" "),
);
const given = new Set(
  fold(
    "Árpád Zsolt Zoltán Gábor Ferenc László István György Erzsébet Katalin Eszter Ágnes Zsófia Bence Máté Bálint Tamás Sándor Béla Botond Attila Csaba János József Miklós Márton Barnabás Réka Dóra Ágoston Borbála Klára Ildikó Szilvia Imre Károly Ákos Levente Orsolya Gergő Dénes Tibor Lajos Zsombor András Gergely Sára Emese Bálint Zsuzsanna Bálint Boglárka Boglárka Szabolcs Krisztián Nóra Enikő Kálmán Hajnalka Márkó Balázs Fanni Zsófi Sándor Józsa",
  ).split(" "),
);
const shared = new Set(
  "peter adam david daniel martin mark viktor anna robert laura erik sandra alex thomas dominik andrea dani alexander benjamin aron noel oliver patrik krisztina eva".split(
    " ",
  ),
);
export function validate(raw) {
  const s = clean(raw),
    parts = s.split(" "),
    issues = [];
  if (parts.length < 2) issues.push("Egyetlen névrész");
  if (/\p{N}/u.test(s)) issues.push("Szám a névben");
  if (!/^[\p{L}\p{M}\p{N}]+(?:[ ’'\-][\p{L}\p{M}\p{N}]+)*$/u.test(s))
    issues.push("Szokatlan írásjel");
  if (
    parts.some(
      (p) =>
        /^\p{Ll}/u.test(p) &&
        !["de", "van", "der", "von", "dos", "da", "del", "la", "di"].includes(
          p,
        ),
    )
  )
    issues.push("Kisbetűs névkezdet");
  const sur = parts.find((p) => surnames.has(fold(p)));
  const first = parts.find(
    (p) =>
      p !== sur &&
      (given.has(fold(p)) ||
        /^(Péter|Ádám|Dávid|Márk|Dániel|Áron|Róbert|Éva)$/i.test(p)),
  );
  if (sur && (first || parts.some((p) => p !== sur && shared.has(fold(p)))))
    issues.push("Valószínű magyar név");
  else if (sur || first)
    issues.push("Lehetséges magyar névrész · " + (sur || first));
  return issues;
}
function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++)
      row[j] = Math.min(
        row[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
    prev = row;
  }
  return prev[b.length];
}
export function match(q, person) {
  const query = fold(q);
  if (!query) return null;
  let best;
  for (const variant of [person.name, ...person.aliases]) {
    const v = fold(variant);
    let score = 0,
      reason = "";
    if (v === query) {
      score = 100;
      reason =
        variant !== person.name
          ? "Névváltozat"
          : q.toLowerCase() === variant.toLowerCase()
            ? "Pontos egyezés"
            : "Eltérő írásmód";
    } else if (v.split(" ").reverse().join(" ") === query) {
      score = 98;
      reason = "Fordított névsorrend";
    } else if (
      query.length >= 6 &&
      Math.abs(v.length - query.length) <= 2 &&
      query.includes(" ") === v.includes(" ")
    ) {
      const delta = distance(v, query);
      if (delta <= (query.length >= 12 ? 2 : 1)) {
        score = 90 - delta;
        reason = "Hasonló név";
      }
    }
    if (score && (!best || best.score < score))
      best = { ...person, reason, variant, score };
  }
  return best;
}
export const local = (q) =>
  people
    .map((p) => match(q, p))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
const pools = [
  [
    "James Ethan Mason Connor Riley Miles Hazel Grace Paige Harper Avery Dylan Olivia Blake Maya Cole Dean Nora Zoe Logan",
    "Walker Brooks Carter Bennett Reed Miller Parker Morgan Hayes Baker Collins Sullivan Campbell West Hudson Foster Coleman Stone Walsh",
  ],
  [
    "Javier Diego Elena Mateo Sofía Valeria Lucía Emilio Alba Carmen",
    "Morales Reyes Herrera Delgado Navarro Cruz Cortés Romero Sánchez Vargas",
  ],
  [
    "Lorenzo Matteo Giulia Alessia Marco Luca Sofia Alessandro Bianca",
    "Ferrari Bianchi Moretti Conti Ricci Bellini Mancini Greco",
  ],
  [
    "Akira Yuki Haruto Hiro Hana Ren Sora Emi",
    "Sato Tanaka Takahashi Suzuki Nakamura Kimura Yamamoto",
  ],
  [
    "Camille Julien Élodie Baptiste Chloé Gabriel Léa Louis",
    "Laurent Moreau Dubois Girard Rousseau Fournier Bernard Petit",
  ],
];
export const regions = [
  "Vegyes",
  "Angol",
  "Spanyol",
  "Olasz",
  "Japán",
  "Francia",
];
export function generate(region = 0) {
  const pick = (a) => a[Math.floor(Math.random() * a.length)],
    out = new Set();
  for (let i = 0; i < 200 && out.size < 8; i++) {
    const name = (pools[region - 1] || pick(pools))
      .map((p) => pick(p.split(" ")))
      .join(" ");
    if (!validate(name).length && !local(name).length) out.add(name);
  }
  return [...out];
}
