"""Arma datos-fuente/choco.txt con hojas de acordes de ChoCo (github.com/smashub/choco, CC BY 4.0).
Uso: python3 choco.py <elegidas.json> <carpeta choco> <ahora.txt> <salida.txt>
elegidas.json sale de ireal.py más una selección de intérpretes hecha a mano (campos t título, a artista, estilo, bpm, compas, bars, de).
Cada parte va una sola vez y cada compás lleva dos acordes como mucho. Nunca se guarda letra ni melodía."""
import sys, json, re, glob, csv, os, unicodedata, collections
elegidas, choco, hechas, salida = sys.argv[1:5]
llano = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
pal = lambda s: re.findall(r'[a-z0-9]+', re.sub(r"['’`.]", '', llano(s)))
clave = lambda s: ''.join(pal(re.sub(r'\([^)]*\)', '', re.sub(r'^(the|a|an|el|la|los|las|o|os|as)\s', '', llano(s).strip()))))
S = lambda t: {x.strip() for x in t.replace('\n', ' ').split(';') if x.strip()}
UNIR = dict(x.split('=') for x in S('''A -ha=a-ha;A-Ha=a-ha;Adele?=Adele;Agustin Lara=Agustín Lara;Albert KIng=Albert King;Andres Cepeda=Andrés Cepeda;Antonio Rios=Antonio Ríos;Ashford Simpson=Ashford & Simpson;
Benito Di Paula=Benito di Paula;Don Mclean=Don McLean;Foo fighters=Foo Fighters;Guerra Juan Luis=Juan Luis Guerra;Guillermo Rodriguez Fiffe=Guillermo Rodríguez Fiffe;Hector Lavoe=Héctor Lavoe;Hector Ochoa=Héctor Ochoa;Hooker John Lee=John Lee Hooker;
J-Lo=Jennifer Lopez;Joao Bosco=João Bosco;Joao Donato=João Donato;Jose Feliciano=José Feliciano;Joss stone=Joss Stone;Kings Of Leon=Kings of Leon;kings Gipsy=Gipsy Kings;Lady A=Lady A;Nino D'angelo=Nino D'Angelo;Os Originais Do Samba=Os Originais do Samba;
Paulinho Da Viola=Paulinho da Viola;Tears For Fears=Tears for Fears;Tower Of Power=Tower of Power;Willie Dixon?=Willie Dixon;The Eurythmics=Eurythmics;Djavan e Chico=Djavan;Kiss=KISS;Biolay=Benjamin Biolay;Croma Latina=Croma Latina;M. Bolton=Michael Bolton;M. Legrand=Michel Legrand;
Steve Miller=Steve Miller Band;Phillips.J-Phillips.M=The Mamas & the Papas;Sheb Wooly=Sheb Wooley;Herbert Grönemeier=Herbert Grönemeyer;Bobby Montgomery=Dorothy Moore;Yuri=Yuri;Danny Whitten=Crazy Horse;David Gates=Bread;Peter Beckett=Player;Pete St John=The Dubliners;Peter Green=Fleetwood Mac;
Robbie van Leeuwen=Shocking Blue;John Barry=John Barry;Ricchi E Poveri=Ricchi e Poveri;Sergío Sampaio=Sérgio Sampaio;Thalia=Thalía;Raulin Rodriguez=Raulín Rodríguez;Javier Solis=Javier Solís;Alex Pires=Alexandre Pires;Skatalites=The Skatalites;Paco De Lucia=Paco de Lucía;Zac Brown=Zac Brown Band;Danny O'Keefe=Danny O'Keefe;
Yael Naim=Yael Naïm;Paty Cantu=Paty Cantú;Alvaro Soler=Álvaro Soler;Vanessa Da Mata=Vanessa da Mata;Hugo Fatorusso=Hugo Fattoruso;Nelson Sargento=Nelson Sargento;Eduardo di Capua=Eduardo di Capua;Prince Royce=Prince Royce;Wings=Wings;Paul McCartney & Wings=Wings;Celine Dion=Céline Dion;Patricia Kaas=Patricia Kaas;Alan Price=Alan Price;Moacir Santos=Moacir Santos;Buena Vista=Buena Vista Social Club;Rosendo=Rosendo;Raul Midon=Raul Midón;Oscar D'Leon=Oscar D'León;Jose Dames=José Dames;Jorge Ben=Jorge Ben Jor;Crosby, Stills, Nash & Young=Crosby, Stills & Nash'''))
# Autores de antes de los cincuenta, compositores que no la cantaron, músicos de otras cosas y nombres dudosos
UNIR |= {'Bob Marley': 'Bob Marley & The Wailers', 'Daryl Hall & John Oates': 'Hall & Oates', 'Psychedelic Furs': 'The Psychedelic Furs', 'Pointer Sisters': 'The Pointer Sisters', 'Everly Brothers': 'The Everly Brothers', 'Greg Kihn': 'Greg Kihn Band', 'Huey Lewis': 'Huey Lewis & The News', 'The Robert Cray Band': 'Robert Cray', 'Ike Turner': 'Ike & Tina Turner', 'Debarge': 'DeBarge', 'Abba': 'ABBA', 'David Crosby & Graham Nash': 'Crosby, Stills & Nash'}
FUERA = S('''Abelardo Valdés;Adelino Moreira;Angel Cabral;Angel Canales;Ary Barroso;Astor;Astor Piazzolla;Ángel Villoldo;B. B. Coleman;Beto;Billy Page;Bruno Martino;Bryant F-Bryant B;Carlos Gardel;Celia Romero;Charles Trenet;Chick Corea;Clare Fischer;Crawford sample;Eduardo di Capua;Egberto Gismonti;Enrique Santos Discépolo;Ennio Morricone;Ernesto Duarte;Ernesto Lecuona;Ernesto Nazareth;Eulalio Meléndez;Fats Waller;Fulgencio García;George Duke;Gerardo Matos Rodríguez;Graciela Olmos;H. Almanza Durand;Hermes Dani;Hermeto Pascoal;Héctor Ochoa;Italo Pizzolante;J.Jimenez P.Martos;Jacob do Bandolim;Jacob Do Bandolim;Jimmy Webb;John Barry;Jose A Morales;Jose A. Morales;José Dames;José Sifontes;kanno Yoko;Kanno Yoko;Leroy Carr;Luiz Eca;Luis Antonio;Ma Rainey;Mack Rice;Mamie Smith;Manuel Raygada;Margarita Lecuona;Michael Jackson Paul Anka;Michel Camilo;Moacir Santos;Noel Rosa;Norbert Glanzberg;Osvaldo Farrés;Pinetop Smith;Pixinguinha;Quincy Jones;Rita Maria;Robert Johnson;Roland Vincent;Roy Scuff;Sebastian;Shannon;Silvia;Skip Scarborough;Tite Curet Alonso;Tom Coster;Virgilio Expósito;Vince Guaraldi;Volcan;Waldir Azevedo;Wilson Ross;Winston Samuels;Zequinha Abreu;Tony Esposito;Al Di Meola;Paul Dempsey;Pete Seeger;Luis Alberti;Efraín Orozco;Alberto Domínguez;Abel;Stick McGhee;Sivuca;Tito Puente;David Sanborn;Laurindo Almeida;Robben Ford;Jeff Beck;Steve Vai;Joe Satriani;Hotel;Tuca;Aníbal;Richard;Luciana;Astor;Sombras;Tequila2;Michel Legrand;Consuelo Velázquez;Gonzalo Curiel;Pedro Flores;Julio Gutiérrez;Eumir Deodato;Toninho Horta;Ronny Jordan;Robert Glasper;Floyd Cramer;Incognito;Tambo Tambo;Louisa Marks;Guillermo Rodríguez Fiffe;Los Twang! Marvels;Rafael Ferro;Rafael Ferro;Nika Costa;Paquito D'Rivera;Jennifer Rush2;Neal McCoy;James Reyne;The Champs;The Ventures;Dick Dale;Hugo Fattoruso;Francisco Canaro;Little Joey & The Flips''')
ES = S('''Adalberto Álvarez;Agustín Lara;Alaska y Dinarama;Albert Hammond;Alcides;Alejandro Fernández;Alex Cuba;Alex Ubago;Álvaro Soler;Amar Azul;Andrés Calamaro;Andrés Cepeda;Antonio Ríos;Antonio Vega;Ariel Ramírez;Armando Manzanero;Arturo Castro;Aventura;Bacilos;Banda Blanca;BarrioBoyz;Bersuit Vergarabat;Bobby Capó;Bola de Nieve;Braulio;Buena Vista Social Club;Buika;Cacho Castaña;Carlos Ponce;Carlos Puebla;Carlos Vives;Celia Cruz;Celtas Cortos;César Portillo de la Luz;Chabuca Granda;Chayanne;Chico Novarro;Chucho Navarro;Chucho Valdés;Compay Segundo;Cristian Castro;Croma Latina;Damas Gratis;Daniel Santos;Diego Torres;El Gran Combo de Puerto Rico;Espinoza Paz;Extremoduro;Eydie Gormé y Los Panchos;Fito & Fitipaldis;Fito Páez;Flor de Piedra;Francisco Céspedes;Frank Domínguez;Frank Reyes;Frankie Ruiz;Gabinete Caligari;Gabriel Ruiz;Gilberto Santa Rosa;Gilda;Gipsy Kings;Gloria Estefan;Habana Blues Band;Héctor Lavoe;Herencia de Timbiquí;Héroes del Silencio;Hombres G;Hugo Blanco;Isolina Carrillo;Javier Garcia;Javier Solís;Jeanette;Joan Manuel Serrat;Joaquín Sabina;Jorge Drexler;José Alfredo Jiménez;José Antonio Méndez;José Feliciano;José José;José Luis Rodríguez;Juan Carlos Coronel;Juan Gabriel;Juan Luis Guerra;Juan Pablo Vega;Juanes;Julio Jaramillo;Karina;Kiko Veneno;La Cumbia;La Fuga;La Guardia;La India;La José;La La Love You;La Mona Jiménez;La Nueva Luna;La Oreja de Van Gogh;La Sonora Matancera;La Sonora Palacios;Lalo Rodríguez;Las Manos de Filippi;Leo Mattioli;Leoni Torres;Lila Downs;Loquillo;Los Amigos Invisibles;Los Auténticos Decadentes;Los Caligaris;Los Chakales;Los Diablos Locos;Los Fabulosos Cadillacs;Los Guachiturros;Los Hijos del Sol;Los Mirlos;Los Palmeras;Los Panchos;Los Piratas;Los Rodríguez;Los Ronaldos;Los Secretos;Los Sultanes;Los Surfs;Los Tres Reyes;Luis Alberto Spinetta;Luis Demetrio;Luis Enrique;Luis Fonsi;Luis Miguel;M-Clan;Malo;Maluma;Maná;Manu Chao;Manuel Medrano;Marc Anthony;Marcela Morelo;María Teresa Vera;Mecano;Mercedes Sosa;Miguel Bosé;Miguel Matamoros;Miguel Mateos;Monchy & Alexandra;Natalia Lafourcade;Natalia Oreiro;Navajita Plateá;Niños Mutantes;No Te Va Gustar;Olga Tañón;Orquesta Aragón;Oscar D'León;Pablo Alborán;Pablo Milanés;Paco de Lucía;Paty Cantú;Pedro Guerra;Pereza;Pibes Chorros;Piero;Platero Y Tú;Prince Royce;Rafael Hernández;Ráfaga;Raphael;Raulín Rodríguez;Reincidentes;Ricardo Montaner;Ricky Maravilla;Ricky Martin;Roberto Cantoral;Roberto Rohena;Rodrigo;Rolando Alarcón;Rolando Laserie;Rosendo;Selena;Silvia Pérez Cruz;Soda Stereo;Son by Four;Soraya;Sui Generis;Tequila;Thalía;Tomás Méndez;Tommy Torres;Violeta Parra;Walter Olmos;Xtreme;Yerba Brava;Yuri;Zoé;Álvaro Carrillo;Shakira;Eddie Palmieri;Joe Cuba;Willie Colón''')
PT = S('''Adoniran Barbosa;Adriana Calcanhotto;Alcione;Alexandre Pires;Almir Guineto;Ana Caram;Ana Carolina;Antonio Carlos Jobim;Antônio Carlos & Jocafi;Arlindo Cruz;Armandinho;Art Popular;As Frenéticas;Astrud Gilberto;Banda do Mar;Banda Eva;Bebeto;Benito di Paula;Beth Carvalho;Bezerra da Silva;Blitz;Caetano Veloso;Candeia;Carlinhos Brown;Carlos Lyra;Cartola;Cássia Eller;Cazuza;Chico Buarque;Chico César;Chitãozinho & Xororó;Clara Nunes;Criolo;Daniela Mercury;Demônios da Garoa;Diogo Nogueira;Djavan;Dominguinhos;Dona Ivone Lara;Dorival Caymmi;Dudu Nobre;Ed Motta;Edu Lobo;Elis Regina;Elizeth Cardoso;Elton Medeiros;Erasmo Carlos;Fundo de Quintal;Gal Costa;Gilberto Gil;Gonzaguinha;Guilherme Arantes;Ismael Silva;Ivan Lins;Ivete Sangalo;Jackson do Pandeiro;Jair Rodrigues;João Bosco;João Bosco & Vinícius;João do Vale;João Donato;João Gilberto;João Nogueira;João Penca e Seus Miquinhos Amestrados;Johnny Alf;Jorge & Mateus;Jorge Aragão;Jorge Ben Jor;José Carlos Figueiredo;Jovelina Pérola Negra;Kaoma;Kid Abelha;Leandro e Leonardo;Leci Brandão;Legião Urbana;Lenine;Luiz Bonfá;Luiz Carlos da Vila;Luiz Gonzaga;Marcela Taís;Marcos Valle;Maria Rita;Marina Lima;Marisa Monte;Marquinhos Satã;Martinho da Vila;Mauro Duarte;Michel Teló;Milton Nascimento;Monarco;Monsueto;Moska;Nando Reis;Nelson Cavaquinho;Nelson Sargento;Orlando Silva;Os Novos Baianos;Os Originais do Samba;Os Paralamas do Sucesso;Paula Fernandes;Paula Toller;Paulinho da Viola;Pitty;Raimundos;Reginaldo Rossi;Revelação;Rita Lee;Roberta Sá;Roberto Carlos;Roberto Menescal;Roberto Ribeiro;Rodrigo Amarante;Rosa Passos;Roupa Nova;Sempre Livre;Sérgio Sampaio;Seu Jorge;Silas de Oliveira;Skank;Sombrinha;Sueli Costa;Teresa Cristina;Tim Maia;Titãs;Tom Zé;Toninho Geraes;Toquinho e Vinicius;Tribalistas;Trio Mocotó;Tunai;Vanessa da Mata;Velha Guarda da Portela;Vinicius de Moraes;Vinicius de Moraes e Baden Powell;Xutos & Pontapés;Zé Keti;Zeca Pagodinho;Zélia Duncan;Sergio Mendes''')
IT = S('''Adriano Celentano;Al Bano y Romina Power;Andrea Bocelli;Calcutta;Cesare Cremonini;Elisa;Eros Ramazzotti;Fabio Concato;Gianluca Grignani;Gino Paoli;Giorgia;Ivano Fossati;Jovanotti;Laura Pausini;Lucio Battisti;Luigi Tenco;Malika Ayane;Massimo Ranieri;Mia Martini;Mina;Nek;Nicola Di Bari;Nino D'Angelo;Noemi;Pinguini Tattici Nucleari;Pino Daniele;Renato Carosone;Renato Zero;Ricchi e Poveri;Roberto Murolo;Samuele Bersani;Sergio Endrigo;Stadio;Tiziano Ferro;Vasco Rossi;Vinicio Capossela''')
FR = S('''Benjamin Biolay;Charles Aznavour;Christophe;Clara Luciani;Claude Nougaro;Dalida;Enzo Enzo;Francis Cabrel;Henri Salvador;Hubert-Félix Thiéfaine;Jacques Brel;Jacques Dutronc;Jean-Jacques Goldman;Lara Fabian;Michel Berger;Michel Fugain;Michel Polnareff;Patricia Kaas;Serge Gainsbourg;Téléphone''')
OTRAS = {**{a: 'de' for a in S('Herbert Grönemeyer;Purple Schulz;Revolverheld;Rio Reiser')}, 'Guus Meeuwis': 'nl', 'Sau': 'ca', 'BTS': 'ko'}
ES |= S('Kinky;Timbiriche;Jerry Rivera;Atahualpa Yupanqui;Hermanos Núñez;Los Hermanos Ábalos;Hermanos Simón;Peteco Carabajal;Hermanos Carabajal;Hermanos Díaz;Gustavo "Cuchi" Leguizamón;Eduardo Falú;Ramón Ayala;Ramón Sixto Ríos;José Zavala;Dúo Coplanacu;Raúl Carnota;Ricardo Vilca;Una Ramos;Horacio Banegas;Carlos Guastavino;Eduardo Lagos;Carlos Aguirre;Carlos Baute;El Último de la Fila;Rocío Dúrcal;Ariel Rot;Alejandro Sanz;Divididos;Enrique Iglesias;Carlos Vives y Shakira;Triana;Los Tigres del Norte;Gian Marco;Ritchie Valens;Emmanuel;Silvio Rodríguez;Víctor Jara;Gladys la Bomba Tucumana;Jambao;Mala Fama;Concha Velasco;Illapu;Virus;Karina (España);Los Ángeles Negros;Chino & Nacho;Rosario;Willy Chirino;Monsieur Periné;Lionel García;Leo Dan;Alfredo Zitarrosa;Adamo;La Mosca Tsé-Tsé;La Unión;Rubén Rada;Nino Bravo;Gustavo Cerati;Los Olimareños;Aníbal Sampayo;Poncho Sánchez;Agua Sucia y los Mareados;Grupo Red;Fernando Villalona;Los Shapis;Grupo Néctar;Los Morochucos;Fito Olivares;Javier Girotto')
FR |= S('Khaled;Kendji Girac;Claude François;Léo Ferré;Gilbert Bécaud;Georges Brassens;Michel Jonasz;Renaud;Maxime Le Forestier;Eddy Mitchell;Joe Dassin;Cookie Dingler;Barbara;France Gall;Zazie;Indochine;Nino Ferrer;Bernard Lavilliers;Jean Ferrat;Bourvil;Georges Moustaki;Images;Gilbert Montagné;Julien Clerc;Peter et Sloane;William Sheller;Maître Gims;Diane Dufresne;Charlélie Couture;Vanessa Paradis;Karenn Ziedel')
IT |= S('Modà;Fred Buscaglione;Arisa;Domenico Modugno')
FOLK = S('Atahualpa Yupanqui;Hermanos Núñez;Los Hermanos Ábalos;Hermanos Simón;Peteco Carabajal;Hermanos Carabajal;Hermanos Díaz;Gustavo "Cuchi" Leguizamón;Eduardo Falú;Ramón Ayala;Ramón Sixto Ríos;José Zavala;Dúo Coplanacu;Raúl Carnota;Ricardo Vilca;Una Ramos;Horacio Banegas;Carlos Guastavino;Eduardo Lagos;Carlos Aguirre;Ariel Ramírez;Mercedes Sosa;Violeta Parra;Víctor Jara;Alfredo Zitarrosa;Los Olimareños;Aníbal Sampayo;Illapu;Rolando Alarcón')
ROCKNAC = S('Virus;Divididos;Gustavo Cerati;Ariel Rot;La Mosca Tsé-Tsé;Rubén Rada;Fito Páez;Luis Alberto Spinetta;Sui Generis;Soda Stereo;Andrés Calamaro;Los Rodríguez;Bersuit Vergarabat;Los Fabulosos Cadillacs;Los Auténticos Decadentes;Miguel Mateos;Las Manos de Filippi;Los Caligaris;Piero')
CUMBIA = S('Gladys la Bomba Tucumana;Jambao;Mala Fama;Agua Sucia y los Mareados;Grupo Red;Fito Olivares;Los Shapis;Grupo Néctar;Alcides;Amar Azul;Antonio Ríos;Damas Gratis;Flor de Piedra;Gilda;La Cumbia;La Mona Jiménez;La Nueva Luna;La Sonora Palacios;Leo Mattioli;Los Chakales;Los Guachiturros;Los Hijos del Sol;Los Mirlos;Los Palmeras;Los Sultanes;Pibes Chorros;Ráfaga;Ricky Maravilla;Rodrigo;Walter Olmos;Yerba Brava;Selena;Banda Blanca;Los Diablos Locos')
BOLERO = S('Agustín Lara;Armando Manzanero;Arturo Castro;Bobby Capó;Bola de Nieve;César Portillo de la Luz;Chucho Navarro;Eydie Gormé y Los Panchos;Frank Domínguez;Gabriel Ruiz;Isolina Carrillo;Javier Solís;José Alfredo Jiménez;José Antonio Méndez;Julio Jaramillo;Los Panchos;Los Tres Reyes;Luis Demetrio;Rafael Hernández;Roberto Cantoral;Rolando Laserie;Tomás Méndez;Álvaro Carrillo;Daniel Santos;Olga Guillot')
ROCKES = S('Kinky;El Último de la Fila;Triana;La Unión;Alaska y Dinarama;Antonio Vega;Celtas Cortos;Extremoduro;Fito & Fitipaldis;Gabinete Caligari;Héroes del Silencio;Hombres G;Kiko Veneno;La Fuga;La Guardia;Loquillo;Los Piratas;Los Ronaldos;Los Secretos;M-Clan;Maná;Niños Mutantes;No Te Va Gustar;Pereza;Platero Y Tú;Reincidentes;Rosendo;Tequila;Zoé;Los Surfs')
P_ES = set('el los las del mi tu yo que una por para con sin soy eres esta como cuando donde quien nunca siempre corazon noche hoy ahora vida mas nada todo mujer cancion llorar besame quiero voy hay ojos luna sol calle cielo muy tengo amarte olvidar hasta ay lo sus es te y en'.split())
P_PT = set('voce nao meu minha teu tua coracao saudade um uma pra do da dos das eu sou e na no com mais tem samba deus nos seu sua ai sem ilusao menina'.split())
P_EN = set('the you i my me is of to in your and love it all dont a on we what for be im girl baby like can never one with this that no when time night just get go down up out home good heart about her she he are'.split())

NORM = {'maj': '', 'min': 'm', '7': '7', 'min7': 'm7', 'maj7': 'maj7', '5': '', '1': '', 'sus4': 'sus4', 'maj(9)': 'add9', 'sus4(b7,9)': '7sus4', 'maj6': '6', 'sus4(b7)': '7sus4', 'min9': 'm7', '7(#9)': '7', 'maj9': 'maj7', '11': '7sus4', '9': '9', '13': '9', '5(b7)': '7', 'min11': 'm7', 'sus2': 'sus2', 'maj6(9)': '6', 'dim': 'dim', 'min6': 'm6', 'hdim7': 'm7b5', 'sus4(9)': 'sus4', 'min(9)': 'm', 'aug(b7)': '7', '7(b9)': '7', 'min7(11)': 'm7', 'maj13': 'maj7', 'min(11)': 'm', 'maj(11)': '', 'sus4(b7,9,13)': '7sus4', 'min(b13)': 'm', '7(#11)': '7', 'dim7': 'dim7', 'aug': 'aug', 'sus2(b7)': '7sus4', 'maj7(#11)': 'maj7', 'min13': 'm7', '7(b13)': '7', 'minmaj7': 'm', 'maj9(13,#11)': 'maj7', '7(b9,b13)': '7'}
IGUAL = {'C#': 'Db', 'D#': 'Eb', 'Gb': 'F#', 'G#': 'Ab', 'A#': 'Bb', 'Cb': 'B', 'E#': 'F', 'Fb': 'E', 'B#': 'C'}
def acorde(x):
    m = re.match(r'([A-G][b#]*):([^/]+)', x)
    if not m: return None
    r, k = m[1], m[2]
    if len(r) > 2: return None
    k = NORM.get(k) if k in NORM else NORM.get(k.split('(')[0])
    return None if k is None else IGUAL.get(r, r) + k

PARTE = {'verse': 'E', 'chorus': 'C', 'refrain': 'C', 'pre-chorus': 'P', 'prechorus': 'P', 'pre chorus': 'P', 'bridge': 'U', 'intro': 'I', 'theme': 'E', 'main theme': 'E'}
def billboard():
    ix = {int(r['id']): r for r in csv.DictReader(open(glob.glob(choco + '/partitions/billboard/**/*index.csv', recursive=True)[0]))}
    vistos = set()
    for f in sorted(glob.glob(choco + '/partitions/billboard/raw/original/*/salami_chords.txt')):
        r = ix[int(f.split('/')[-2])]; s = open(f).read(); met = re.search(r'# metre: (\d+)/(\d+)', s)
        if not met or (r['title'], r['artist']) in vistos: continue
        vistos.add((r['title'], r['artist'])); compas = {'4/4': 4, '3/4': 3, '6/8': 6, '12/8': 12, '2/4': 2}.get(met[1] + '/' + met[2])
        if not compas or len(set(re.findall(r'# metre: (\S+)', s))) > 1: continue
        bars, sec, malos, tiempos = [], None, 0, []
        for l in s.split('\n'):
            m = re.match(r"(\d[\d.]*)\t(.*)", l)
            if not m: continue
            q = m[2]; w = re.match(r"(?:[A-Z]'*, )?([a-z][a-z\- ]*)[,(]?", q); etiqueta = w and w[1].strip()
            if etiqueta and not q.startswith('|'): etiqueta = re.sub(r' (one|two|three|four|five|a|b)$', '', etiqueta); sec = (PARTE.get(etiqueta), len(bars))
            elif re.match(r"[A-Z]'*, \|", q): sec = ('?', len(bars))
            cu = re.search(r'\|(.*)\|\s*(?:x(\d+))?', q)
            if not cu: continue
            linea = []
            for b in cu[1].split('|'):
                ac = [acorde(x) for x in b.split() if re.match('[A-G]', x)]
                if re.search(r'\(\d', b): malos += 1
                if not ac and '.' not in b and 'N' not in b: continue
                if None in ac: malos += 1
                ac = [a for a in ac if a]
                if not ac: ac = [bars[-1][1][-1]] if bars else []
                if ac: linea.append([sec, ac])
            tiempos.append((float(m[1]), len(linea) * int(cu[2] or 1))); bars += linea * int(cu[2] or 1)
        if malos > 6 or len(bars) < 12: continue
        ds = sorted((b[0] - a[0]) / a[1] for a, b in zip(tiempos, tiempos[1:]) if a[1] >= 2)   # segundos por compás
        if not ds: continue
        d = ds[len(ds) // 2]; bpm = round({4: 240, 3: 180, 2: 120, 6: 120, 12: 240}[compas] / d)
        yield dict(t=r['title'], a=r['artist'], estilo='', bpm=bpm, compas=compas, bars=[b for b in bars if b[0] and b[0][0]], de='billboard', anio=int(r['chart_date'][:4]), puesto=int(r['peak_rank'] or 100))

def compactar(bars, compas):
    """De la lista de compases a 'E Am F x2 / C ...': cada parte una vez, repeticiones exactas plegadas."""
    grupos = []
    for s, ac in bars:
        ac = [a for i, a in enumerate(ac) if not i or a != ac[i - 1]]
        if len(ac) > 2: ac = [ac[0], ac[len(ac) // 2]] if ac[0] != ac[len(ac) // 2] else [ac[0], ac[-1]]
        if len(ac) == 2 and ac[0] == ac[1]: ac = ac[:1]
        t = ['+'.join(ac)] if compas != 12 else (ac if len(ac) == 2 else ac * 2)
        if grupos and grupos[-1][0] == s: grupos[-1][1].extend(t)
        else: grupos.append([s, list(t)])
    r, nombres, vistos, total = [], {}, set(), 0
    for s, b in grupos:
        k = s[0] if isinstance(s, tuple) else {'i': 'I', 'V': 'E', 'A': 'a', 'B': 'b', 'C': 'c', 'D': 'd'}.get(s, 'a')
        if k == '?' or k in vistos and (k in 'EPCUI' or tuple(b) in nombres): continue
        n = 1
        for p in range(1, len(b) // 2 + 1):
            if len(b) % p == 0 and b == b[:p] * (len(b) // p): n = len(b) // p; b = b[:p]; break
        if n == 1:   # la parte entera dos veces, con el final distinto
            for p in (32, 24, 16, 12, 8):
                if len(b) >= 2 * p and sum(x == y for x, y in zip(b[:p], b[p:2 * p])) >= p - 2: b = b[:p] + b[2 * p:]; break
        if k == 'I' and len(b) * n > 8: n = 1; b = b[:8]
        if tuple(b) in nombres: continue
        while n > 1 and len(b) * n > 16: n -= 1
        if n == 3: n = 2
        if total + len(b) * n > 64:
            q = (64 - total) // 8 * 8
            if q < 8: break
            b = b[:q]; n = 1
        nombres[tuple(b)] = k; vistos.add(k); total += len(b) * n; r.append(f"{k} {' '.join(b)}" + (f' x{n}' if n > 1 else ''))
    letras = {p[0] for p in r if p[0] in 'abcd'}
    if len(letras) == 1 and len(r) == 1: r = ['T' + r[0][1:]]
    return ' / '.join(r), total

def lengua(r):
    a = r['a']; w = set(pal(r['t'])); en, es, pt = len(w & P_EN), len(w & P_ES), len(w & P_PT); t = r['t'].lower()
    base = 'es' if a in ES else 'pt' if a in PT else 'it' if a in IT else 'fr' if a in FR else OTRAS.get(a, 'en')
    if base == 'en': return 'es' if es >= 2 and not en or re.search('[ñ¿¡]', t) else 'pt' if re.search('[ãõ]', t) else 'fr' if re.search(r"\b(je|l'amour|c'est|vous|les)\b", t) and not en else 'en'
    if en >= 2 and not (es if base == 'es' else pt if base == 'pt' else 0) or en >= 3: return 'en'
    if base == 'pt' and re.search('[ñ¿¡]', t): return 'es'
    return base

def estilo(r, l):
    a, e = r['a'], llano(r['estilo'])
    if a in SOUL and l == 'en': return 'soul'
    if a in COUNTRY: return 'country'
    if a in BLUES: return 'blues'
    if a in FOLK: return 'folk'
    if a in ROCKNAC: return 'rocknac'
    if a in CUMBIA or re.search('cumbia|cuarteto', e) and l == 'es': return 'cumbia'
    if l == 'pt' or a in PT: return 'rock' if a in {'Legião Urbana', 'Titãs', 'Pitty', 'Raimundos', 'Os Paralamas do Sucesso', 'Skank', 'Kid Abelha', 'Blitz', 'Xutos & Pontapés'} else 'brasil'
    if a in BOLERO or 'bolero' in e and l == 'es': return 'bolero'
    if a in ROCKES: return 'rock'
    if l == 'es': return 'reggae' if 'regg' in e else 'latino' if re.search('salsa|son|bachata|latin|merengue|cha|tango|vals|mambo|guaracha|samba', e) or 'latin' in r['de'] else 'pop'
    if re.search('regg|ska|rocksteady', e): return 'reggae'
    if re.search('blues', e) and 'rock' not in e: return 'blues'
    if re.search('country', e): return 'country'
    if re.search("soul|funk|r'n'b|rnb|r&b|disco|motown", e): return 'soul'
    if re.search('folk|acoustic', e): return 'acustico'
    if re.search('rock|punk|metal|shuffle|grunge', e): return 'rock'
    return 'pop'
SOUL = S('Aretha Franklin;Marvin Gaye;The Temptations;The Supremes;Four Tops;Otis Redding;Wilson Pickett;Sam & Dave;Sam Cooke;James Brown;The Miracles;Smokey Robinson;Al Green;Bill Withers;Stevie Wonder;Barry White;Chaka Khan;Commodores;Earth, Wind & Fire;Kool & The Gang;The Isley Brothers;The O\'Jays;The Staple Singers;Gladys Knight & The Pips;Etta James;Percy Sledge;Ben E. King;Roberta Flack;Donny Hathaway;Sade;Prince;Rick James;Solomon Burke;Jackie Wilson;Martha & The Vandellas;Mary Wells;Irma Thomas;Diana Ross;Donna Summer;Chic;The Pointer Sisters;Pointer Sisters;The Trammps;Gloria Gaynor;Thelma Houston;Luther Vandross;Sly & The Family Stone;The Jackson 5;The Jacksons;Evelyn "Champagne" King;Isaac Hayes;Edwin Starr;Jimmy Ruffin;The Contours;The Drifters')
COUNTRY = S('Johnny Cash;Willie Nelson;Dolly Parton;Kenny Rogers;Charlie Rich;Waylon Jennings;Marty Robbins;Buck Owens;Johnny Horton;Tom T. Hall;Freddy Fender;Hank Williams;Merle Haggard;George Jones;Patsy Cline;Garth Brooks;Randy Travis;Alan Jackson;Loretta Lynn;Kitty Wells;Lefty Frizzell;Juice Newton;Anne Murray;Glen Campbell;Tanya Tucker;Alabama;Ronnie Milsap;Eddie Rabbitt;The Kendalls;Oak Ridge Boys;Donna Fargo;Dottie West;Don Gibson;Bobby Bare;Ray Price;Jerry Reed;Johnny Lee;Dave Dudley;Roger Miller;Flatt & Scruggs;Roy Drusky')
BLUES = S('B.B. King;Muddy Waters;Howlin\' Wolf;Willie Dixon;John Lee Hooker;Freddie King;Albert King;Little Walter;Jimmy Reed;Buddy Guy;Sonny Boy Williamson;T-Bone Walker;Otis Rush;Lowell Fulson;Little Milton')
BPM = {'folk': 100, 'rock': 116, 'pop': 100, 'brasil': 92, 'bolero': 88, 'soul': 104, 'blues': 92, 'country': 108, 'acustico': 96, 'cumbia': 92, 'latino': 96, 'rocknac': 108, 'reggae': 76}

def puntos(r):
    b = [x[1] for x in r['bars']]; n = len(b); d = len({a for x in b for a in x})
    return (3 if r['bpm'] else 0) + (2 if len({str(x[0]) for x in r['bars']}) > 1 else 0) - 8 * sum(len(x) > 2 for x in b) / n - (6 if n < 12 else 0) - (2 if n > 90 else 0) - max(0, d - 6) * 0.4 + (4 if r['de'] == 'billboard' else 0)

ARREGLO = dict(x.split('=') for x in S("""You really got A=You Really Got Me;I'm So Tired of Bein' Alone=Tired of Being Alone;Dm Do Jeito Que A Vida Quer=Do Jeito Que A Vida Quer;Staying Alive=Stayin' Alive;S. O. S=SOS;Wives=Wives And Lovers;Song=Song 2;Honkey Tonk Woman=Honky Tonk Women;Honky Tonk Woman=Honky Tonk Women;I Can't Get No Satifaction=(I Can't Get No) Satisfaction;I Can't Get No Satisfaction=(I Can't Get No) Satisfaction;Satisfaction=(I Can't Get No) Satisfaction;Jumping Jack Flash=Jumpin' Jack Flash;Voçe e Linda=Você É Linda;Coracao Vagabundo=Coração Vagabundo;Dock Of The Bay=(Sittin' On) The Dock Of The Bay;Sitting On The Dock Of The Bay=(Sittin' On) The Dock Of The Bay;Dani Calirfornia=Dani California;Star Man=Starman;Je Suise Malade=Je Suis Malade;Take Another Piece Of My Heart=Piece of My Heart;Take Another Little Piece Of My Heart=Piece of My Heart;Your Song2=Your Song;Flake2=Flake;It Never Rains In California=It Never Rains In Southern California;Que pasa=Qué pasa;Obsesion=Obsesión;I Dont Wanna=I Don't Wanna;Dont Wanna Be A Fool=Don't Wanna Be a Fool;Cant Let Go=Can't Let Go;Cant Take My Eyes Off You=Can't Take My Eyes Off You;Cant Take My Eyes Off Of You=Can't Take My Eyes Off You;Cant Find My Way Home=Can't Find My Way Home;Agua De Biber=Água de Beber;Agua De Beber=Água de Beber;Aguas De Marco=Águas de Março;Waters Of March=Águas de Março;The Girl From Ipanema=Garota de Ipanema;Favela=O Morro Não Tem Vez;Insensatez=How Insensitive;Zingaro=Retrato em Branco e Preto;Look You Wear, The 1=The Look You Wear;Vivo Sonhando=Vivo Sonhando;Lost Cause SukiW=Lost Cause;Rolling Stone. Weeknd=Rolling Stone;Samba de Orpheus=Samba de Orfeu;Samba De Orfeu=Samba de Orfeu;Black Orpheus=Manhã de Carnaval;Manha De Carnaval=Manhã de Carnaval;Little Boat=O Barquinho;Se Te Olvida=La Mentira (Se Te Olvida);Saw Her Standing There=I Saw Her Standing There;Hide Your Love Away=You've Got To Hide Your Love Away;Long And Winding Road=The Long And Winding Road;I Can' t Stand The Rain=I Can't Stand the Rain;Heard It Through The Grapevine=I Heard It Through The Grapevine;Walk on the wide side=Walk on the Wild Side;Falling In Love=Can't Help Falling In Love;Falling In Love With You=Can't Help Falling In Love;Can't Help Fallin In Love=Can't Help Falling In Love;The Circle Of Life=Circle Of Life;Wrapper Around Your Singer=Wrapped Around Your Finger;Love Foolosophy=Love Foolosophy;Everthing I do=(Everything I Do) I Do It for You;Better Man Than I=Better Man Than I;I Can"t Stop Loving You=I Can't Stop Loving You;Hootchie Kootchie Man=Hoochie Coochie Man;I'm Your Hoochie Coochie Man=Hoochie Coochie Man;I Just Wanna Make Love To You=I Just Want to Make Love to You;Like A Virgin=Like A Virgin;Gods Only Knows=God Only Knows;Boys of Summer=The Boys of Summer;Quando Uma=Quando Uma;Rock With U=Rock With You;The_Power of Love=The Power of Love;Power Of Love=The Power of Love;Mimha Saudade=Minha Saudade;Agua De Tu=Agua De Tu;Esta tarde vi llover Cantada por Manzanero=Esta Tarde Vi Llover;Delirio (Tu mi)=Tú Mi Delirio;Ven Devórame Otra Vez=Ven Devórame Otra Vez;El Fin Del Mundo=El Fin del Mundo;Volver 17=Volver a los 17;1 Esperaré=Esperaré;Un hombre normal (Canta R.Montaner)=Un Hombre Normal;Best Of My Love (The Eagles)=Best of My Love;Yerba Brava=Yerba Brava;24-Kiss=Kiss;Beyond=Beyond;Rikki Don't Loose That Number=Rikki Don't Lose That Number;I.g.y=I.G.Y.;Love Never Felt So God=Love Never Felt So Good;Don't Know Why I Didn't Come=Don't Know Why;02=Baby Be Mine;Quando Una Stella Muore=Quando Una Stella Muore;Killing me softly=Killing Me Softly With His Song;Change is going to come=A Change Is Gonna Come;Change Is Gonna Come=A Change Is Gonna Come;Reach Out=Reach Out I'll Be There;Can't Help Myself=I Can't Help Myself (Sugar Pie, Honey Bunch);Sugarpie Honeybunch=I Can't Help Myself (Sugar Pie, Honey Bunch);Midnight Hour=In the Midnight Hour;Thrill Is Gone, LR Buzz The=The Thrill Is Gone;Natural Woman=(You Make Me Feel Like) A Natural Woman;Your Cheatin' Heart=Your Cheatin' Heart;Take It Easy=Take It Easy;I Should Have Known=I Should Have Known Better;Take Your Hat Off=You Can Leave Your Hat On;Come on eileen=Come On Eileen;Bitch=;Fuck Me Pumps=;Se Te Ve La Tanga=;Himno Del Cucumelo=;El Pussy Cat=;Cocaine=;La Fille du Coupeur de Joints=;Bad For You Demo=;Echoes Part=Echoes;Heart=Heart;Hoy=Hoy;Affirmation=;Just Like Heavan=Just Like Heaven;I Feel The Earth=I Feel The Earth Move;Lança Perfume Pt=Lança Perfume;Moliendo Cafe=Moliendo Café;25 Or 6 To=25 Or 6 To 4;Incompatibiltade De Genios 4.1=Incompatibilidade De Genios;Little Help From Your Friends 2.3=With a Little Help from My Friends;Brandy 2.0=Brandy (You're a Fine Girl);Brown Eyed Girl2=Brown Eyed Girl;41=#41;You Belong To My Heart (k ver)=You Belong To My Heart;Oh Che Sarà_iv=Oh Che Sarà;Always 2=Always;I m Goin  Down=I'm Goin' Down;Guarda che luna (Alfina)=Guarda che luna;Chanson pour l'Auvergnat (in 4)=Chanson pour l'Auvergnat;Space Oddity 2019=Space Oddity;Crazy (Gnarls Barkley)=Crazy;Acute Schizophrenia Paranoia Blues (The Kinks)=Acute Schizophrenia Paranoia Blues;Brooklyn (Owes The Charmer Under Me)=Brooklyn (Owes the Charmer Under Me);Fixing - Berimbau - Consolação=;Berimbau - Consolação=Berimbau;Twistin  The Night Away (From "Innerspace")=Twistin' the Night Away;She's Not There (Carlos Santana Classic)=She's Not There;Happy Birthday (Stevie Wonder)=Happy Birthday;Sometimes I Don't Know What To Feel (add. chords)=Sometimes I Don't Know What To Feel;Avalon (Roxy Music)=Avalon;Personally (Karla Bonoff)=Personally;Best Years Of Our Lives, (The)=The Best Years of Our Lives;Tarzan Boy (From "Teenage Mutant Ninja Turtles III")=Tarzan Boy;Magic - Olivia Newton-John=Magic;Adesso Qui (Nostalgico Presente) F=Adesso Qui (Nostalgico Presente);My She Don't Use Jelly (part)=She Don't Use Jelly;My She Don't Use Jelly=She Don't Use Jelly;Every Part (for Linda)=Every Part;Ladeira da Preguiça (Elis Regina)=Ladeira da Preguiça;This Land Is Your Land (Sharon Jones - Dap-Kings)=This Land Is Your Land;Theme From The Dukes Of Hazzard (Good Ol' Boys)=Good Ol' Boys;Love Potion No 9=Love Potion No. 9;Flor De Nula (Moon Flower)=Flor de Luna (Moonflower);É Isso Aí (the Blowers Daughter)=É Isso Aí;Forever Young (Rod Stewart)=Forever Young;Close To You (They Long To Be)=(They Long to Be) Close to You;Close To You=(They Long to Be) Close to You""").__iter__())
ARREGLO = {clave(k): v for k, v in ARREGLO.items() if clave(k)}
def titulo(t, de):
    if de == 'billboard': return t.strip()
    t = re.sub(r'\s+', ' ', t.replace('⊙', '')).strip()
    t = re.sub(r'^(P\d+\w?|\d+\s*-|Tempo \d+|iA+|8-|A[._](?=[A-Z]))\s*', '', t)
    if re.search(r'\b(p2|p3|pg?\.? ?[23]|2 ?(of|/) ?2|2-2|coda|outro|reharm|pt\.? ?2)\b', t, re.I) or re.search(r'\bP2of2', t): return ''
    t = re.sub(r"\s*[\[(](Tom's|Tommy's|Rock|Country|Shuffle|Jazz-Ballad Swing|Reggae|RS|verify|Stripped|Still Life|double length|p ?\d.*?|P ?\d.*?|Pg\.? ?\d|Demo|DnD|simplified|part|Casuarina|Elis&Tom|Elis|.*Prefab Sprout|.*Steely Dan|.*Beatles|.*Rolling Stones|.*Beach Boys|Prince|Journey|Seal|EWF|ELO|GD|JGB|Capo.*?|.*Jennifer Warnes|Rihanna|featuring.*?|feat.*?|by .*?|for Randy|Aretha Franklin|Chico Buarque|John Denver|The Who|Time:.*?|\d+ bpm|Byrd|Labi|Pink|Lily Allen|Cyndi Lauper|Renato Zero|Silk Sonic|Pink Floyd|Trio Mocotó|Pado Bros|Chediak|Graham Nash.*?|a\.k\.a.*?|Show Italia|Ult Guitar.*?|Ukulele|Sharon Jones|.*D'udda|The Clovers|newman|deep Lick.*?|beginning.*?|last verse.*?|Radio Edit|Rio Movie|Arisa|Danny Brill.*?)[\])]?\s*(?=$|[A-G][b#]?m?$)", ' ', t, flags=re.I).strip()
    t = re.sub(r'\s+-\s*[^-]*$', '', t) if ' -' in t else t
    t = re.sub(r"-\s?(The |)(Beatles|Rolling Stones|Police|Beach Boys|Moody Blues|Troggs|Dire Straits|Don Mclean|Bryan Adams|Jennifer Warnes.*|Travis McCoy.*|Linda|Sola Version|Rev JE|CM.*|double.*)$", '', t, flags=re.I).strip()
    t = re.sub(r"\s+(Giulio.*|Pado Bros|Key of [A-G].*|TODO|riff ver|orig key|in D min|MH|RB\d|Songbook.*|JE|sjr|ABA|ABC.*|A+B+.*|Tom's Arr|JB|\d/\d|1 ?-? ?2|1 de|2 de|p ?1|P1of2|pg|Pt|#|Fgd|gs|w Bridge Hits|Stax|NEW|\(?1x.*|[A-G]b? Maj|\d+-\d+|BARRY WHITE|Gaby Yael|LR Buzz.*|Unplugged|SOL|LA|Syd|Version.*|DIJ|dfb|Bachata Version|Ub40 Version|Piano)$", '', t).strip()
    t = re.sub(r"(?<![\w'] of) (?<!Unforgiven )[1-3]$", '', t) if not re.search(r'(Unforgiven|Song) \d$', t) else t
    t = re.sub(r"(?<=[a-z!?]) ([B-G]b?m?|A[b#]?m?)$", '', t) if len(t) > 6 else t
    t = re.sub(r'\s*\((1x|2x|tab|[A-G][b#]?m?|\d+)\)?$|\s*\[[^\]]*\]?$|-\d$', '', t).strip(' -|*#⊙')
    if t.count('(') > t.count(')'): t = t[:t.rindex('(')].strip()
    return ARREGLO.get(clave(t), t)

temas = collections.defaultdict(list)
for r in json.load(open(elegidas)) + list(billboard()):
    r['a'] = UNIR.get(r['a'], r['a']); r['a'] = re.sub(r'^(Paul McCartney and Wings|Paul McCartney & Wings)$', 'Wings', r['a'])
    if r['de'] != 'billboard' and r['a'] in FUERA or r['compas'] == 9: continue
    r['a'] = re.sub(r',(?=\S)', ' & ', r['a']) if r['de'] == 'billboard' else r['a']
    r['t'] = titulo(r['t'], r['de'])
    if r['t'].isupper() and len(r['t']) > 4 or r['t'].islower(): r['t'] = r['t'].lower().capitalize() if r['a'] in ES | PT | IT | FR else re.sub(r"(^|[\s(])([a-z])", lambda m: m[1] + m[2].upper(), r['t'].lower())
    if len(r['t']) < 2 or re.search(r'medley|\bcomplete?\b|exerc|unknown|untitled|\bpart (2|two)\b|mashup|solo de|\d of \d', r['t'], re.I) or '|' in r['t']: continue
    temas[clave(r['t']), clave(r['a'])].append(r)
# un mismo artista: títulos casi iguales son el mismo tema, y el nombre se escribe siempre igual
import difflib
grafia = collections.defaultdict(collections.Counter)
for (t, a), v in temas.items():
    for r in v: grafia[a][r['a']] += 1 if r['de'] == 'billboard' else 3
por_a = collections.defaultdict(list)
for t, a in temas: por_a[a].append(t)
for a, ts in por_a.items():
    ts.sort(key=lambda t: (-len(temas[t, a]), len(t))); quedan = []
    for t in ts:
        d = next((q for q in quedan if len(t) > 5 and len(q) > 5 and re.sub(r'\D', '', t) == re.sub(r'\D', '', q) and (difflib.SequenceMatcher(None, t, q).ratio() > 0.88 or len(q) > 9 and t.startswith(q) or len(t) > 9 and q.startswith(t))), None)
        if d: temas[d, a] += temas.pop((t, a))
        else: quedan.append(t)
# el mismo título de un autor y de su intérprete: queda el que tiene más hojas
ya = {clave(l.split(' | ')[0]) for l in open(hechas) if ' | ' in l and not l.startswith('#')}; ya_a = {(clave(l.split(' | ')[0]), clave(l.split(' | ')[1])) for l in open(hechas) if l.count(' | ') == 8}
veces = collections.Counter(k[0] for k in temas); hojas = {k: len(v) for k, v in temas.items()}; filas, porque = [], collections.Counter()
for k, v in temas.items():
    if not k[0] or not k[1]: continue
    if k[0] in ya: porque['ya estaba'] += 1; continue
    r = max(v, key=puntos); nombre = collections.Counter(x['t'] for x in v).most_common(1)[0][0]; partes, n = compactar(r['bars'], r['compas'])
    if n < 8 or not partes: porque['corta'] += 1; continue
    acs = {a for p in partes.split(' / ') for b in re.sub(r' x\d+$', '', p[2:]).split() for a in b.split('+')}
    if len(acs) > 16: porque['muchos acordes'] += 1; continue
    l = lengua(r); compas = 6 if r['compas'] == 12 else r['compas']; bb = r['de'] == 'billboard'
    ee = [estilo(x, l) for x in v if x['estilo']]; e = collections.Counter(ee).most_common(1)[0][0] if ee else estilo(r, l)
    bpm = next((x['bpm'] for x in sorted(v, key=puntos, reverse=True) if x['bpm']), 0) or BPM[e]
    while bpm > 170: bpm = round(bpm / 2)
    while bpm < 45: bpm *= 2
    ras = 'isla' if e == 'reggae' and compas == 4 else 'vaiven' if compas in (2, 4) and bpm < 112 and e in ('pop', 'latino', 'cumbia', 'brasil', 'acustico', 'country', 'rocknac') else 'abajo'
    anio = min((x.get('anio') for x in v if x.get('anio')), default='')
    filas.append([nombre, grafia[k[1]].most_common(1)[0][0], str(anio), l, e, str(compas), str(bpm), ras, partes, 'B' if bb else 'I', str(len(v) + max((6 if x['puesto'] <= 10 else 3 if x['puesto'] <= 40 else 1 for x in v if x.get('puesto')), default=0)), veces[k[0]]])
# títulos repetidos entre artistas: se queda sólo el más difundido si los otros tienen una sola hoja
mejor = collections.defaultdict(int)
for f in filas: mejor[clave(f[0])] = max(mejor[clave(f[0])], int(f[10]))
q = []
for f in filas:
    if f[11] > 1 and int(f[10]) < mejor[clave(f[0])] and f[9] == 'I': porque['otra versión'] += 1; continue
    q.append(f[:11])
q.sort(key=lambda f: (llano(f[1]), llano(f[0])))
with open(salida, 'w') as o:
    o.write('# Generado por herramientas/canciones/choco.py a partir de ChoCo (CC BY 4.0). Sólo acordes, compás, velocidad y partes: nunca letra ni melodía.\n# título | artista | año del ranking, si se sabe | idioma | estilo | compás | pulso | rasguido | partes | fuente (I iReal, B Billboard) | difusión\n')
    for f in q: o.write(' | '.join(f) + '\n')
c = lambda i: collections.Counter(f[i] for f in q).most_common(12)
f = q; print(len(q), 'temas', len({f[1] for f in q}), 'artistas', dict(porque)); [print(c(i)) for i in (3, 4, 5, 7, 9)]
