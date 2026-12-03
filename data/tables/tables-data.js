export const TABLE_FILES = [
  "abenteuergilde-auftraege-bronze.json",
  "abenteuergilde-auftraege-gold.json",
  "abenteuergilde-auftraege-nach-tier.json",
  "abenteuergilde-auftraege-platin.json",
  "abenteuergilde-auftraege-silber.json",
  "ereignisse-nacht.json",
  "ereignisse-tempelbrand.json",
  "ortsnamen-baukasten.json",
  "ortsnamen.json",
  "taverne-bauskasten.json",
  "traeume-athene+poseidon.json",
  "traeume-druidin.json",
  "traeume-hera.json",
  "traeume-hestia.json",
  "wanted-bronze.json",
  "wanted-gold.json",
  "wanted-platin.json",
  "wanted-silber.json"
];

export const TABLE_DATA_BY_FILE = {
  "abenteuergilde-auftraege-bronze.json": {
    "1": {
      "id": "AG-001",
      "titel": "Milk that bites",
      "tier": "Bronze",
      "hook": "A dairy company reports that cows, goats and a farm dog suddenly become aggressive and injure milkers.",
      "briefing": "The guild is to secure the animals without slaughtering the herd.The farmer swears there was no wolf, no poison, no strife - only 'sudden madness'.",
      "objectives": [
        "Calm/isolate animals (non-fatal preferred).",
        "Take samples of food, water, house litter, milk.",
        "Collect traces of the origin of aggression (wind direction, watercourse, supply chain)."
      ],
      "complications": [
        "An injured servant is convinced that it is a curse and calls for a priest – which escalates the situation.",
        "The animals react particularly to sound/metal (unconscious trigger of the substance)."
      ],
      "clues": [
        "Food smells normal, but in the potion a short \"film of oil\" shimmers by candlelight.",
        "Fish are dead on the creek above the court, but no one noticed."
      ],
      "outcomes": {
        "success": "Herd survives, first track leads to the stream.",
        "partial": "An animal dies, Bauer turns against the guild.",
        "failure": "Herd breaks out, city guard is switched on."
      }
    },
    "2": {
      "id": "AG-002",
      "titel": "Barking at night",
      "tier": "Bronze",
      "hook": "In a residential neighborhood, dogs attack their owners; the city guard wants to \"clean out all mutts\".",
      "briefing": "The guild is supposed to de-escalate the situation before there is a massacre.",
      "objectives": [
        "Circling and killing dogs without killing.",
        "Witnesses question: first outbreak, weather, smells, supplies.",
        "Bring an affected dog safely for examination."
      ],
      "complications": [
        "A stray network is suspected, although it is only accidentally affected.",
        "Barde spreads a song about 'dog demons' that causes panic."
      ],
      "clues": [
        "The aggression occurs in waves, as if something is “pulling” through the street.",
        "Nearby is a barrel of harmless lamp oil – but it comes from an unknown source."
      ],
      "outcomes": {
        "success": "The guard is holding back; the quartermaster owes the guild a favor.",
        "partial": "A child is injured; reputation of the guild suffers.",
        "failure": "The guard slaughters the animals, traces are lost."
      }
    },
    "3": {
      "id": "AG-003",
      "titel": "The Silent Track",
      "tier": "Bronze",
      "hook": "Hunters report deer attacking without warning – and then fleeing as if they had ‘become awake’.",
      "briefing": "The forester does not want to panic in the village, but there are already deaths.",
      "objectives": [
        "Map forest area: hotspots, wind, water, nests.",
        "Catch live animals for observation.",
        "locate the origin of the substance (source, fungal field, ruin)."
      ],
      "complications": [
        "A monster uses the chaos (e.g. Ettercap, Werewolf Cult, Goblins) – but is not the cause.",
        "Traces are blurred by rain; the substance still remains effective."
      ],
      "clues": [
        "Moss glows for seconds when metal is pulled over it.",
        "An abandoned wagon path leads to a collapsed mine."
      ],
      "outcomes": {
        "success": "Indication of mine/underground as source.",
        "partial": "Monster escapes; villagers blame him.",
        "failure": "Further attacks; hunting ban, conflict with foresters."
      }
    },
    "4": {
      "id": "AG-010",
      "titel": "Small paws, big effect",
      "tier": "Bronze",
      "hook": "A children’s home asks for help: cats become aggressive, children no longer dare to sleep in bedrooms.",
      "briefing": "Emotional mission. Ideal to carry animal madness into civilian populations.",
      "objectives": [
        "Protect children, capture cats, calm down.",
        "Find out if there is a source in the building (cellar, kitchen, toy donations).",
        "Retrace suspicious donation/delivery."
      ],
      "complications": [
        "Donations came from a 'charity foundation' (front organization).",
        "A teacher is falsely accused; social escalation."
      ],
      "clues": [
        "In new toys is a harmless-looking filler that carries the film.",
        "On the boxes: a neutral trademark, not a stray logo."
      ],
      "outcomes": {
        "success": "Track to Foundation/Supply Route.",
        "partial": "Public scandal; Barde uses it.",
        "failure": "Children injured; city calls for tough action."
      }
    },
    "5": {
      "id": "AG-011",
      "titel": "Lost cart",
      "tier": "Bronze",
      "hook": "A merchant cart with tool steel and wage fund has disappeared on the country road.",
      "briefing": "The guild is supposed to find the cart before the goods end up on the black market.",
      "objectives": [
        "Tracing along the route (wheel lanes, campsites, witnesses).",
        "Invading or recovering goods.",
        "Return delivery discreetly (protect the merchant's call)."
      ],
      "complications": [
        "The 'robbers' are dismissed journeymen with real hardship.",
        "A guarded squad of town guards demand bribery."
      ],
      "rewards": [
        "Gold + discount for forging",
        "Contacts in the Trade Guild"
      ]
    },
    "6": {
      "id": "AG-012",
      "titel": "The haunted house at the Brunnen",
      "tier": "Bronze",
      "hook": "Residents report voices and clanging chains from an empty house.",
      "briefing": "No one was hurt, but fear paralyzes the neighborhood.",
      "objectives": [
        "Examine house, find source (mind, fraud, creature).",
        "Banish danger or expose fraudsters.",
        "Reassuring residents."
      ],
      "complications": [
        "It is an elaborate smuggling tunnel under the house.",
        "A real, bound restless being was abused as a deterrent."
      ],
      "rewards": [
        "Thanks to the neighborhood (Safehouse)",
        "Access to smuggling tunnel information"
      ]
    },
    "7": {
      "id": "AG-014",
      "titel": "The Vanished Novize",
      "tier": "Bronze",
      "hook": "A temple asks: A novice has been gone since the night’s watch.",
      "briefing": "The rotating religious council does not want a scandal.",
      "objectives": [
        "Reconstructing the last ways.",
        "Finding novices alive.",
        "Keeping truth discreet or specifically revealing it."
      ],
      "complications": [
        "The novice was not kidnapped, but wanted to collect evidence of corruption.",
        "A rival cult offers ‘help’ against favors."
      ],
      "rewards": [
        "Temple healing/accommodation",
        "A Letter of Audience for the Religious Council"
      ]
    },
    "8": {
      "id": "AG-015",
      "titel": "Tournament of the Three Banners",
      "tier": "Bronze",
      "hook": "Three guilds donate a city tournament; the guild is to act as neutral referees.",
      "briefing": "Officially, festival and sport. Unofficially, there is a threat of beatings and political provocations.",
      "objectives": [
        "Insure competition (not fatal).",
        "Prevent sabotage (poisoning, stolen equipment).",
        "Settle a dispute before it escalates."
      ],
      "complications": [
        "One participant is a disguised nobleman.",
        "A scandal is to be deliberately provoked in order to discredit a guild."
      ],
      "rewards": [
        "Renowned by urban population",
        "A Personal Favor of a Guild Master"
      ]
    },
    "9": {
      "id": "AG-019",
      "titel": "Feathers over the tannery",
      "tier": "Bronze",
      "aushang": "Wanted: reliable adventurers for a surging but resolvable plague over the suedgery. Crows, Moewen and two large ravens attack workers and steal leather marks. Pay for securing the court and returning the stamps.",
      "auftraggeber": "Gerbermaster Halven Trask",
      "briefing": "One order for the blackboard: the animals must be expelled or captured, the cause found and further fades in the tannery prevented.",
      "objectives": [
        "Secure the roof and the yard without killing animals unnecessarily.",
        "Find stolen leather marks or nests.",
        "check the roof pitch, rainfather and waste paths on ruckstaende."
      ],
      "complications": [
        "The Gerbergesellen already accuse a rival workshop.",
        "Street children collect falling brands and sell them on."
      ],
      "clues": [
        "On the roof pitch lies a violet shimmering film.",
        "Several stamps appeared in a pigeonhole near the Faerbergasse."
      ],
      "rewards": [
        "35 GP",
        "Permanent discount for the Suedgerberei",
        "1 set of robust leather goods or leather sheaths of choice"
      ],
      "outcomes": {
        "success": "The tannery resumes operations and a new track leads to the Faerbergasse.",
        "partial": "The yard is secured, but several batches have become unusable.",
        "failure": "The Gerbergilde publicly makes mood against incompetent adventurers."
      }
    },
    "10": {
      "id": "AG-020",
      "titel": "Night shift in the mooring",
      "tier": "Bronze",
      "aushang": "Wanted: Night watch for the East Muehle, rats, a cat and all kinds of small animals tear up flour sacks and attack workers, who finds the cause and keeps the Muehle open, is paid.",
      "auftraggeber": "Muellerin Sera Halm",
      "briefing": "The order is small enough for black board, but urgent: keep a layer long guard, prevent shade and check whether grain, axle lubricants or water have been manipulated.",
      "objectives": [
        "Secure a full night shift in the groehle.",
        "Secure at least one rat or sample alive or undamaged.",
        "grinder, grain storage and lubricant."
      ],
      "complications": [
        "The Mueller has concealed a cheap, questionable supplier.",
        "The motorcycle on full load seems to irritate the animals additionally."
      ],
      "clues": [
        "In the axle lubricant there is fine violet dust.",
        "A sack of grain carries a false trademark."
      ],
      "rewards": [
        "30 GP",
        "Free meals for one week in the East Muehle",
        "A sack of good flour or provisions for travel"
      ],
      "outcomes": {
        "success": "The torment remains open and a trail leads to an intermediate camp.",
        "partial": "The farm is saved, but a whole meal is lost.",
        "failure": "The torment closes for days and the neighborhood loses trust."
      }
    },
    "11": {
      "id": "AG-021",
      "titel": "The Mass of Little Wonders",
      "tier": "Bronze",
      "aushang": "Urgent: help sought for the temple market at the Morgensternplatz, pigeons, rabbits and a blessing lamb behave wildly, children and stadiums must be protected, friendly treatment is desired.",
      "auftraggeber": "Temple Servant Emina",
      "briefing": "This poster is aimed at calm, reliable people. The celebration should not end in panic; sought-after helpers should calm animals, check donations and incense and act discreetly as possible.",
      "objectives": [
        "Bringing children and visitors to safety.",
        "Affected animals calm or capture.",
        "Test the powders, incense and feed."
      ],
      "complications": [
        "A showman unintentionally increases panic with illusions.",
        "A priest speaks prematurely of evil signs."
      ],
      "clues": [
        "Only the new cones of incense trigger strong reactions.",
        "Several donation boxes bear the same neutral merchant's mark."
      ],
      "rewards": [
        "25 GP",
        "Temple blessings or free healing of minor injuries",
        "A Letter of Recommendation to the Religious Council"
      ],
      "outcomes": {
        "success": "The celebration is saved and the donation delivery is secured as a trace.",
        "partial": "The animals are calmed down, but the market is broken off.",
        "failure": "The incident becomes a public scandal."
      }
    },
    "12": {
      "id": "AG-022",
      "titel": "The Apprentice in the Reed",
      "tier": "Bronze",
      "aushang": "Reward for finding a missing apprentice fisherman at the North Pond, geese and frogs attacking the reed frog, and those who find the boy alive and make the shore safe again will be paid.",
      "auftraggeber": "Fishermen's Association Nordteich",
      "briefing": "A typical boarding order: someone is being searched, the area is dangerous but not deadly enough for a major alarm, and contractors are to search the shore and at the same time check whether cowhedrons or water have been manipulated.",
      "objectives": [
        "Finding the apprentice alive.",
        "Map and secure the reed area.",
        "Checking the cods, water and hidden passages."
      ],
      "complications": [
        "Smugglers use the same reed paths and distract themselves.",
        "The apprentice has violated rules himself and conceals something."
      ],
      "clues": [
        "The Koederwuermer smell of alchemical brine.",
        "Near a hidden passage, a violet film shimmers."
      ],
      "rewards": [
        "40 GP",
        "Free fish and raeucherware for several trips",
        "Access to fishing boats at later arrivals"
      ],
      "outcomes": {
        "success": "The apprentice survives and the passage is marked as a new track.",
        "partial": "The apprentice is saved, but the smugglers disappear.",
        "failure": "The shore becomes a closed area and the track is lost."
      }
    },
    "13": {
      "id": "AG-034",
      "titel": "The disappeared bell",
      "tier": "Bronze",
      "aushang": "Reward for the quick recovery of the small bronze bell of the market chapel. Without it, the morning ritual for the feast cannot take place. Discretion is desired.",
      "auftraggeber": "Sister Alke from the market chapel",
      "briefing": "A simple black board order: the bell was stolen or hidden at night, and it is sought by adventurers who secure tracks, bring back the piece and, if possible, do not cause any public scandal.",
      "objectives": [
        "Investigate the location of theft.",
        "Recreate the bell before sunrise or at least before the pageant.",
        "Claims, whether it was simple theft, blackmail or sabotage."
      ],
      "complications": [
        "A poor ex-novize is wrongly suspected.",
        "Several children know more than they want to admit, but have only resold the bell."
      ],
      "clues": [
        "On the bell rope is glued red wax from a truck mark.",
        "A scrap hendler was offered a heavy package in the night."
      ],
      "rewards": [
        "22 GP",
        "A temple blessing for the group",
        "Accommodation and simple healing in the market chapel"
      ],
      "outcomes": {
        "success": "The bell is returned in time and the culprit or principal is identified.",
        "partial": "The bell is found, but only after the feast day.",
        "failure": "The ritual is falling and the market community makes the guild jointly responsible."
      }
    },
    "14": {
      "id": "AG-035",
      "titel": "Gaense at the city gate",
      "tier": "Bronze",
      "aushang": "Wanted: quiet helpers at the East Gate. A flock of Gaense has been blocking the passage since dawn, biting Haendlern and confusing load animals, who are to be driven out or captured without further cripples market traffic.",
      "auftraggeber": "Head of the Goals Rul Tann",
      "briefing": "A small black board order with time pressure: The group is to clear the gate, find out why the Gaense stay there, and prevent guard or Haendler from brutally solve the matter.",
      "objectives": [
        "Then, take the gaenses from the gate or catch them safely.",
        "Injured hands, draughts and passers-by calm down.",
        "Check food scraps, water thighs and carts at the gate on Ausloeser."
      ],
      "complications": [
        "An impatient driver just wants to break through with his car.",
        "One boy claims that the Gaense belonged to him, but conceals where the new food came from."
      ],
      "clues": [
        "In a food bag, violet shimmering dust sticks between oats and bread crumbs.",
        "The animals calm down as soon as they are removed from the metal-fogged trapping grid."
      ],
      "rewards": [
        "28 GP",
        "Free passage for the city gates for smaller messengers",
        "A grateful contact among the gatekeepers"
      ],
      "outcomes": {
        "success": "The gate is opened again and the track leads to a feeder near the Ostgasse.",
        "partial": "The Gaense are driven out, but a cart accident damages goods and reputation.",
        "failure": "The guard kills several animals, the traffic collapses and hints are lost."
      }
    },
    "15": {
      "id": "AG-036",
      "titel": "Copper coins wrong",
      "tier": "Bronze",
      "aushang": "Several people are looking for help: bad copper coins circulating cause disputes, false exchanges and threats.",
      "auftraggeber": "South Lane Merchants' Association",
      "briefing": "A small investigation mission for the blackboard, to track a few verified coins, check the orbits and, if possible, find the false preachers or distributors.",
      "objectives": [
        "Secure at least three verdaeige coins or payers.",
        "Track the orbital path from the market to a source.",
        "Uncover a false message board or distributor."
      ],
      "complications": [
        "An honest shopkeeper has passed the coins unknowingly and fears for his reputation.",
        "The fake merchants work with children as runners."
      ],
      "clues": [
        "The coins sound more blunt and carry tiny edge errors.",
        "Several pieces lead over the same inn and a backyard to the Gerbergasse."
      ],
      "rewards": [
        "20 GP",
        "A gift voucher or discount on goods from Merchants' Lane",
        "A small contact with informants in the market district"
      ],
      "outcomes": {
        "success": "The source of the false coins is discovered and the handsome calm down.",
        "partial": "The distribution stops for the time being, but the Praeger escape.",
        "failure": "The dispute in the market escalates and the guard locks several stadiums."
      }
    },
    "16": {
      "id": "AG-037",
      "titel": "Lights in the old bathhouse",
      "tier": "Bronze",
      "aushang": "The abandoned bathhouse on the east canal shows light, steam and voices again at night, the neighborhood is afraid of haunting or smugglers, and those who clear the matter are paid.",
      "auftraggeber": "Homeowners' Association East Channel",
      "briefing": "A typical black board job for brave curious people, the bathhouse is to be investigated, possible dangers are to be banished and the inhabitants of the area reassured.",
      "objectives": [
        "Enter the bathhouse and find the origin of light and voices.",
        "eliminate or dispel hazards or intruders.",
        "Claim whether it is smuggling, magic or simple taeuschung."
      ],
      "complications": [
        "A part of the building is in danger of collapse.",
        "The supposed ghosts are partly refined mirror and lamp tricks."
      ],
      "clues": [
        "Under the boiler house, a hidden dock leads into old supply gage.",
        "Fresh coal dust shows that it was only recently reheated."
      ],
      "rewards": [
        "24 GP",
        "Access to a secret basement or channel access",
        "Benevolence of the residents on the East Canal"
      ],
      "outcomes": {
        "success": "The cause is cleared and the bathhouse loses its terror.",
        "partial": "The danger is gone, but the backers remain unclear.",
        "failure": "The bathhouse becomes a restricted area and the population continues to increase."
      }
    },
    "17": {
      "id": "AG-038",
      "titel": "Lock lock lock",
      "tier": "Bronze",
      "aushang": "Wanted: reliable helpers for the North Armed Forces. The main lock to the secondary lock has disappeared, and heavy rain is expected. Whoever finds locks or thief gets a reward.",
      "auftraggeber": "Military Master Della Korn",
      "briefing": "A small, clear mission for the blackboard: The group is to find the lost or stolen lock, secure the lock if necessary and clarify whether there has been sabotage.",
      "objectives": [
        "Reconstruct the path of the locksmith.",
        "Securing the lock until it is closed.",
        "Claims, whether it is loss, theft or targeted sabotage."
      ],
      "complications": [
        "Several workers have lied for fear of punishment.",
        "A pickpocket stole the lockstool and then passed it on to someone."
      ],
      "clues": [
        "A broken bronze ridge on the lock plate only fits this lockchair.",
        "A pawnbroker was offered a bleeding leather bag in the night."
      ],
      "rewards": [
        "26 GP",
        "Free passage of weir or locks for future journeys",
        "Contact with the waterproofing systems"
      ],
      "outcomes": {
        "success": "The lock is recovered and the lock remains controllable.",
        "partial": "The lock is secured, but the lock remains disappeared.",
        "failure": "The weir must be broken up and part of the equipment is damaged."
      }
    },
    "18": {
      "id": "AG-040",
      "titel": "The seven signatures",
      "tier": "Bronze",
      "aushang": "A short but urgent messenger service for reliable adventurers: a building contract today still needs seven guild signatures in different quarters, otherwise deadlines and payments expire.",
      "auftraggeber": "Writer Mevia Toll",
      "briefing": "A seemingly simple blackboard assignment that needs good time management, some persuasion and local knowledge, and the group must find the signatories in time and return the document validly.",
      "objectives": [
        "All seven signatories arrive before evening.",
        "Return the document undamaged and valid.",
        "Recognize and avoid possible intentional delays."
      ],
      "complications": [
        "A master will only sign when a small favor is done.",
        "A competitor tries to have the document stolen or exchanged at short notice."
      ],
      "clues": [
        "Two of the signatories were deliberately ordered to wrong places.",
        "The document almost imperceptibly lacks an appendix with an important clause."
      ],
      "rewards": [
        "18 GP",
        "Notarial contact",
        "An officially sealed messenger ID for the city"
      ],
      "outcomes": {
        "success": "The document comes back in time and prevents an expensive dispute.",
        "partial": "The deadline is tight, but an appendix remains questionable.",
        "failure": "The Treaty expires and several groups are angry."
      }
    },
    "19": {
      "id": "AG-041",
      "titel": "The Singing Fountain",
      "tier": "Bronze",
      "aushang": "At the old Lindenbrunnen, voices, songs and flustered names are heard at night. The neighborhood is no longer asleep, and nobody dares to go out after sunset.",
      "auftraggeber": "Neighbourhood Council Lindenplatz",
      "briefing": "A manageable mission for the black board: The group is to keep a night watch at the well, find the source of the song and eliminate possible dangers.",
      "objectives": [
        "Watch a night at the Lindenbrunnen.",
        "Uncover the source of singing or voices.",
        "It is magic, mechanics or fraud behind it."
      ],
      "complications": [
        "Several residents have thrown in small offerings and blurred traces out of superstition.",
        "A juggler uses the fountain sound as cover for secret meetings."
      ],
      "clues": [
        "Below the well edge are hidden fine resonance tubes.",
        "The singing begins only in a certain wind direction."
      ],
      "rewards": [
        "21 GP",
        "Thanks and help from the neighbourhood on Lindenplatz",
        "A small secret path through adjacent Hauser"
      ],
      "outcomes": {
        "success": "The fountain is disenchanted or exposed and the place becomes calm again.",
        "partial": "The singing ends, but the actual user escapes.",
        "failure": "The place is considered cursed and the inhabitants make the situation worse."
      }
    },
    "20": {
      "id": "AG-017",
      "titel": "The Lost Contract",
      "tier": "Bronze",
      "hook": "A notarially sealed contract for a large construction project was stolen.",
      "briefing": "Without a contract, there is a threat of legal dispute between guilds and nobility.",
      "objectives": [
        "Investigate the location of theft (who had access?).",
        "Retrieve the contract or have a copy legally confirmed.",
        "Identify the thief (without public embarrassment, if desired)."
      ],
      "complications": [
        "The contract contains a secret clause for financing the succession to the throne.",
        "The thief does not want money, but extortion."
      ],
      "rewards": [
        "Gold + Legal Contacts",
        "A seal that opens doors"
      ]
    },
    "id": "abenteuergilde-auftraege-bronze",
    "titel": "Adventurers' Guild Jobs (Bronze)",
    "description": "Bronze contracts of the Adventurer Guild as a peculiar random table with full order entries.",
    "tier": "Bronze",
    "dice": 20,
    "parts": false
  },
  "abenteuergilde-auftraege-gold.json": {
    "1": {
      "id": "AG-007",
      "titel": "The smell that no one smells",
      "tier": "Gold",
      "hook": "Several quarters report aggressive animals at the same time, as if a wave is passing through the city.",
      "briefing": "The guild is given special powers to quickly find the cause before the general has the city sealed off.",
      "objectives": [
        "Triangulate hotspots (times, wind, noise, water lines).",
        "Identify a 'trigger' that activates the substance (bells, forging hammers, fireworks).",
        "Localize and stop source without mass panic."
      ],
      "complications": [
        "Strays spread deliberately false hotspots to bind SC.",
        "The puppeteer offers 'help' - against favors."
      ],
      "clues": [
        "The waves correlate with a van that travels routes in the morning.",
        "An inconspicuous powder is distributed when paving the streets."
      ],
      "outcomes": {
        "success": "Source/distributor identified; access to main plot possible.",
        "partial": "Source known, but perpetrator escapes.",
        "failure": "Curfew; Guild under suspicion."
      }
    },
    "2": {
      "id": "AG-008",
      "titel": "The Invisible Pranke",
      "tier": "Gold",
      "hook": "A monster (e.g. Manticore, Basilisk, Owlbear) becomes unusually aggressive near the city and draws other animals with him.",
      "briefing": "The guard wants to hunt it, and the guild has to find out if it is being 'hunted' or something is doing it.",
      "objectives": [
        "Monsters do not kill, but expel/catch to investigate cause.",
        "Collect traces of substance on claws/fur.",
        "Find connection between Monsterroute and city hotspots."
      ],
      "complications": [
        "Monsters react to magic especially strongly; spells can escalate it.",
        "The King's bodyguard urges rapid execution."
      ],
      "clues": [
        "The fur is covered by the same invisible film as on the ponds.",
        "The monster avoids certain stones/metals (indication of antidotes)."
      ],
      "outcomes": {
        "success": "Antidote/shield material discovered.",
        "partial": "Monster escapes injured; becomes even more dangerous.",
        "failure": "Monster killed; most important sample lost."
      }
    },
    "3": {
      "id": "AG-028",
      "titel": "The Song of the Quiet City",
      "tier": "Gold",
      "aushang": "Special order: several quarters report aggressive animals at the bell and clock beats on the same night. The guild is looking for experienced teams to quietly enlighten a possible city-wide release system. High pay.",
      "auftraggeber": "The Adventurer Guild itself, with special power of attorney",
      "briefing": "This is a real black board gold order: several clues must be checked in parallel, sound sources compared and a possible release system localized before the city tips into a state of emergency.",
      "objectives": [
        "Matching time points, sound sources and hotspots.",
        "Identify the triggering melody or frequency.",
        "Shut down the transmitting system without creating mass panic."
      ],
      "complications": [
        "False melodies are deliberately circulated.",
        "Influential citizens refuse access to their doors or halls."
      ],
      "clues": [
        "The same four-note sequence appears in several quarters.",
        "Several sound bodies come from the same foundry."
      ],
      "rewards": [
        "220 GP",
        "Special priority for future guild contracts",
        "A favour of the quartermaster of the guild"
      ],
      "outcomes": {
        "success": "The acoustic release system is located and decommissioned.",
        "partial": "The melody is known, but the mobile transmitter escapes.",
        "failure": "A curfew comes into effect and others benefit from it."
      }
    },
    "4": {
      "id": "AG-029",
      "titel": "Hunting for the distributor",
      "tier": "Gold",
      "aushang": "Special search: a courier is sought with delivery lists for oil, dust, feed batches and road materials. Target person caught alive is preferred. High reward and confidentiality guaranteed.",
      "auftraggeber": "Adventurer Guild in agreement with confidential bodies",
      "briefing": "A gold order for the board: The courier must be identified, tracked and captured as much as possible alive before other factions silence him.",
      "objectives": [
        "Identify and track the courier.",
        "Secure documents, cover names and money flows.",
        "Designate the closest contact point or contracting entity."
      ],
      "complications": [
        "Several groups want to kill the courier instead of questioning.",
        "There are luggage bags and intentionally false lists."
      ],
      "clues": [
        "A waterproof notebook works with color codes instead of names.",
        "Several harmless city services appear on the same lists."
      ],
      "rewards": [
        "240 GP",
        "Access to small-scale confiscated equipment",
        "Priority treatment by the guild management on political issues"
      ],
      "outcomes": {
        "success": "A resilient distribution network is uncovered.",
        "partial": "The courier dies, but his documents are preserved.",
        "failure": "The courier disappears, and all hotspots change abruptly."
      }
    },
    "5": {
      "id": "AG-030",
      "titel": "The False Decree",
      "tier": "Gold",
      "aushang": "Urgent review of an alleged royal decree: animal culls, Quarantaene and special guard powers were ordered, and reliable investigators are sought to verify authenticity and prevent unlawful execution.",
      "auftraggeber": "Adventurer Guild, noted by the seal of the chief writer",
      "briefing": "This is a board order with political explosive power: paper, seal and chain of messengers must be checked, enforcement must be delayed if necessary and the Faelscher or beneficiary must be found.",
      "objectives": [
        "Check seals, wax, paper and messenger chain.",
        "Stop or delay enforcement.",
        "identifying faelschers or political beneficiaries."
      ],
      "complications": [
        "Some function carriers want to use the decree unchecked.",
        "Too open a course of action makes the guild appear as an enemy of the state."
      ],
      "clues": [
        "The wax is not in line with archival pieces.",
        "The messenger route leads over an abandoned law firm."
      ],
      "rewards": [
        "230 GP",
        "Archive access or notarial assistance through contacts with law firms",
        "An official discharge letter for later conflict situations"
      ],
      "outcomes": {
        "success": "The falsehood is proven and a cleansing action is prevented.",
        "partial": "The enforcement stops, but the backmenen elude.",
        "failure": "The false provision comes into effect and creates fait accompli."
      }
    },
    "6": {
      "id": "AG-031",
      "titel": "Under the pavement",
      "tier": "Gold",
      "aushang": "Special command for underground mixing chambers, hints of secret lines under the streets carrying back shores in wells, canals and warehouses, only experienced teams are available.",
      "auftraggeber": "Adventurer Guild with Special Access Right",
      "briefing": "A black board for big projects: find access, secure the facility, check Geraete and Faesser and bring as much as possible reliable evidence on clients and distribution routes.",
      "objectives": [
        "Find access to the main chamber.",
        "Fiber, pipes and mixed devices.",
        "Collect evidence on client, logistics and triggers."
      ],
      "complications": [
        "The plant can flood itself or explode.",
        "Some workers act under compulsion and should be secured as much as possible alive."
      ],
      "clues": [
        "Bronze pipes connect known hotspots.",
        "Faessers are grouped by animal species and Ausloeser."
      ],
      "rewards": [
        "260 GP",
        "Percentage of confiscated goods or material worth 40 GP",
        "Greater reputation within the guild"
      ],
      "outcomes": {
        "success": "The main source is switched off and the network is exposed.",
        "partial": "The source is destroyed, but the quilts behind it remain in the dark.",
        "failure": "The chamber is flooded and almost all evidence is lost."
      }
    },
    "7": {
      "id": "AG-032",
      "titel": "The Black Audience",
      "tier": "Gold",
      "aushang": "Covert deployment. There is evidence of a secret meeting involving guild, temple, guard and underworld representatives being manipulated at the same time, seeking discreet, resilient teams for infiltration and evidence-keeping.",
      "auftraggeber": "Secret Committee of the Adventurer Guild",
      "briefing": "A gold order for the blackboard, but only for guarded people: intrusion, securing names and distinguishing who is Taeter and who is merely blackmailed.",
      "objectives": [
        "Infiltrate or eavesdrop on the meeting.",
        "Differentiate the guilty from the merely blackmailed.",
        "Escape with names, documents or evidence."
      ],
      "complications": [
        "Not all participants are there voluntarily.",
        "A broker in the background works with charity fronts."
      ],
      "clues": [
        "Each faction received a different disaster story as an invitation.",
        "Several delivery and donation routes result in the same strawmenner."
      ],
      "rewards": [
        "250 GP",
        "Political protection by the guild",
        "Unique access to a secret whistleblower network"
      ],
      "outcomes": {
        "success": "The political structure behind the plot is becoming visible.",
        "partial": "Some names are secured, but the locksmith figure remains hidden.",
        "failure": "The guild itself is compromised."
      }
    },
    "8": {
      "id": "AG-033",
      "titel": "The King's Chest",
      "tier": "Gold",
      "aushang": "Special assignment. A rare beast showcase is to be secretly moved to a secure facility after a pet keeper disappears and several cages are manipulated, only experienced teams come forward.",
      "auftraggeber": "Adventurer Guild on behalf of a kingly stable master",
      "briefing": "A gold order with political weight: The group is to secure the beast facility, find the missing caretaker, examine the baffle mechanics and clarify whether someone wants to abuse the animals as a distributor for a farm scandal.",
      "objectives": [
        "Secure porous, locks and calming protocols.",
        "Find the missing nurse or his records.",
        "Identify manipulated care oils, food or sound signs.",
        "Prevent an escalation in the court or a public animal hunt."
      ],
      "complications": [
        "A royal guardian wants to kill the most dangerous animals immediately.",
        "A court official tries to seal the plant in front of the guild.",
        "At least one animal has not been conditioned badly, but specifically for certain signals."
      ],
      "clues": [
        "Multiple bowl bars carry the same reactive oil as previous hotspots.",
        "In the notebook of the caregiver are delivery marks, which also appear in feed and road material lists.",
        "A bell sequence from the court garden dispels unrest, although it officially serves only ceremonies."
      ],
      "rewards": [
        "270 GP",
        "Ensure access to the house or farm for later investigations",
        "A Discreet Favor of an Influential Court Contact"
      ],
      "outcomes": {
        "success": "The facility remains under control, the caretaker or his evidence is secured and a court trail leads deeper into the plot.",
        "partial": "The animals are rescued, but a responsible person escapes with important documents.",
        "failure": "An outbreak forces a public hunt and the court uses disaster against the guild."
      }
    },
    "9": {
      "id": "AG-046",
      "titel": "The Red Register",
      "tier": "Gold",
      "aushang": "Special order only for experienced teams: a hidden book guide on food, oils and protection funds is to be salvaged in a secure warehouse.",
      "auftraggeber": "Adventurer Guild, on the direction of the leadership",
      "briefing": "A black board gold order with clear objectives: intrusion, securing registers, stating living witnesses if possible and protecting the contents before underworld or guard cleansing the matter.",
      "objectives": [
        "Enter the warehouse.",
        "keep registers, payment lists and samples.",
        "Identify or determine at least one responsible person."
      ],
      "complications": [
        "The warehouse is double-secured: against thieves and against betrayals from within.",
        "A fire plan is designed to destroy evidence in danger."
      ],
      "clues": [
        "Several lists link seemingly harmless handslers to a ring.",
        "A red column indicates special destinations and target animals."
      ],
      "rewards": [
        "245 GP",
        "Confiscated goods worth 30 GP",
        "A direct favor of the guild management"
      ],
      "outcomes": {
        "success": "The register provides hard evidence and names.",
        "partial": "The lists are secured, but those responsible escape.",
        "failure": "The warehouse burns out and the evidence is almost completely lost."
      }
    },
    "10": {
      "id": "AG-047",
      "titel": "The mask of the chamberer",
      "tier": "Gold",
      "aushang": "A special commission: At a court mask festival, accounts, seals and extortion material are to change hands. An experienced group is sought for silent observation, securing and uncovering of the mastermind.",
      "auftraggeber": "Adventurer Guild over a hidden court contact",
      "briefing": "A gold order for discreet specialists, the group is to infiltrate a mask festival, prevent or control the handover and obtain as robust information as possible about clients and recipients.",
      "objectives": [
        "They are given access to the feast or its servant paths.",
        "Identify the documents, seals or lists to be submitted.",
        "Expose the mastermind or the recipient and secure evidence."
      ],
      "complications": [
        "Several guests wear identical masks and double roles.",
        "A harmless scandal can cover up the actual business.",
        "Early intervention makes the crucial connection disappear."
      ],
      "clues": [
        "The Kemmerer uses a second, unofficial signet ring for secret accounts.",
        "A serving route through the conservatory is only opened for very specific guests."
      ],
      "rewards": [
        "255 GP",
        "A court passport for later investigations",
        "Goodwill or debt letter of an important court contact"
      ],
      "outcomes": {
        "success": "The transfer is controlled or prevented, and an important court track is ensured.",
        "partial": "Evidence is recovered, but the chief mastermind escapes.",
        "failure": "The festival ends in political scandal and the group is judged under suspicion."
      }
    },
    "id": "abenteuergilde-auftraege-gold",
    "titel": "Adventurers' Guild Jobs (Gold)",
    "description": "Gold contracts of the Adventurer Guild as a peculiar random table with full order entries.",
    "tier": "Gold",
    "dice": 10,
    "parts": false
  },
  "abenteuergilde-auftraege-nach-tier.json": {
    "id": "abenteuergilde-auftraege-nach-tier",
    "titel": "Adventurers' Guild Jobs by Rank",
    "description": "Roll on the appropriate rank table for a complete Adventurers' Guild job.",
    "tiers": {
      "Bronze": {
        "1": {
          "id": "AG-001",
          "titel": "Milk that bites",
          "tier": "Bronze",
          "hook": "A dairy company reports that cows, goats and a farm dog suddenly become aggressive and injure milkers.",
          "briefing": "The guild is to secure the animals without slaughtering the herd.The farmer swears there was no wolf, no poison, no strife - only 'sudden madness'.",
          "objectives": [
            "Calm/isolate animals (non-fatal preferred).",
            "Take samples of food, water, house litter, milk.",
            "Collect traces of the origin of aggression (wind direction, watercourse, supply chain)."
          ],
          "complications": [
            "A wounded servant is convinced it is a curse and calls for a priest - which escalates the situation.",
            "The animals react particularly to sound/metal (unconscious trigger of the substance)."
          ],
          "clues": [
            "Food smells normal, but in the potion a short \"film of oil\" shimmers by candlelight.",
            "Fish are dead on the creek above the court, but no one noticed."
          ],
          "outcomes": {
            "success": "Herd survives, first track leads to the stream.",
            "partial": "An animal dies, Bauer turns against the guild.",
            "failure": "Herd breaks out, city guard is switched on."
          }
        },
        "2": {
          "id": "AG-002",
          "titel": "Barking at night",
          "tier": "Bronze",
          "hook": "In a residential neighborhood, dogs attack their owners; the city guard wants to \"clean out all mutts\".",
          "briefing": "The guild is supposed to de-escalate the situation before there is a massacre.",
          "objectives": [
            "Circling and killing dogs without killing.",
            "Witnesses question: first outbreak, weather, smells, supplies.",
            "Bring an affected dog safely for examination."
          ],
          "complications": [
            "A stray network is suspected, although it is only accidentally affected.",
            "Barde spreads a song about 'dog demons' that causes panic."
          ],
          "clues": [
            "The aggression occurs in waves, as if something is “pulling” through the street.",
            "Nearby is a barrel of harmless lamp oil - but it comes from an unknown source."
          ],
          "outcomes": {
            "success": "The guard is holding back; the quartermaster owes the guild a favor.",
            "partial": "A child is injured; reputation of the guild suffers.",
            "failure": "The guard slaughters the animals, traces are lost."
          }
        },
        "3": {
          "id": "AG-003",
          "titel": "The Silent Track",
          "tier": "Bronze",
          "hook": "Hunters report deer attacking without warning – and then fleeing as if they had ‘become awake’.",
          "briefing": "The forester does not want to panic in the village, but there are already deaths.",
          "objectives": [
            "Map forest area: hotspots, wind, water, nests.",
            "Catch live animals for observation.",
            "locate the origin of the substance (source, fungal field, ruin)."
          ],
          "complications": [
            "A monster uses the chaos (e.g. Ettercap, Werewolf Cult, Goblins) - but is not the cause.",
            "Traces are blurred by rain; the substance still remains effective."
          ],
          "clues": [
            "Moss glows for seconds when metal is pulled over it.",
            "An abandoned wagon path leads to a collapsed mine."
          ],
          "outcomes": {
            "success": "Indication of mine/underground as source.",
            "partial": "Monster escapes; villagers blame him.",
            "failure": "Further attacks; hunting ban, conflict with foresters."
          }
        },
        "4": {
          "id": "AG-010",
          "titel": "Small paws, big effect",
          "tier": "Bronze",
          "hook": "A children’s home asks for help: cats become aggressive, children no longer dare to sleep in bedrooms.",
          "briefing": "Emotional mission. Ideal to carry animal madness into civilian populations.",
          "objectives": [
            "Protect children, capture cats, calm down.",
            "Find out if there is a source in the building (cellar, kitchen, toy donations).",
            "Retrace suspicious donation/delivery."
          ],
          "complications": [
            "Donations came from a 'charity foundation' (front organization).",
            "A teacher is falsely accused; social escalation."
          ],
          "clues": [
            "In new toys is a harmless-looking filler that carries the film.",
            "On the boxes: a neutral trademark, not a stray logo."
          ],
          "outcomes": {
            "success": "Track to Foundation/Supply Route.",
            "partial": "Public scandal; Barde uses it.",
            "failure": "Children injured; city calls for tough action."
          }
        },
        "5": {
          "id": "AG-011",
          "titel": "Lost cart",
          "tier": "Bronze",
          "hook": "A merchant cart with tool steel and wage fund has disappeared on the country road.",
          "briefing": "The guild is supposed to find the cart before the goods end up on the black market.",
          "objectives": [
            "Tracing along the route (wheel lanes, campsites, witnesses).",
            "Invading or recovering goods.",
            "Return delivery discreetly (protect the merchant's call)."
          ],
          "complications": [
            "The 'robbers' are dismissed journeymen with real hardship.",
            "A guarded squad of town guards demand bribery."
          ],
          "rewards": [
            "Gold + discount for forging",
            "Contacts in the Trade Guild"
          ]
        },
        "6": {
          "id": "AG-012",
          "titel": "The haunted house at the Brunnen",
          "tier": "Bronze",
          "hook": "Residents report voices and clanging chains from an empty house.",
          "briefing": "No one was hurt, but fear paralyzes the neighborhood.",
          "objectives": [
            "Examine house, find source (mind, fraud, creature).",
            "Banish danger or expose fraudsters.",
            "Reassuring residents."
          ],
          "complications": [
            "It is an elaborate smuggling tunnel under the house.",
            "A real, bound restless being was abused as a deterrent."
          ],
          "rewards": [
            "Thanks to the neighborhood (Safehouse)",
            "Access to smuggling tunnel information"
          ]
        },
        "7": {
          "id": "AG-014",
          "titel": "The Vanished Novize",
          "tier": "Bronze",
          "hook": "A temple asks: A novice has been gone since the night’s watch.",
          "briefing": "The rotating religious council does not want a scandal.",
          "objectives": [
            "Reconstructing the last ways.",
            "Finding novices alive.",
            "Keeping truth discreet or specifically revealing it."
          ],
          "complications": [
            "The novice was not kidnapped, but wanted to collect evidence of corruption.",
            "A rival cult offers ‘help’ against favors."
          ],
          "rewards": [
            "Temple healing/accommodation",
            "A Letter of Audience for the Religious Council"
          ]
        },
        "8": {
          "id": "AG-015",
          "titel": "Tournament of the Three Banners",
          "tier": "Bronze",
          "hook": "Three guilds donate a city tournament; the guild is to act as neutral referees.",
          "briefing": "Officially, festival and sport. Unofficially, there is a threat of beatings and political provocations.",
          "objectives": [
            "Insure competition (not fatal).",
            "Prevent sabotage (poisoning, stolen equipment).",
            "Settle a dispute before it escalates."
          ],
          "complications": [
            "One participant is a disguised nobleman.",
            "A scandal is to be deliberately provoked in order to discredit a guild."
          ],
          "rewards": [
            "Renowned by urban population",
            "A Personal Favor of a Guild Master"
          ]
        },
        "9": {
          "id": "AG-019",
          "titel": "Feathers over the tannery",
          "tier": "Bronze",
          "aushang": "Wanted: reliable adventurers for a surging but resolvable plague over the suedgery. Crows, Moewen and two large ravens attack workers and steal leather marks. Pay for securing the court and returning the stamps.",
          "auftraggeber": "Gerbermaster Halven Trask",
          "briefing": "One order for the blackboard: the animals must be expelled or captured, the cause found and further fades in the tannery prevented.",
          "objectives": [
            "Secure the roof and the yard without killing animals unnecessarily.",
            "Find stolen leather marks or nests.",
            "check the roof pitch, rainfather and waste paths on ruckstaende."
          ],
          "complications": [
            "The Gerbergesellen already accuse a rival workshop.",
            "Street children collect falling brands and sell them on."
          ],
          "clues": [
            "On the roof pitch lies a violet shimmering film.",
            "Several stamps appeared in a pigeonhole near the Faerbergasse."
          ],
          "rewards": [
            "35 GP",
            "Permanent discount for the Suedgerberei",
            "1 set of robust leather goods or leather sheaths of choice"
          ],
          "outcomes": {
            "success": "The tannery resumes operations and a new track leads to the Faerbergasse.",
            "partial": "The yard is secured, but several batches have become unusable.",
            "failure": "The Gerbergilde publicly makes mood against incompetent adventurers."
          }
        },
        "10": {
          "id": "AG-020",
          "titel": "Night shift in the mooring",
          "tier": "Bronze",
          "aushang": "Wanted: Night watch for the East Muehle, rats, a cat and all kinds of small animals tear up flour sacks and attack workers, who finds the cause and keeps the Muehle open, is paid.",
          "auftraggeber": "Muellerin Sera Halm",
          "briefing": "The order is small enough for black board, but urgent: keep a layer long guard, prevent shade and check whether grain, axle lubricants or water have been manipulated.",
          "objectives": [
            "Secure a full night shift in the groehle.",
            "Secure at least one rat or sample alive or undamaged.",
            "grinder, grain storage and lubricant."
          ],
          "complications": [
            "The Mueller has concealed a cheap, questionable supplier.",
            "The motorcycle on full load seems to irritate the animals additionally."
          ],
          "clues": [
            "In the axle lubricant there is fine violet dust.",
            "A sack of grain carries a false trademark."
          ],
          "rewards": [
            "30 GP",
            "Free meals for one week in the East Muehle",
            "A sack of good flour or provisions for travel"
          ],
          "outcomes": {
            "success": "The torment remains open and a trail leads to an intermediate camp.",
            "partial": "The farm is saved, but a whole meal is lost.",
            "failure": "The torment closes for days and the neighborhood loses trust."
          }
        },
        "11": {
          "id": "AG-021",
          "titel": "The Mass of Little Wonders",
          "tier": "Bronze",
          "aushang": "Urgent: help sought for the temple market at the Morgensternplatz, pigeons, rabbits and a blessing lamb behave wildly, children and stadiums must be protected, friendly treatment is desired.",
          "auftraggeber": "Temple Servant Emina",
          "briefing": "This poster is aimed at calm, reliable people. The celebration should not end in panic; sought-after helpers should calm animals, check donations and incense and act discreetly as possible.",
          "objectives": [
            "Bringing children and visitors to safety.",
            "Affected animals calm or capture.",
            "Test the powders, incense and feed."
          ],
          "complications": [
            "A showman unintentionally increases panic with illusions.",
            "A priest speaks prematurely of evil signs."
          ],
          "clues": [
            "Only the new cones of incense trigger strong reactions.",
            "Several donation boxes bear the same neutral merchant's mark."
          ],
          "rewards": [
            "25 GP",
            "Temple blessings or free healing of minor injuries",
            "A Letter of Recommendation to the Religious Council"
          ],
          "outcomes": {
            "success": "The celebration is saved and the donation delivery is secured as a trace.",
            "partial": "The animals are calmed down, but the market is broken off.",
            "failure": "The incident becomes a public scandal."
          }
        },
        "12": {
          "id": "AG-022",
          "titel": "The Apprentice in the Reed",
          "tier": "Bronze",
          "aushang": "Reward for finding a missing apprentice fisherman at the North Pond, geese and frogs attacking the reed frog, and those who find the boy alive and make the shore safe again will be paid.",
          "auftraggeber": "Fishermen's Association Nordteich",
          "briefing": "A typical boarding order: someone is being searched, the area is dangerous but not deadly enough for a major alarm, and contractors are to search the shore and at the same time check whether cowhedrons or water have been manipulated.",
          "objectives": [
            "Finding the apprentice alive.",
            "Map and secure the reed area.",
            "Checking the cods, water and hidden passages."
          ],
          "complications": [
            "Smugglers use the same reed paths and distract themselves.",
            "The apprentice has violated rules himself and conceals something."
          ],
          "clues": [
            "The Koederwuermer smell of alchemical brine.",
            "Near a hidden passage, a violet film shimmers."
          ],
          "rewards": [
            "40 GP",
            "Free fish and raeucherware for several trips",
            "Access to fishing boats at later arrivals"
          ],
          "outcomes": {
            "success": "The apprentice survives and the passage is marked as a new track.",
            "partial": "The apprentice is saved, but the smugglers disappear.",
            "failure": "The shore becomes a closed area and the track is lost."
          }
        },
        "13": {
          "id": "AG-034",
          "titel": "The disappeared bell",
          "tier": "Bronze",
          "aushang": "Reward for the quick recovery of the small bronze bell of the market chapel. Without it, the morning ritual for the feast cannot take place. Discretion is desired.",
          "auftraggeber": "Sister Alke from the market chapel",
          "briefing": "A simple black board order: the bell was stolen or hidden at night, and it is sought by adventurers who secure tracks, bring back the piece and, if possible, do not cause any public scandal.",
          "objectives": [
            "Investigate the location of theft.",
            "Recreate the bell before sunrise or at least before the pageant.",
            "Claims, whether it was simple theft, blackmail or sabotage."
          ],
          "complications": [
            "A poor ex-novize is wrongly suspected.",
            "Several children know more than they want to admit, but have only resold the bell."
          ],
          "clues": [
            "On the bell rope is glued red wax from a truck mark.",
            "A scrap hendler was offered a heavy package in the night."
          ],
          "rewards": [
            "22 GP",
            "A temple blessing for the group",
            "Accommodation and simple healing in the market chapel"
          ],
          "outcomes": {
            "success": "The bell is returned in time and the culprit or principal is identified.",
            "partial": "The bell is found, but only after the feast day.",
            "failure": "The ritual is falling and the market community makes the guild jointly responsible."
          }
        },
        "14": {
          "id": "AG-035",
          "titel": "Gaense at the city gate",
          "tier": "Bronze",
          "aushang": "Wanted: quiet helpers at the East Gate. A flock of Gaense has been blocking the passage since dawn, biting Haendlern and confusing load animals, who are to be driven out or captured without further cripples market traffic.",
          "auftraggeber": "Head of the Goals Rul Tann",
          "briefing": "A small black board order with time pressure: The group is to clear the gate, find out why the Gaense stay there, and prevent guard or Haendler from brutally solve the matter.",
          "objectives": [
            "Then, take the gaenses from the gate or catch them safely.",
            "Injured hands, draughts and passers-by calm down.",
            "Check food scraps, water thighs and carts at the gate on Ausloeser."
          ],
          "complications": [
            "An impatient driver just wants to break through with his car.",
            "One boy claims that the Gaense belonged to him, but conceals where the new food came from."
          ],
          "clues": [
            "In a food bag, violet shimmering dust sticks between oats and bread crumbs.",
            "The animals calm down as soon as they are removed from the metal-fogged trapping grid."
          ],
          "rewards": [
            "28 GP",
            "Free passage for the city gates for smaller messengers",
            "A grateful contact among the gatekeepers"
          ],
          "outcomes": {
            "success": "The gate is opened again and the track leads to a feeder near the Ostgasse.",
            "partial": "The Gaense are driven out, but a cart accident damages goods and reputation.",
            "failure": "The guard kills several animals, the traffic collapses and hints are lost."
          }
        },
        "15": {
          "id": "AG-036",
          "titel": "Copper coins wrong",
          "tier": "Bronze",
          "aushang": "Several people are looking for help: bad copper coins circulating cause disputes, false exchanges and threats.",
          "auftraggeber": "South Lane Merchants' Association",
          "briefing": "A small investigation mission for the blackboard, to track a few verified coins, check the orbits and, if possible, find the false preachers or distributors.",
          "objectives": [
            "Secure at least three verdaeige coins or payers.",
            "Track the orbital path from the market to a source.",
            "Uncover a false message board or distributor."
          ],
          "complications": [
            "An honest shopkeeper has passed the coins unknowingly and fears for his reputation.",
            "The fake merchants work with children as runners."
          ],
          "clues": [
            "The coins sound more blunt and carry tiny edge errors.",
            "Several pieces lead over the same inn and a backyard to the Gerbergasse."
          ],
          "rewards": [
            "20 GP",
            "A gift voucher or discount on goods from Merchants' Lane",
            "A small contact with informants in the market district"
          ],
          "outcomes": {
            "success": "The source of the false coins is discovered and the handsome calm down.",
            "partial": "The distribution stops for the time being, but the Praeger escape.",
            "failure": "The dispute in the market escalates and the guard locks several stadiums."
          }
        },
        "16": {
          "id": "AG-037",
          "titel": "Lights in the old bathhouse",
          "tier": "Bronze",
          "aushang": "The abandoned bathhouse on the east canal shows light, steam and voices again at night, the neighborhood is afraid of haunting or smugglers, and those who clear the matter are paid.",
          "auftraggeber": "Homeowners' Association East Channel",
          "briefing": "A typical black board job for brave curious people, the bathhouse is to be investigated, possible dangers are to be banished and the inhabitants of the area reassured.",
          "objectives": [
            "Enter the bathhouse and find the origin of light and voices.",
            "eliminate or dispel hazards or intruders.",
            "Claim whether it is smuggling, magic or simple taeuschung."
          ],
          "complications": [
            "A part of the building is in danger of collapse.",
            "The supposed ghosts are partly refined mirror and lamp tricks."
          ],
          "clues": [
            "Under the boiler house, a hidden dock leads into old supply gage.",
            "Fresh coal dust shows that it was only recently reheated."
          ],
          "rewards": [
            "24 GP",
            "Access to a secret basement or channel access",
            "Benevolence of the residents on the East Canal"
          ],
          "outcomes": {
            "success": "The cause is cleared and the bathhouse loses its terror.",
            "partial": "The danger is gone, but the backers remain unclear.",
            "failure": "The bathhouse becomes a restricted area and the population continues to increase."
          }
        },
        "17": {
          "id": "AG-038",
          "titel": "Lock lock lock",
          "tier": "Bronze",
          "aushang": "Wanted: reliable helpers for the North Armed Forces. The main lock to the secondary lock has disappeared, and heavy rain is expected. Whoever finds locks or thief gets a reward.",
          "auftraggeber": "Military Master Della Korn",
          "briefing": "A small, clear mission for the blackboard: The group is to find the lost or stolen lock, secure the lock if necessary and clarify whether there has been sabotage.",
          "objectives": [
            "Reconstruct the path of the locksmith.",
            "Securing the lock until it is closed.",
            "Claims, whether it is loss, theft or targeted sabotage."
          ],
          "complications": [
            "Several workers have lied for fear of punishment.",
            "A pickpocket stole the lockstool and then passed it on to someone."
          ],
          "clues": [
            "A broken bronze ridge on the lock plate only fits this lockchair.",
            "A pawnbroker was offered a bleeding leather bag in the night."
          ],
          "rewards": [
            "26 GP",
            "Free passage of weir or locks for future journeys",
            "Contact with the waterproofing systems"
          ],
          "outcomes": {
            "success": "The lock is recovered and the lock remains controllable.",
            "partial": "The lock is secured, but the lock remains disappeared.",
            "failure": "The weir must be broken up and part of the equipment is damaged."
          }
        },
        "18": {
          "id": "AG-040",
          "titel": "The seven signatures",
          "tier": "Bronze",
          "aushang": "A short but urgent messenger service for reliable adventurers: a building contract today still needs seven guild signatures in different quarters, otherwise deadlines and payments expire.",
          "auftraggeber": "Writer Mevia Toll",
          "briefing": "A seemingly simple blackboard assignment that needs good time management, some persuasion and local knowledge, and the group must find the signatories in time and return the document validly.",
          "objectives": [
            "All seven signatories arrive before evening.",
            "Return the document undamaged and valid.",
            "Recognize and avoid possible intentional delays."
          ],
          "complications": [
            "A master will only sign when a small favor is done.",
            "A competitor tries to have the document stolen or exchanged at short notice."
          ],
          "clues": [
            "Two of the signatories were deliberately ordered to wrong places.",
            "The document almost imperceptibly lacks an appendix with an important clause."
          ],
          "rewards": [
            "18 GP",
            "Notarial contact",
            "An officially sealed messenger ID for the city"
          ],
          "outcomes": {
            "success": "The document comes back in time and prevents an expensive dispute.",
            "partial": "The deadline is tight, but an appendix remains questionable.",
            "failure": "The Treaty expires and several groups are angry."
          }
        },
        "19": {
          "id": "AG-041",
          "titel": "The Singing Fountain",
          "tier": "Bronze",
          "aushang": "At the old Lindenbrunnen, voices, songs and flustered names are heard at night. The neighborhood is no longer asleep, and nobody dares to go out after sunset.",
          "auftraggeber": "Neighbourhood Council Lindenplatz",
          "briefing": "A manageable mission for the black board: The group is to keep a night watch at the well, find the source of the song and eliminate possible dangers.",
          "objectives": [
            "Watch a night at the Lindenbrunnen.",
            "Uncover the source of singing or voices.",
            "It is magic, mechanics or fraud behind it."
          ],
          "complications": [
            "Several residents have thrown in small offerings and blurred traces out of superstition.",
            "A juggler uses the fountain sound as cover for secret meetings."
          ],
          "clues": [
            "Below the well edge are hidden fine resonance tubes.",
            "The singing begins only in a certain wind direction."
          ],
          "rewards": [
            "21 GP",
            "Thanks and help from the neighbourhood on Lindenplatz",
            "A small secret path through adjacent Hauser"
          ],
          "outcomes": {
            "success": "The fountain is disenchanted or exposed and the place becomes calm again.",
            "partial": "The singing ends, but the actual user escapes.",
            "failure": "The place is considered cursed and the inhabitants make the situation worse."
          }
        },
        "20": {
          "id": "AG-017",
          "titel": "The Lost Contract",
          "tier": "Bronze",
          "hook": "A notarially sealed contract for a large construction project was stolen.",
          "briefing": "Without a contract, there is a threat of legal dispute between guilds and nobility.",
          "objectives": [
            "Investigate the location of theft (who had access?).",
            "Retrieve the contract or have a copy legally confirmed.",
            "Identify the thief (without public embarrassment, if desired)."
          ],
          "complications": [
            "The contract contains a secret clause for financing the succession to the throne.",
            "The thief does not want money, but extortion."
          ],
          "rewards": [
            "Gold + Legal Contacts",
            "A seal that opens doors"
          ]
        },
        "id": "zufallstabelle-bronze-auftraege-am-schwarzen-brett",
        "titel": "Random table bronze contracts on the black board",
        "description": "Table for bronze contracts on the blackboard of the Adventurer Guild. Each line of table contains the full order.",
        "dice": 20,
        "parts": false
      },
      "Silber": {
        "1": {
          "id": "AG-004",
          "titel": "The barn of screams",
          "tier": "Silver",
          "hook": "A whole court is locked; from the barn you hear noise, but no one dares to enter.",
          "briefing": "The animals inside are going crazy. The owner has disappeared.",
          "objectives": [
            "Securing barn, saving animals, avoiding fire.",
            "Finding the missing owner.",
            "Connect to supply chains (feed distributors, stable masters)."
          ],
          "complications": [
            "An alchemical device in the hay soil emits irregular vapor.",
            "The owner was in debt; underworld interests meddle with."
          ],
          "clues": [
            "An inconspicuous gray dust in cracks - briefly visible under UV/fairy light.",
            "A delivery note with a false seal."
          ],
          "outcomes": {
            "success": "Equipment/dust secured; trace to feed dealer.",
            "partial": "Barn damaged; claim for compensation.",
            "failure": "Fire; City Guard takes over and seals everything."
          }
        },
        "2": {
          "id": "AG-005",
          "titel": "Battlefield of the hooves",
          "tier": "Silver",
          "hook": "At the market race day, horses go crazy, run into the crowd, trample stalls.",
          "briefing": "The guild must protect the crowd and find out why tournament horses are affected.",
          "objectives": [
            "Horses stop (nets, calming, barriers).",
            "Inspect stables: saddle, water, hay, hoof oil.",
            "Identify suspects in the crowd (saboteurs, dealers, guard)."
          ],
          "complications": [
            "The general uses the opportunity for more guard presence and curfews.",
            "A competitor publicly accuses the craftsman candidate."
          ],
          "clues": [
            "Husband oil comes from a new batch; odor neutral but temperature dependent.",
            "A stable boy was bribed to use 'just a little bit of oil'."
          ],
          "outcomes": {
            "success": "Evidence of manipulated supply chain.",
            "partial": "Nobles injured; political pressure increases.",
            "failure": "Market collapses; mistrust of guild."
          }
        },
        "3": {
          "id": "AG-006",
          "titel": "Fever in the fish pond",
          "tier": "Silver",
          "hook": "Fish die in the fish ponds on the outskirts of the city, and water birds attack people.",
          "briefing": "The water guards fear pestilence; the temple calls for purification.",
          "objectives": [
            "Find water source upstream.",
            "Take samples and deliver them to the magical university.",
            "They drive wild birds without killing them."
          ],
          "complications": [
            "A mill owner blocks access (fear of guilt).",
            "The substance is invisible to humanoids, but causes hallucinations in monsters."
          ],
          "clues": [
            "On the shoreline is an invisible film that reacts to salt.",
            "An underground drain leads towards old workshop canals."
          ],
          "outcomes": {
            "success": "Track into sewers/old workshops.",
            "partial": "University calls for quarantine; trade suffers.",
            "failure": "Temple declares it a divine wrath; riots."
          }
        },
        "4": {
          "id": "AG-009",
          "titel": "Masters' examination",
          "tier": "Silver",
          "hook": "The Craftsman Guild asks the guild for neutral observers for the selection metrics - after sabotage incidents.",
          "briefing": "Officially, it's about fairness. Unofficially, some masters fear that the strays will hijack the process.",
          "objectives": [
            "Secure test stations (material, tools, orders).",
            "Document irregularities without taking sides.",
            "Catch a saboteur in the act."
          ],
          "complications": [
            "The craftsman candidate is helpful and competent; rivals seem paranoid.",
            "The general uses every scandal to put the city guard in the guild."
          ],
          "clues": [
            "Sabotage method matches animal precipitation (same substance in lubricating oil/dust).",
            "An exam room has tiny scratch marks in paw shape, but only as a marker for Dead Drop."
          ],
          "outcomes": {
            "success": "Evidence of manipulation; political leverage against strays.",
            "partial": "Evidence is not enough, but suspicion is growing.",
            "failure": "Guild splits; ceremony becomes riskier."
          }
        },
        "5": {
          "id": "AG-013",
          "titel": "Scroll from the University",
          "tier": "Silver",
          "hook": "The magical university needs escorts for an artifact transport convoy.",
          "briefing": "A professor doesn’t want to say anything about the charge, but the route is delicate.",
          "objectives": [
            "Accompanying the convoy inconspicuously.",
            "Prevent or fend off ambush.",
            "Find out who betrayed the route."
          ],
          "complications": [
            "A student has secretly traveled (and triggers problems).",
            "A magic interference impulse temporarily overrides protective spells."
          ],
          "rewards": [
            "Access to library resources",
            "A unique magic service (Identify/Remove Curse etc.)"
          ]
        },
        "6": {
          "id": "AG-016",
          "titel": "Border fire",
          "tier": "Silver",
          "hook": "At the northern border, signal fires burn wrongly; a fort reports infiltration.",
          "briefing": "The general wants to get a quick clarification before panic arises.",
          "objectives": [
            "Travel to the Fort and check the situation.",
            "Find saboteurs (traces, codes, insiders).",
            "Repair/secure signal network."
          ],
          "complications": [
            "The commander on the ground is loyal to the general, not the king.",
            "The 'saboteurs' are refugees seeking protection."
          ],
          "rewards": [
            "Military equipment",
            "A letter of recommendation (or hostility) from the general"
          ]
        },
        "7": {
          "id": "AG-018",
          "titel": "Shadows over the Theater",
          "tier": "Silver",
          "hook": "A theater director asks: Someone sabotages performances with illusion magic.",
          "briefing": "The theater is politically important - there opinions are made.",
          "objectives": [
            "Debunk saboteur (backstage, rehearsals, audience space).",
            "Save the performance without panic.",
            "Exposing the motive: money, politics, revenge."
          ],
          "complications": [
            "The saboteur is a celebrated artist with immunity by patron.",
            "A real, dangerous illusion derailed (panic stamp)."
          ],
          "rewards": [
            "Influence in the cultural scene",
            "Information on rumor campaigns (Bard network)"
          ]
        },
        "8": {
          "id": "AG-023",
          "titel": "Smoke over the doors",
          "tier": "Silver",
          "aushang": "Wanted: discreet, capable adventurers for the Botanical Garden. Bees, peacocks and ornamentals are out of the way, and from a garage haze rises at night. No public panic, good pay.",
          "auftraggeber": "Administrator of the Botanical Garden, on behalf of the Foerderkreis",
          "briefing": "A silver order for people with a steady hand: visitors must be protected, the garage examined and the cause of the haze determined without bringing the powerful donors against the guild.",
          "objectives": [
            "Secure or evacuate visitors and staff.",
            "Weakness, watering and duenger testing.",
            "Secure a haze sample for examination."
          ],
          "complications": [
            "The garden management conceals illegal acceleration attempts with plants.",
            "A beekeeper uses the situation for accusations against rivals."
          ],
          "clues": [
            "The reaction is increased under heat and high humidity.",
            "A hidden pipe system leads to an old herb clove."
          ],
          "rewards": [
            "80 GP",
            "Rare herbs or seeds worth 25 GP",
            "A favour of the botanical Foerderkreis"
          ],
          "outcomes": {
            "success": "The herb clove is unmasked as a distribution point.",
            "partial": "The garden is closed, but those responsible escape for the time being.",
            "failure": "The evidence is destroyed and the garden is politically sealed."
          }
        },
        "9": {
          "id": "AG-024",
          "titel": "The Bell in the Shaft",
          "tier": "Silver",
          "aushang": "Mining order: bats, pit ponies and goats go off when the alarm bell strikes. Resilient people are sought to secure the foerder stollen and clear up in the shaft. Danger allowance included.",
          "auftraggeber": "Quarry and Ore Community on the Nordgrat",
          "briefing": "The clients do not want to shut down the company until there is clarity. Adventurers are supposed to protect animals and workers, check sound sources and document possible sabotage.",
          "objectives": [
            "Ensure stables and foerder roads.",
            "Bell, cable pulls and ore dust deposits.",
            "Soothe animals or remove them from the critical tunnel section."
          ],
          "complications": [
            "A foremen is falsifying security reports.",
            "A secondary shaft is partially enclosed."
          ],
          "clues": [
            "On the bell-joch sits a reactive back stand.",
            "The most violent reactions occur only in a certain side stroll."
          ],
          "rewards": [
            "90 GP",
            "Mining allowance in ore or raw metal valued at 20 GP",
            "Preferential right of transport or accommodation on the Nordgrat"
          ],
          "outcomes": {
            "success": "The resonance source is detected and a deeper sabotage trace is secured.",
            "partial": "Operation is continuing, but the problem has only been contained.",
            "failure": "A new collapse destroys traces and costs trust."
          }
        },
        "10": {
          "id": "AG-025",
          "titel": "The Weir on the Black Bach",
          "tier": "Silver",
          "aushang": "Eels, otters and waterbirds behave aggressively, locks jamming and flooding threaten to flood.",
          "auftraggeber": "West German water clay",
          "briefing": "This is a task for the board, because speed counts: The weir must be secured, but at the same time water samples and possible feed lines should be documented.",
          "objectives": [
            "operate locks or stabilize them as necessary.",
            "Then, the water is turned up and down.",
            "Compare factory cans and metal contacts."
          ],
          "complications": [
            "Mueller and Faerber block each other's trains.",
            "A city council hastily calls for the opening of all locks."
          ],
          "clues": [
            "The purple film sits especially where still water touches metal.",
            "A side channel leads into old workshop wolves."
          ],
          "rewards": [
            "85 GP",
            "Free passage for later travel",
            "Letter of thanks from the water-creamers"
          ],
          "outcomes": {
            "success": "The workshop wolves are discovered as an important trace.",
            "partial": "The weir is holding, but the ills and trade are suffering.",
            "failure": "A quarter is flooded and the evidence sinks into chaos."
          }
        },
        "11": {
          "id": "AG-026",
          "titel": "False feed, false oath",
          "tier": "Silver",
          "aushang": "Discreet assistance in the military depot is sought, unreliable dogs, barn falcons and messenger pigeons are being sought, neutral adventurers who undertake procurement and food testing are expected to remain silent.",
          "auftraggeber": "Quartermaster Office, unofficially over a warehouse manager",
          "briefing": "A classic silver order for blackboards with a political note: The depository should remain functional, but someone must check the deliveries and prove possible bribery.",
          "objectives": [
            "Test feed stores, water and care oils.",
            "Secure at least one affected batch.",
            "Track delivery route and procurement chain."
          ],
          "complications": [
            "An officer tries to make incriminating evidence disappear.",
            "Any delay is considered an attack on operational readiness."
          ],
          "clues": [
            "Only one new emergency charge is affected.",
            "Several forms carry the same Faelscherhand."
          ],
          "rewards": [
            "95 GP",
            "Militarizations and arrows or bolts for a group",
            "A military permit for restricted zones"
          ],
          "outcomes": {
            "success": "Corruption in procurement is proven.",
            "partial": "The animals are saved, but the office deports guilt.",
            "failure": "Messenger routes collapse and the depot is closed."
          }
        },
        "12": {
          "id": "AG-027",
          "titel": "The Menagerie of the Collector",
          "tier": "Silver",
          "aushang": "Discreet use in a collector's home, exotic animals became aggressive during pre-flight, prudent people with experience in beast management are sought, and silence is rewarded.",
          "auftraggeber": "Administrator of the House of Veler, on behalf of the collector",
          "briefing": "The order is incredibly fine for a black board, but clear: secure the property, enclose animals and find out whether chest care, food or a guest is responsible.",
          "objectives": [
            "Contain or divert animals that have escaped.",
            "Inspect the feed chamber, kaefigschloesser and nursing ointments.",
            "Involuntarily interrogate staff and guests."
          ],
          "complications": [
            "The collector wants to cover up every scandal.",
            "A guest in the chaos wants to steal a rare animal."
          ],
          "clues": [
            "Several kaefigschloesser wear reactive oil.",
            "A new perfume seems to irritate the animals additionally."
          ],
          "rewards": [
            "100 GP",
            "A valuable but uncritical curiosity from the collection",
            "Invitation or Nameingang in better circles"
          ],
          "outcomes": {
            "success": "Care oil and perfume provide a resilient connection route.",
            "partial": "The property remains quiet, but the client expresses silence.",
            "failure": "An animal escapes to the city and shifts all attention."
          }
        },
        "13": {
          "id": "AG-042",
          "titel": "The Cold Archive",
          "tier": "Silver",
          "aushang": "Wanted: reliable adventurers for the city archives; several important files have iced, resorted or disappeared overnight; the archive needs discreet help before advice and guilds find out.",
          "auftraggeber": "Archivist Tessa Mare",
          "briefing": "An investigative silver order, which is to secure the archive, find missing files and check whether it is magic, theft or sabotage by an insider.",
          "objectives": [
            "Secure the affected archive room.",
            "Identify missing or manipulated files.",
            "Finding the burglary or magic path."
          ],
          "complications": [
            "An archivist has covered up mistakes himself and provides false information.",
            "A frost magic has made protective seals partly unreadable."
          ],
          "clues": [
            "Only certain rows of cabinets are affected, and all contain construction or delivery contracts.",
            "On a basement window, residues of alchemical maturation stick."
          ],
          "rewards": [
            "82 GP",
            "Archive access for later research",
            "A certified copy of a rare plan or registry"
          ],
          "outcomes": {
            "success": "The files are secured and a theft pattern becomes visible.",
            "partial": "The damage is limited, but an important file remains.",
            "failure": "The archive is sealed and the political situation is deteriorating."
          }
        },
        "14": {
          "id": "AG-043",
          "titel": "The Caravan of Silent Hooves",
          "tier": "Silver",
          "aushang": "Wanted: experienced companion for a caravan whose draft animals hardly make sounds since two nights, but then suddenly panic. Goods and animals are valuable; discreet examination is desirable.",
          "auftraggeber": "Master of Caravan Jara Venn",
          "briefing": "A silver order between escort and investigation, the group is supposed to take the caravan safely to the nearest transhipment point, find out the cause of the strange animal behavior and decide whether a competitor or a batch of deliveries is behind it.",
          "objectives": [
            "Caravan, drivers and train animals on the risked route.",
            "feed, hoof care, dishes and water fibers.",
            "Identify the last transshipment point or a saboteur."
          ],
          "complications": [
            "A part of the caravan guard secretly works for a rival knight.",
            "The animals react to certain whistles and metal clays with delayed panic."
          ],
          "clues": [
            "Several husks have an odorless, reactive oil.",
            "The quietest animals were all trodden at the same well."
          ],
          "rewards": [
            "98 GP",
            "Transportation place for a later journey",
            "Trade contact with caravans and transhipment areas"
          ],
          "outcomes": {
            "success": "The caravan reaches its destination and a transhipment point is digestible as a distribution point.",
            "partial": "The goods arrive, but an animal is lost and the saboteur escapes.",
            "failure": "The caravan disperses on the road, and several traces disappear with the cargo."
          }
        },
        "15": {
          "id": "AG-044",
          "titel": "The red bricks",
          "tier": "Silver",
          "aushang": "Special order for the bauhuette: a new shipment of red bricks bursts in heat, grows camphouse owners and makes workers sick. Cause unknown. Resilient people are sought for investigation.",
          "auftraggeber": "Bauhuette der Stadt",
          "briefing": "A silver order with a material and sabotage focus, the group is tasked with examining warehouses, kilns and delivery routes, preventing further shales and determining whether the bricks have been intentionally manipulated.",
          "objectives": [
            "Securing the bearing and furnace area.",
            "Compare delivered bricks with old batches.",
            "Check the delivery route, brands and burning logs."
          ],
          "complications": [
            "A construction project for an influential client is waiting for exactly these stones.",
            "The master of the oven tries to disguise his own negligence as sabotage."
          ],
          "clues": [
            "Only the youngest batches show a violet dark core.",
            "Several carts were transhipped at the same intermediate station."
          ],
          "rewards": [
            "86 GP",
            "Building contacts and storage aid",
            "Building materials or craftsman assistance worth 20 GP"
          ],
          "outcomes": {
            "success": "The rotten batches are recognized and the intermediate station is digested.",
            "partial": "Further disruptions are prevented, but the supply chain remains lukewarm.",
            "failure": "A warehouse fire or collapse makes the situation worse."
          }
        },
        "16": {
          "id": "AG-045",
          "titel": "In the shadow of the arena",
          "tier": "Silver",
          "aushang": "A neutral group is sought to ensure that the preparation and investigation of possible sabotage before the start of the game.",
          "auftraggeber": "Arena manager Selka Dorn",
          "briefing": "A silver order with public risk: the arena must not sink into chaos. The contractors should secure back rooms, find saboteurs and save the games or cancel them.",
          "objectives": [
            "Secure the back room, the chambers and price warehouse.",
            "Missing points and manipulated lists.",
            "Identify possible saboteurs among staff, bettorship or fighters."
          ],
          "complications": [
            "Bettors are betting on a scandal and sting the investigation.",
            "A famous gladiator protects a proven weapon master."
          ],
          "clues": [
            "Several start lists were modified with almost identical handwriting.",
            "A winning blade appears in the pawn register of a nearby house."
          ],
          "rewards": [
            "92 GP",
            "Free Entry and Contacts to the Arena",
            "Betting vouchers or stadium stamps worth 15 GP"
          ],
          "outcomes": {
            "success": "The games remain controllable and a sabotage path is revealed.",
            "partial": "The arena remains open, but a public incident damages the guild's reputation.",
            "failure": "The games end in scandal and the track is bought up by betting makers."
          }
        },
        "id": "zufallstabelle-silber-auftraege-am-schwarzen-brett",
        "titel": "Random Table Silver Contracts on the Black Board",
        "description": "Table for silver contracts on the blackboard of the Adventurer Guild. Each line of table contains the full order.",
        "dice": 16,
        "parts": false
      },
      "Gold": {
        "1": {
          "id": "AG-007",
          "titel": "The smell that no one smells",
          "tier": "Gold",
          "hook": "Several quarters report aggressive animals at the same time, as if a wave is passing through the city.",
          "briefing": "The guild is given special powers to quickly find the cause before the general has the city sealed off.",
          "objectives": [
            "Triangulate hotspots (times, wind, noise, water lines).",
            "Identify a 'trigger' that activates the substance (bells, forging hammers, fireworks).",
            "Localize and stop source without mass panic."
          ],
          "complications": [
            "Strays spread deliberately false hotspots to bind SC.",
            "The puppeteer offers 'help' - against favors."
          ],
          "clues": [
            "The waves correlate with a van that travels routes in the morning.",
            "An inconspicuous powder is distributed when paving the streets."
          ],
          "outcomes": {
            "success": "Source/distributor identified; access to main plot possible.",
            "partial": "Source known, but perpetrator escapes.",
            "failure": "Curfew; Guild under suspicion."
          }
        },
        "2": {
          "id": "AG-008",
          "titel": "The Invisible Pranke",
          "tier": "Gold",
          "hook": "A monster (e.g. Manticore, Basilisk, Owlbear) becomes unusually aggressive near the city and draws other animals with him.",
          "briefing": "The guard wants to hunt it, and the guild has to find out if it is being 'hunted' or something is doing it.",
          "objectives": [
            "Monsters do not kill, but expel/catch to investigate cause.",
            "Collect traces of substance on claws/fur.",
            "Find connection between Monsterroute and city hotspots."
          ],
          "complications": [
            "Monsters react to magic especially strongly; spells can escalate it.",
            "The King's bodyguard urges rapid execution."
          ],
          "clues": [
            "The fur is covered by the same invisible film as on the ponds.",
            "The monster avoids certain stones/metals (indication of antidotes)."
          ],
          "outcomes": {
            "success": "Antidote/shield material discovered.",
            "partial": "Monster escapes injured; becomes even more dangerous.",
            "failure": "Monster killed; most important sample lost."
          }
        },
        "3": {
          "id": "AG-028",
          "titel": "The Song of the Quiet City",
          "tier": "Gold",
          "aushang": "Special order: several quarters report aggressive animals at the bell and clock beats on the same night. The guild is looking for experienced teams to quietly enlighten a possible city-wide release system. High pay.",
          "auftraggeber": "The Adventurer Guild itself, with special power of attorney",
          "briefing": "This is a real black board gold order: several clues must be checked in parallel, sound sources compared and a possible release system localized before the city tips into a state of emergency.",
          "objectives": [
            "Matching time points, sound sources and hotspots.",
            "Identify the triggering melody or frequency.",
            "Shut down the transmitting system without creating mass panic."
          ],
          "complications": [
            "False melodies are deliberately circulated.",
            "Influential citizens refuse access to their doors or halls."
          ],
          "clues": [
            "The same four-note sequence appears in several quarters.",
            "Several sound bodies come from the same foundry."
          ],
          "rewards": [
            "220 GP",
            "Special priority for future guild contracts",
            "A favour of the quartermaster of the guild"
          ],
          "outcomes": {
            "success": "The acoustic release system is located and decommissioned.",
            "partial": "The melody is known, but the mobile transmitter escapes.",
            "failure": "A curfew comes into effect and others benefit from it."
          }
        },
        "4": {
          "id": "AG-029",
          "titel": "Hunting for the distributor",
          "tier": "Gold",
          "aushang": "Special search: a courier is sought with delivery lists for oil, dust, feed batches and road materials. Target person caught alive is preferred. High reward and confidentiality guaranteed.",
          "auftraggeber": "Adventurer Guild in agreement with confidential bodies",
          "briefing": "A gold order for the board: The courier must be identified, tracked and captured as much as possible alive before other factions silence him.",
          "objectives": [
            "Identify and track the courier.",
            "Secure documents, cover names and money flows.",
            "Designate the closest contact point or contracting entity."
          ],
          "complications": [
            "Several groups want to kill the courier instead of questioning.",
            "There are luggage bags and intentionally false lists."
          ],
          "clues": [
            "A waterproof notebook works with color codes instead of names.",
            "Several harmless city services appear on the same lists."
          ],
          "rewards": [
            "240 GP",
            "Access to small-scale confiscated equipment",
            "Priority treatment by the guild management on political issues"
          ],
          "outcomes": {
            "success": "A resilient distribution network is uncovered.",
            "partial": "The courier dies, but his documents are preserved.",
            "failure": "The courier disappears, and all hotspots change abruptly."
          }
        },
        "5": {
          "id": "AG-030",
          "titel": "The False Decree",
          "tier": "Gold",
          "aushang": "Urgent review of an alleged royal decree: animal culls, Quarantaene and special guard powers were ordered, and reliable investigators are sought to verify authenticity and prevent unlawful execution.",
          "auftraggeber": "Adventurer Guild, noted by the seal of the chief writer",
          "briefing": "This is a board order with political explosive power: paper, seal and chain of messengers must be checked, enforcement must be delayed if necessary and the Faelscher or beneficiary must be found.",
          "objectives": [
            "Check seals, wax, paper and messenger chain.",
            "Stop or delay enforcement.",
            "identifying faelschers or political beneficiaries."
          ],
          "complications": [
            "Some function carriers want to use the decree unchecked.",
            "Too open a course of action makes the guild appear as an enemy of the state."
          ],
          "clues": [
            "The wax is not in line with archival pieces.",
            "The messenger route leads over an abandoned law firm."
          ],
          "rewards": [
            "230 GP",
            "Archive access or notarial assistance through contacts with law firms",
            "An official discharge letter for later conflict situations"
          ],
          "outcomes": {
            "success": "The falsehood is proven and a cleansing action is prevented.",
            "partial": "The enforcement stops, but the backmenen elude.",
            "failure": "The false provision comes into effect and creates fait accompli."
          }
        },
        "6": {
          "id": "AG-031",
          "titel": "Under the pavement",
          "tier": "Gold",
          "aushang": "Special command for underground mixing chambers, hints of secret lines under the streets carrying back shores in wells, canals and warehouses, only experienced teams are available.",
          "auftraggeber": "Adventurer Guild with Special Access Right",
          "briefing": "A black board for big projects: find access, secure the facility, check Geraete and Faesser and bring as much as possible reliable evidence on clients and distribution routes.",
          "objectives": [
            "Find access to the main chamber.",
            "Fiber, pipes and mixed devices.",
            "Collect evidence on client, logistics and triggers."
          ],
          "complications": [
            "The plant can flood itself or explode.",
            "Some workers act under compulsion and should be secured as much as possible alive."
          ],
          "clues": [
            "Bronze pipes connect known hotspots.",
            "Faessers are grouped by animal species and Ausloeser."
          ],
          "rewards": [
            "260 GP",
            "Percentage of confiscated goods or material worth 40 GP",
            "Greater reputation within the guild"
          ],
          "outcomes": {
            "success": "The main source is switched off and the network is exposed.",
            "partial": "The source is destroyed, but the quilts behind it remain in the dark.",
            "failure": "The chamber is flooded and almost all evidence is lost."
          }
        },
        "7": {
          "id": "AG-032",
          "titel": "The Black Audience",
          "tier": "Gold",
          "aushang": "Covert deployment. There is evidence of a secret meeting involving guild, temple, guard and underworld representatives being manipulated at the same time, seeking discreet, resilient teams for infiltration and evidence-keeping.",
          "auftraggeber": "Secret Committee of the Adventurer Guild",
          "briefing": "A gold order for the blackboard, but only for guarded people: intrusion, securing names and distinguishing who is Taeter and who is merely blackmailed.",
          "objectives": [
            "Infiltrate or eavesdrop on the meeting.",
            "Differentiate the guilty from the merely blackmailed.",
            "Escape with names, documents or evidence."
          ],
          "complications": [
            "Not all participants are there voluntarily.",
            "A broker in the background works with charity fronts."
          ],
          "clues": [
            "Each faction received a different disaster story as an invitation.",
            "Several delivery and donation routes result in the same strawmenner."
          ],
          "rewards": [
            "250 GP",
            "Political protection by the guild",
            "Unique access to a secret whistleblower network"
          ],
          "outcomes": {
            "success": "The political structure behind the plot is becoming visible.",
            "partial": "Some names are secured, but the locksmith figure remains hidden.",
            "failure": "The guild itself is compromised."
          }
        },
        "8": {
          "id": "AG-033",
          "titel": "The King's Chest",
          "tier": "Gold",
          "aushang": "Special assignment. A rare beast showcase is to be secretly moved to a secure facility after a pet keeper disappears and several cages are manipulated, only experienced teams come forward.",
          "auftraggeber": "Adventurer Guild on behalf of a kingly stable master",
          "briefing": "A gold order with political weight: The group is to secure the beast facility, find the missing caretaker, examine the baffle mechanics and clarify whether someone wants to abuse the animals as a distributor for a farm scandal.",
          "objectives": [
            "Secure porous, locks and calming protocols.",
            "Find the missing nurse or his records.",
            "Identify manipulated care oils, food or sound signs.",
            "Prevent an escalation in the court or a public animal hunt."
          ],
          "complications": [
            "A royal guardian wants to kill the most dangerous animals immediately.",
            "A court official tries to seal the plant in front of the guild.",
            "At least one animal has not been conditioned badly, but specifically for certain signals."
          ],
          "clues": [
            "Multiple bowl bars carry the same reactive oil as previous hotspots.",
            "In the notebook of the caregiver are delivery marks, which also appear in feed and road material lists.",
            "A bell sequence from the court garden dispels unrest, although it officially serves only ceremonies."
          ],
          "rewards": [
            "270 GP",
            "Ensure access to the house or farm for later investigations",
            "A Discreet Favor of an Influential Court Contact"
          ],
          "outcomes": {
            "success": "The facility remains under control, the caretaker or his evidence is secured and a court trail leads deeper into the plot.",
            "partial": "The animals are rescued, but a responsible person escapes with important documents.",
            "failure": "An outbreak forces a public hunt and the court uses disaster against the guild."
          }
        },
        "9": {
          "id": "AG-046",
          "titel": "The Red Register",
          "tier": "Gold",
          "aushang": "Special order only for experienced teams: a hidden book guide on food, oils and protection funds is to be salvaged in a secure warehouse.",
          "auftraggeber": "Adventurer Guild, on the direction of the leadership",
          "briefing": "A black board gold order with clear objectives: intrusion, securing registers, stating living witnesses if possible and protecting the contents before underworld or guard cleansing the matter.",
          "objectives": [
            "Enter the warehouse.",
            "keep registers, payment lists and samples.",
            "Identify or determine at least one responsible person."
          ],
          "complications": [
            "The warehouse is double-secured: against thieves and against betrayals from within.",
            "A fire plan is designed to destroy evidence in danger."
          ],
          "clues": [
            "Several lists link seemingly harmless handslers to a ring.",
            "A red column indicates special destinations and target animals."
          ],
          "rewards": [
            "245 GP",
            "Confiscated goods worth 30 GP",
            "A direct favor of the guild management"
          ],
          "outcomes": {
            "success": "The register provides hard evidence and names.",
            "partial": "The lists are secured, but those responsible escape.",
            "failure": "The warehouse burns out and the evidence is almost completely lost."
          }
        },
        "10": {
          "id": "AG-047",
          "titel": "The mask of the chamberer",
          "tier": "Gold",
          "aushang": "A special commission: At a court mask festival, accounts, seals and extortion material are to change hands. An experienced group is sought for silent observation, securing and uncovering of the mastermind.",
          "auftraggeber": "Adventurer Guild over a hidden court contact",
          "briefing": "A gold order for discreet specialists, the group is to infiltrate a mask festival, prevent or control the handover and obtain as robust information as possible about clients and recipients.",
          "objectives": [
            "They are given access to the feast or its servant paths.",
            "Identify the documents, seals or lists to be submitted.",
            "Expose the mastermind or the recipient and secure evidence."
          ],
          "complications": [
            "Several guests wear identical masks and double roles.",
            "A harmless scandal can cover up the actual business.",
            "Early intervention makes the crucial connection disappear."
          ],
          "clues": [
            "The Kemmerer uses a second, unofficial signet ring for secret accounts.",
            "A serving route through the conservatory is only opened for very specific guests."
          ],
          "rewards": [
            "255 GP",
            "A court passport for later investigations",
            "Goodwill or debt letter of an important court contact"
          ],
          "outcomes": {
            "success": "The transfer is controlled or prevented, and an important court track is ensured.",
            "partial": "Evidence is recovered, but the chief mastermind escapes.",
            "failure": "The festival ends in political scandal and the group is judged under suspicion."
          }
        },
        "id": "zufallstabelle-gold-auftraege-am-schwarzen-brett",
        "titel": "Random table gold contracts on the blackboard",
        "description": "Table for gold contracts on the blackboard of the Adventurer Guild. Each line of table contains the full order.",
        "dice": 10,
        "parts": false
      },
      "Platin": {
        "1": {
          "id": "AG-048",
          "titel": "The Violet Flood",
          "tier": "Platinum",
          "aushang": "Platinum application: several neighborhoods, ponds and stables are simultaneously showing outbreaks of aggressive animal behavior, evidence suggesting coordinated release over water, oil and dust. Only experienced teams come forward.",
          "auftraggeber": "Adventurer Guild with Special Powers of the Crown Council",
          "briefing": "This is a long and perilous commission from the Blackboard, which includes multiple deployments: securing supply points, reconstructing a release route, decommissioning locket depots, and breaking the city-wide wave before order collapses.",
          "objectives": [
            "Secure at least three hotspots within a short time.",
            "Map and compare water, oil and dust sources.",
            "Localize and shut down a main depot or mixing chamber.",
            "Save the city from curfew or mass culling."
          ],
          "complications": [
            "The guard, temple and underworld pursue partly opposite goals.",
            "Multiple fake depots and false hotspots are intentionally scattered.",
            "Public panic threatens to stifle any investigation."
          ],
          "clues": [
            "Bronze pipes and delivery carts connect neighbourhoods that have nothing in common on the surface.",
            "Certain triggers such as bells, forge hammers or trumpet signals increase the outburst."
          ],
          "rewards": [
            "420 GP",
            "Great reputation within the guild",
            "Special access to guild resources, healing and informants",
            "A political favor of medium scope"
          ],
          "outcomes": {
            "success": "The wave is broken and the network behind the release becomes visible.",
            "partial": "The city remains stable, but the masterminds escape into a second phase.",
            "failure": "An emergency is declared and the guild is judged itself under suspicion."
          }
        },
        "2": {
          "id": "AG-049",
          "titel": "The Faelchung of the Throne of Silence",
          "tier": "Platinum",
          "aushang": "There is strong evidence that several faked decrees, transport rights and Quarantaene orders are circulating simultaneously, and experienced investigators who can check the archives, law firm and messenger network are wanted.",
          "auftraggeber": "Adventurer Guild and covert contacts from the law firm",
          "briefing": "A long-term mission: The group must identify falcons, infiltrate the messenger apparatus, protect real documents and expose the political beneficiary before the city acts under false orders.",
          "objectives": [
            "Reconstruct at least two false remission paths.",
            "Find the Faelscheratelier or the issuing site.",
            "Secure robust evidence that stands up to council or crown.",
            "Prevent the most dangerous cases from being carried out."
          ],
          "complications": [
            "Higher names appear in the chain.",
            "A part of the guard already executes orders of good faith.",
            "The Faelscher use real archive entries as camouflage."
          ],
          "clues": [
            "Wax, paper and border markings differ minimally from real pieces.",
            "Several messenger routes intersect at an abandoned law firm with concealed access."
          ],
          "rewards": [
            "430 GP",
            "Temporary access to archives and seals",
            "A strong letter of recommendation to court or council",
            "A Resilient Political Favor"
          ],
          "outcomes": {
            "success": "The Faelschernetz is exposed and several false commands are cancelled.",
            "partial": "The flares stop, but the clients remain only partially concealed visible.",
            "failure": "The group prevents individuals, but the power game continues to tip in favor of the enemies."
          }
        },
        "3": {
          "id": "AG-050",
          "titel": "The Three Circles of Audience",
          "tier": "Platinum",
          "aushang": "Platinum commission. There are references to three coupled secret meetings of guilds, temples and underworlds. Target: infiltration, evidence-keeping and assignment of files, beneficiaries and blackmailed people.",
          "auftraggeber": "Secret Committee of the Adventurer Guild",
          "briefing": "The mission is long and risky: three events in different locations must be observed or infiltrated, the group must link information without being too early to arrive and then bring hard evidence to the right place.",
          "objectives": [
            "At least two of the three meetings are undetected or infiltrate.",
            "Connections between subscribers and the supply network.",
            "Differentiate the guilty from the blackmailed.",
            "With the secured evidence, escape and take them to a reliable place."
          ],
          "complications": [
            "The meetings use various camouflages: donation evening, small temple ceremony, trade meal.",
            "Some participants are potential associates if you treat them right.",
            "The enemies deliberately test for treason in their own ranks."
          ],
          "clues": [
            "The same names never appear directly, but the same money streems and transport signs do.",
            "Beneficial front organizations link several centers of power together."
          ],
          "rewards": [
            "440 GP",
            "Permanent contact with a covert whistleblower network",
            "Access to a secure Guild House",
            "A one-time diplomatic or criminal favor"
          ],
          "outcomes": {
            "success": "The power structure behind the plot is exposed and several opponents become vulnerable at the same time.",
            "partial": "One circle is blown up, but the others go deeper underground.",
            "failure": "The group flies up and becomes part of the enemy’s telling."
          }
        },
        "4": {
          "id": "AG-051",
          "titel": "Lower Town Zero",
          "tier": "Platinum",
          "aushang": "Under the lower city, there appears to be a second hidden distribution level with mixing chambers, canals and emergency depots, which aims to explore, secure and shut down this level.",
          "auftraggeber": "Adventurer Guild with support of the Waterhueter",
          "briefing": "A longer dungeon and investigation mission: to find a way in, map the underground infrastructure, separate workers and guards, secure samples and shut down the plant without flooding half of the lower city.",
          "objectives": [
            "Find the entry and main axis of the sub-installation.",
            "Mixed equipment, pipes and reservoirs.",
            "Securing forced laborers or bystanders if possible.",
            "Controlled shutdown or rendering the system unusable."
          ],
          "complications": [
            "Self-flooding, poisonous dampers and emergency closures make the way back unsafe.",
            "Armed guards and paid saboteurs know the fee better than any guard.",
            "A false lever can destroy the evidence."
          ],
          "clues": [
            "Several lines correspond to exactly known hotspots on the surface.",
            "Substance variants are sorted by species, destination and target area."
          ],
          "rewards": [
            "450 GP",
            "Share of confiscated goods worth 60 GP",
            "Great respect for Guild and Waterguards",
            "Preferred access to later special contracts"
          ],
          "outcomes": {
            "success": "The sub-installation is folding, and the logistical heart of the network is broken.",
            "partial": "The plant is severely damaged, but a branch escapes with core documents.",
            "failure": "The facility floods and grazes evidence and possible witnesses."
          }
        },
        "5": {
          "id": "AG-052",
          "titel": "The courtyard behind the mirror",
          "tier": "Platinum",
          "aushang": "Platinum commission. A series of traces point to a hidden court circle that steers animal chaos, falconing and policy action at the same time. Experienced teams are sought to unmask the circuit without triggering a state collapse.",
          "auftraggeber": "Adventurer Guild in strictly confidential agreement with the crown",
          "briefing": "This mission requires several stages: hoefic infiltration, proof-leading, protection of individual witnesses and access to an inner circle if necessary; open violence can have catastrophic consequences, as well as false rompling.",
          "objectives": [
            "Identify the inner circle.",
            "Secure robust evidence against at least two high-level stakeholders.",
            "Protect instruments or documents before cleaning.",
            "Allowing access without triggering civil war or coup."
          ],
          "complications": [
            "Not every nobleman in the circle is Taeter; some are blackmailed or manipulated.",
            "Several sides want to play the group against each other.",
            "An exposed opponent could immediately declare the emergency."
          ],
          "clues": [
            "The deliveries and donations all go to the same court households.",
            "Several seemingly independent decisions together create a pattern of planned crisis."
          ],
          "rewards": [
            "460 GP",
            "Court access and a letter of protection from the crown",
            "A powerful political favor",
            "A permanently elevated rank or reputation in the guild"
          ],
          "outcomes": {
            "success": "The court circle is exposed and the crisis politically controllable.",
            "partial": "Part of the circle falls, but the largest figure escapes direct guilt.",
            "failure": "The coven lives on and directs the suspicion to others or to the guild."
          }
        },
        "6": {
          "id": "AG-053",
          "titel": "The Last Parade",
          "tier": "Platinum",
          "aushang": "Platinum commission. Several indications suggest that an upcoming royal parade is to be abused as a final outlet for flat-out animal chaos, mass panic and political cleanup. Immediate readiness required.",
          "auftraggeber": "Adventurer Guild with Koenlich emergency seal",
          "briefing": "The mission combines protective mission, investigation closure and possible final access: the parade must be secured, triggers shut down, animals and audiences protected and the masterminds on site or in the background.",
          "objectives": [
            "Parade trail, animal areas and sound sources check in advance.",
            "Decommission at least two triggers or sabotage points.",
            "Preventing panic in the audience and mass culling.",
            "wire-pulling or exposing the wire-drawing device or its operational line."
          ],
          "complications": [
            "The parade itself generates many noises, movements and political attack surfaces.",
            "Each party of the Reich interprets the event differently and immediately exploits mistakes.",
            "An open failure could permanently weaken the crown or guild."
          ],
          "clues": [
            "Fanfares, bells, animal care and supply chains are intertwined.",
            "Part of the apparent security measures are themselves part of the plan."
          ],
          "rewards": [
            "500 GP",
            "Cooperative recognition or a large letter of protection",
            "Access to high-level resources of the guild",
            "A permanent, secular or politically significant favor"
          ],
          "outcomes": {
            "success": "The parade is saved and the network behind the conspiracy visibly collapses.",
            "partial": "The disaster is reduced, but not completely prevented; some Koepfe escape.",
            "failure": "The parade ends in disaster and a new order lays claim to the city."
          }
        },
        "id": "zufallstabelle-platin-auftraege-am-schwarzen-brett",
        "titel": "Random table Platinum contracts on the blackboard",
        "description": "Table for platinum contracts on the blackboard of the Adventurer Guild. Each line of table contains the full order.",
        "dice": 6,
        "parts": false
      }
    }
  },
  "abenteuergilde-auftraege-platin.json": {
    "1": {
      "id": "AG-048",
      "titel": "The Violet Flood",
      "tier": "Platinum",
      "aushang": "Platinum application: several neighborhoods, ponds and stables are simultaneously showing outbreaks of aggressive animal behavior, evidence suggesting coordinated release over water, oil and dust. Only experienced teams come forward.",
      "auftraggeber": "Adventurer Guild with Special Powers of the Crown Council",
      "briefing": "This is a long and perilous commission from the Blackboard, which includes multiple deployments: securing supply points, reconstructing a release route, decommissioning locket depots, and breaking the city-wide wave before order collapses.",
      "objectives": [
        "Secure at least three hotspots within a short time.",
        "Map and compare water, oil and dust sources.",
        "Localize and shut down a main depot or mixing chamber.",
        "Save the city from curfew or mass culling."
      ],
      "complications": [
        "The guard, temple and underworld pursue partly opposite goals.",
        "Multiple fake depots and false hotspots are intentionally scattered.",
        "Public panic threatens to stifle any investigation."
      ],
      "clues": [
        "Bronze pipes and delivery carts connect neighbourhoods that have nothing in common on the surface.",
        "Certain triggers such as bells, forge hammers or trumpet signals increase the outburst."
      ],
      "rewards": [
        "420 GP",
        "Great reputation within the guild",
        "Special access to guild resources, healing and informants",
        "A political favor of medium scope"
      ],
      "outcomes": {
        "success": "The wave is broken and the network behind the release becomes visible.",
        "partial": "The city remains stable, but the masterminds escape into a second phase.",
        "failure": "An emergency is declared and the guild is judged itself under suspicion."
      }
    },
    "2": {
      "id": "AG-049",
      "titel": "The Faelchung of the Throne of Silence",
      "tier": "Platinum",
      "aushang": "There is strong evidence that several faked decrees, transport rights and Quarantaene orders are circulating simultaneously, and experienced investigators who can check the archives, law firm and messenger network are wanted.",
      "auftraggeber": "Adventurer Guild and covert contacts from the law firm",
      "briefing": "A long-term mission: The group must identify falcons, infiltrate the messenger apparatus, protect real documents and expose the political beneficiary before the city acts under false orders.",
      "objectives": [
        "Reconstruct at least two false remission paths.",
        "Find the Faelscheratelier or the issuing site.",
        "Secure robust evidence that stands up to council or crown.",
        "Prevent the most dangerous cases from being carried out."
      ],
      "complications": [
        "Higher names appear in the chain.",
        "A part of the guard already executes orders of good faith.",
        "The Faelscher use real archive entries as camouflage."
      ],
      "clues": [
        "Wax, paper and border markings differ minimally from real pieces.",
        "Several messenger routes intersect at an abandoned law firm with concealed access."
      ],
      "rewards": [
        "430 GP",
        "Temporary access to archives and seals",
        "A strong letter of recommendation to court or council",
        "A Resilient Political Favor"
      ],
      "outcomes": {
        "success": "The Faelschernetz is exposed and several false commands are cancelled.",
        "partial": "The flares stop, but the clients remain only partially concealed visible.",
        "failure": "The group prevents individuals, but the power game continues to tip in favor of the enemies."
      }
    },
    "3": {
      "id": "AG-050",
      "titel": "The Three Circles of Audience",
      "tier": "Platinum",
      "aushang": "Platinum commission. There are references to three coupled secret meetings of guilds, temples and underworlds. Target: infiltration, evidence-keeping and assignment of files, beneficiaries and blackmailed people.",
      "auftraggeber": "Secret Committee of the Adventurer Guild",
      "briefing": "The mission is long and risky: three events in different locations must be observed or infiltrated, the group must link information without being too early to arrive and then bring hard evidence to the right place.",
      "objectives": [
        "At least two of the three meetings are undetected or infiltrate.",
        "Connections between subscribers and the supply network.",
        "Differentiate the guilty from the blackmailed.",
        "With the secured evidence, escape and take them to a reliable place."
      ],
      "complications": [
        "The meetings use various camouflages: donation evening, small temple ceremony, trade meal.",
        "Some participants are potential associates if you treat them right.",
        "The enemies deliberately test for treason in their own ranks."
      ],
      "clues": [
        "The same names never appear directly, but the same money streems and transport signs do.",
        "Beneficial front organizations link several centers of power together."
      ],
      "rewards": [
        "440 GP",
        "Permanent contact with a covert whistleblower network",
        "Access to a secure Guild House",
        "A one-time diplomatic or criminal favor"
      ],
      "outcomes": {
        "success": "The power structure behind the plot is exposed and several opponents become vulnerable at the same time.",
        "partial": "One circle is blown up, but the others go deeper underground.",
        "failure": "The group flies up and becomes part of the enemy’s telling."
      }
    },
    "4": {
      "id": "AG-051",
      "titel": "Lower Town Zero",
      "tier": "Platinum",
      "aushang": "Under the lower city, there appears to be a second hidden distribution level with mixing chambers, canals and emergency depots, which aims to explore, secure and shut down this level.",
      "auftraggeber": "Adventurer Guild with support of the Waterhueter",
      "briefing": "A longer dungeon and investigation mission: to find a way in, map the underground infrastructure, separate workers and guards, secure samples and shut down the plant without flooding half of the lower city.",
      "objectives": [
        "Find the entry and main axis of the sub-installation.",
        "Mixed equipment, pipes and reservoirs.",
        "Securing forced laborers or bystanders if possible.",
        "Controlled shutdown or rendering the system unusable."
      ],
      "complications": [
        "Self-flooding, poisonous dampers and emergency closures make the way back unsafe.",
        "Armed guards and paid saboteurs know the fee better than any guard.",
        "A false lever can destroy the evidence."
      ],
      "clues": [
        "Several lines correspond to exactly known hotspots on the surface.",
        "Substance variants are sorted by species, destination and target area."
      ],
      "rewards": [
        "450 GP",
        "Share of confiscated goods worth 60 GP",
        "Great respect for Guild and Waterguards",
        "Preferred access to later special contracts"
      ],
      "outcomes": {
        "success": "The sub-installation is folding, and the logistical heart of the network is broken.",
        "partial": "The plant is severely damaged, but a branch escapes with core documents.",
        "failure": "The facility floods and grazes evidence and possible witnesses."
      }
    },
    "5": {
      "id": "AG-052",
      "titel": "The courtyard behind the mirror",
      "tier": "Platinum",
      "aushang": "Platinum commission. A series of traces point to a hidden court circle that steers animal chaos, falconing and policy action at the same time. Experienced teams are sought to unmask the circuit without triggering a state collapse.",
      "auftraggeber": "Adventurer Guild in strictly confidential agreement with the crown",
      "briefing": "This mission requires several stages: hoefic infiltration, proof-leading, protection of individual witnesses and access to an inner circle if necessary; open violence can have catastrophic consequences, as well as false rompling.",
      "objectives": [
        "Identify the inner circle.",
        "Secure robust evidence against at least two high-level stakeholders.",
        "Protect instruments or documents before cleaning.",
        "Allowing access without triggering civil war or coup."
      ],
      "complications": [
        "Not every nobleman in the circle is Taeter; some are blackmailed or manipulated.",
        "Several sides want to play the group against each other.",
        "An exposed opponent could immediately declare the emergency."
      ],
      "clues": [
        "The deliveries and donations all go to the same court households.",
        "Several seemingly independent decisions together create a pattern of planned crisis."
      ],
      "rewards": [
        "460 GP",
        "Court access and a letter of protection from the crown",
        "A powerful political favor",
        "A permanently elevated rank or reputation in the guild"
      ],
      "outcomes": {
        "success": "The court circle is exposed and the crisis politically controllable.",
        "partial": "Part of the circle falls, but the largest figure escapes direct guilt.",
        "failure": "The coven lives on and directs the suspicion to others or to the guild."
      }
    },
    "6": {
      "id": "AG-053",
      "titel": "The Last Parade",
      "tier": "Platinum",
      "aushang": "Platinum commission. Several indications suggest that an upcoming royal parade is to be abused as a final outlet for flat-out animal chaos, mass panic and political cleanup. Immediate readiness required.",
      "auftraggeber": "Adventurer Guild with Koenlich emergency seal",
      "briefing": "The mission combines protective mission, investigation closure and possible final access: the parade must be secured, triggers shut down, animals and audiences protected and the masterminds on site or in the background.",
      "objectives": [
        "Parade trail, animal areas and sound sources check in advance.",
        "Decommission at least two triggers or sabotage points.",
        "Preventing panic in the audience and mass culling.",
        "wire-pulling or exposing the wire-drawing device or its operational line."
      ],
      "complications": [
        "The parade itself generates many noises, movements and political attack surfaces.",
        "Each party of the Reich interprets the event differently and immediately exploits mistakes.",
        "An open failure could permanently weaken the crown or guild."
      ],
      "clues": [
        "Fanfares, bells, animal care and supply chains are intertwined.",
        "Part of the apparent security measures are themselves part of the plan."
      ],
      "rewards": [
        "500 GP",
        "Cooperative recognition or a large letter of protection",
        "Access to high-level resources of the guild",
        "A permanent, secular or politically significant favor"
      ],
      "outcomes": {
        "success": "The parade is saved and the network behind the conspiracy visibly collapses.",
        "partial": "The disaster is reduced, but not completely prevented; some Koepfe escape.",
        "failure": "The parade ends in disaster and a new order lays claim to the city."
      }
    },
    "id": "abenteuergilde-auftraege-platin",
    "titel": "Adventurers' Guild Jobs (Platinum)",
    "description": "Platinum contracts of the Adventurer Guild as a unique random table with full order entries.",
    "tier": "Platin",
    "dice": 6,
    "parts": false
  },
  "abenteuergilde-auftraege-silber.json": {
    "1": {
      "id": "AG-004",
      "titel": "The barn of screams",
      "tier": "Silver",
      "hook": "A whole court is locked; from the barn you hear noise, but no one dares to enter.",
      "briefing": "The animals inside are going crazy. The owner has disappeared.",
      "objectives": [
        "Securing barn, saving animals, avoiding fire.",
        "Finding the missing owner.",
        "Connect to supply chains (feed distributors, stable masters)."
      ],
      "complications": [
        "An alchemical device in the hay soil emits irregular vapor.",
        "The owner was in debt; underworld interests meddle with."
      ],
      "clues": [
        "An inconspicuous gray dust in cracks – briefly visible under UV/fairy light.",
        "A delivery note with a false seal."
      ],
      "outcomes": {
        "success": "Equipment/dust secured; trace to feed dealer.",
        "partial": "Barn damaged; claim for compensation.",
        "failure": "Fire; City Guard takes over and seals everything."
      }
    },
    "2": {
      "id": "AG-005",
      "titel": "Battlefield of the hooves",
      "tier": "Silver",
      "hook": "At the market race day, horses go crazy, run into the crowd, trample stalls.",
      "briefing": "The guild must protect the crowd and find out why tournament horses are affected.",
      "objectives": [
        "Horses stop (nets, calming, barriers).",
        "Inspect stables: saddle, water, hay, hoof oil.",
        "Identify suspects in the crowd (saboteurs, dealers, guard)."
      ],
      "complications": [
        "The general uses the opportunity for more guard presence and curfews.",
        "A competitor publicly accuses the craftsman candidate."
      ],
      "clues": [
        "Husband oil comes from a new batch; odor neutral but temperature dependent.",
        "A stable boy was bribed to use 'just a little bit of oil'."
      ],
      "outcomes": {
        "success": "Evidence of manipulated supply chain.",
        "partial": "Nobles injured; political pressure increases.",
        "failure": "Market collapses; mistrust of guild."
      }
    },
    "3": {
      "id": "AG-006",
      "titel": "Fever in the fish pond",
      "tier": "Silver",
      "hook": "Fish die in the fish ponds on the outskirts of the city, and water birds attack people.",
      "briefing": "The water guards fear pestilence; the temple calls for purification.",
      "objectives": [
        "Find water source upstream.",
        "Take samples and deliver them to the magical university.",
        "They drive wild birds without killing them."
      ],
      "complications": [
        "A mill owner blocks access (fear of guilt).",
        "The substance is invisible to humanoids, but causes hallucinations in monsters."
      ],
      "clues": [
        "On the shoreline is an invisible film that reacts to salt.",
        "An underground drain leads towards old workshop canals."
      ],
      "outcomes": {
        "success": "Track into sewers/old workshops.",
        "partial": "University calls for quarantine; trade suffers.",
        "failure": "Temple declares it a divine wrath; riots."
      }
    },
    "4": {
      "id": "AG-009",
      "titel": "Masters' examination",
      "tier": "Silver",
      "hook": "The Craftsman Guild asks the guild for neutral observers for the selection metrics – after sabotage incidents.",
      "briefing": "Officially, it's about fairness. Unofficially, some masters fear that the strays will hijack the process.",
      "objectives": [
        "Secure test stations (material, tools, orders).",
        "Document irregularities without taking sides.",
        "Catch a saboteur in the act."
      ],
      "complications": [
        "The craftsman candidate is helpful and competent; rivals seem paranoid.",
        "The general uses every scandal to put the city guard in the guild."
      ],
      "clues": [
        "Sabotage method matches animal precipitation (same substance in lubricating oil/dust).",
        "An exam room has tiny scratch marks in paw shape, but only as a marker for Dead Drop."
      ],
      "outcomes": {
        "success": "Evidence of manipulation; political leverage against strays.",
        "partial": "Evidence is not enough, but suspicion is growing.",
        "failure": "Guild splits; ceremony becomes riskier."
      }
    },
    "5": {
      "id": "AG-013",
      "titel": "Scroll from the University",
      "tier": "Silver",
      "hook": "The magical university needs escorts for an artifact transport convoy.",
      "briefing": "A professor doesn’t want to say anything about the charge, but the route is delicate.",
      "objectives": [
        "Accompanying the convoy inconspicuously.",
        "Prevent or fend off ambush.",
        "Find out who betrayed the route."
      ],
      "complications": [
        "A student has secretly traveled (and triggers problems).",
        "A magic interference impulse temporarily overrides protective spells."
      ],
      "rewards": [
        "Access to library resources",
        "A unique magic service (Identify/Remove Curse etc.)"
      ]
    },
    "6": {
      "id": "AG-016",
      "titel": "Border fire",
      "tier": "Silver",
      "hook": "At the northern border, signal fires burn wrongly; a fort reports infiltration.",
      "briefing": "The general wants to get a quick clarification before panic arises.",
      "objectives": [
        "Travel to the Fort and check the situation.",
        "Find saboteurs (traces, codes, insiders).",
        "Repair/secure signal network."
      ],
      "complications": [
        "The commander on the ground is loyal to the general, not the king.",
        "The 'saboteurs' are refugees seeking protection."
      ],
      "rewards": [
        "Military equipment",
        "A letter of recommendation (or hostility) from the general"
      ]
    },
    "7": {
      "id": "AG-018",
      "titel": "Shadows over the Theater",
      "tier": "Silver",
      "hook": "A theater director asks: Someone sabotages performances with illusion magic.",
      "briefing": "The theatre is politically important – opinions are made there.",
      "objectives": [
        "Debunk saboteur (backstage, rehearsals, audience space).",
        "Save the performance without panic.",
        "Exposing the motive: money, politics, revenge."
      ],
      "complications": [
        "The saboteur is a celebrated artist with immunity by patron.",
        "A real, dangerous illusion derailed (panic stamp)."
      ],
      "rewards": [
        "Influence in the cultural scene",
        "Information on rumor campaigns (Bard network)"
      ]
    },
    "8": {
      "id": "AG-023",
      "titel": "Smoke over the doors",
      "tier": "Silver",
      "aushang": "Wanted: discreet, capable adventurers for the Botanical Garden. Bees, peacocks and ornamentals are out of the way, and from a garage haze rises at night. No public panic, good pay.",
      "auftraggeber": "Administrator of the Botanical Garden, on behalf of the Foerderkreis",
      "briefing": "A silver order for people with a steady hand: visitors must be protected, the garage examined and the cause of the haze determined without bringing the powerful donors against the guild.",
      "objectives": [
        "Secure or evacuate visitors and staff.",
        "Weakness, watering and duenger testing.",
        "Secure a haze sample for examination."
      ],
      "complications": [
        "The garden management conceals illegal acceleration attempts with plants.",
        "A beekeeper uses the situation for accusations against rivals."
      ],
      "clues": [
        "The reaction is increased under heat and high humidity.",
        "A hidden pipe system leads to an old herb clove."
      ],
      "rewards": [
        "80 GP",
        "Rare herbs or seeds worth 25 GP",
        "A favour of the botanical Foerderkreis"
      ],
      "outcomes": {
        "success": "The herb clove is unmasked as a distribution point.",
        "partial": "The garden is closed, but those responsible escape for the time being.",
        "failure": "The evidence is destroyed and the garden is politically sealed."
      }
    },
    "9": {
      "id": "AG-024",
      "titel": "The Bell in the Shaft",
      "tier": "Silver",
      "aushang": "Mining order: bats, pit ponies and goats go off when the alarm bell strikes. Resilient people are sought to secure the foerder stollen and clear up in the shaft. Danger allowance included.",
      "auftraggeber": "Quarry and Ore Community on the Nordgrat",
      "briefing": "The clients do not want to shut down the company until there is clarity. Adventurers are supposed to protect animals and workers, check sound sources and document possible sabotage.",
      "objectives": [
        "Ensure stables and foerder roads.",
        "Bell, cable pulls and ore dust deposits.",
        "Soothe animals or remove them from the critical tunnel section."
      ],
      "complications": [
        "A foremen is falsifying security reports.",
        "A secondary shaft is partially enclosed."
      ],
      "clues": [
        "On the bell-joch sits a reactive back stand.",
        "The most violent reactions occur only in a certain side stroll."
      ],
      "rewards": [
        "90 GP",
        "Mining allowance in ore or raw metal valued at 20 GP",
        "Preferential right of transport or accommodation on the Nordgrat"
      ],
      "outcomes": {
        "success": "The resonance source is detected and a deeper sabotage trace is secured.",
        "partial": "Operation is continuing, but the problem has only been contained.",
        "failure": "A new collapse destroys traces and costs trust."
      }
    },
    "10": {
      "id": "AG-025",
      "titel": "The Weir on the Black Bach",
      "tier": "Silver",
      "aushang": "Eels, otters and waterbirds behave aggressively, locks jamming and flooding threaten to flood.",
      "auftraggeber": "West German water clay",
      "briefing": "This is a task for the board, because speed counts: The weir must be secured, but at the same time water samples and possible feed lines should be documented.",
      "objectives": [
        "operate locks or stabilize them as necessary.",
        "Then, the water is turned up and down.",
        "Compare factory cans and metal contacts."
      ],
      "complications": [
        "Mueller and Faerber block each other's trains.",
        "A city council hastily calls for the opening of all locks."
      ],
      "clues": [
        "The purple film sits especially where still water touches metal.",
        "A side channel leads into old workshop wolves."
      ],
      "rewards": [
        "85 GP",
        "Free passage for later travel",
        "Letter of thanks from the water-creamers"
      ],
      "outcomes": {
        "success": "The workshop wolves are discovered as an important trace.",
        "partial": "The weir is holding, but the ills and trade are suffering.",
        "failure": "A quarter is flooded and the evidence sinks into chaos."
      }
    },
    "11": {
      "id": "AG-026",
      "titel": "False feed, false oath",
      "tier": "Silver",
      "aushang": "Discreet assistance in the military depot is sought, unreliable dogs, barn falcons and messenger pigeons are being sought, neutral adventurers who undertake procurement and food testing are expected to remain silent.",
      "auftraggeber": "Quartermaster Office, unofficially over a warehouse manager",
      "briefing": "A classic silver order for blackboards with a political note: The depository should remain functional, but someone must check the deliveries and prove possible bribery.",
      "objectives": [
        "Test feed stores, water and care oils.",
        "Secure at least one affected batch.",
        "Track delivery route and procurement chain."
      ],
      "complications": [
        "An officer tries to make incriminating evidence disappear.",
        "Any delay is considered an attack on operational readiness."
      ],
      "clues": [
        "Only one new emergency charge is affected.",
        "Several forms carry the same Faelscherhand."
      ],
      "rewards": [
        "95 GP",
        "Militarizations and arrows or bolts for a group",
        "A military permit for restricted zones"
      ],
      "outcomes": {
        "success": "Corruption in procurement is proven.",
        "partial": "The animals are saved, but the office deports guilt.",
        "failure": "Messenger routes collapse and the depot is closed."
      }
    },
    "12": {
      "id": "AG-027",
      "titel": "The Menagerie of the Collector",
      "tier": "Silver",
      "aushang": "Discreet use in a collector's home, exotic animals became aggressive during pre-flight, prudent people with experience in beast management are sought, and silence is rewarded.",
      "auftraggeber": "Administrator of the House of Veler, on behalf of the collector",
      "briefing": "The order is incredibly fine for a black board, but clear: secure the property, enclose animals and find out whether chest care, food or a guest is responsible.",
      "objectives": [
        "Contain or divert animals that have escaped.",
        "Inspect the feed chamber, kaefigschloesser and nursing ointments.",
        "Involuntarily interrogate staff and guests."
      ],
      "complications": [
        "The collector wants to cover up every scandal.",
        "A guest in the chaos wants to steal a rare animal."
      ],
      "clues": [
        "Several kaefigschloesser wear reactive oil.",
        "A new perfume seems to irritate the animals additionally."
      ],
      "rewards": [
        "100 GP",
        "A valuable but uncritical curiosity from the collection",
        "Invitation or Nameingang in better circles"
      ],
      "outcomes": {
        "success": "Care oil and perfume provide a resilient connection route.",
        "partial": "The property remains quiet, but the client expresses silence.",
        "failure": "An animal escapes to the city and shifts all attention."
      }
    },
    "13": {
      "id": "AG-042",
      "titel": "The Cold Archive",
      "tier": "Silver",
      "aushang": "Wanted: reliable adventurers for the city archives; several important files have iced, resorted or disappeared overnight; the archive needs discreet help before advice and guilds find out.",
      "auftraggeber": "Archivist Tessa Mare",
      "briefing": "An investigative silver order, which is to secure the archive, find missing files and check whether it is magic, theft or sabotage by an insider.",
      "objectives": [
        "Secure the affected archive room.",
        "Identify missing or manipulated files.",
        "Finding the burglary or magic path."
      ],
      "complications": [
        "An archivist has covered up mistakes himself and provides false information.",
        "A frost magic has made protective seals partly unreadable."
      ],
      "clues": [
        "Only certain rows of cabinets are affected, and all contain construction or delivery contracts.",
        "On a basement window, residues of alchemical maturation stick."
      ],
      "rewards": [
        "82 GP",
        "Archive access for later research",
        "A certified copy of a rare plan or registry"
      ],
      "outcomes": {
        "success": "The files are secured and a theft pattern becomes visible.",
        "partial": "The damage is limited, but an important file remains.",
        "failure": "The archive is sealed and the political situation is deteriorating."
      }
    },
    "14": {
      "id": "AG-043",
      "titel": "The Caravan of Silent Hooves",
      "tier": "Silver",
      "aushang": "Wanted: experienced companion for a caravan whose draft animals hardly make sounds since two nights, but then suddenly panic. Goods and animals are valuable; discreet examination is desirable.",
      "auftraggeber": "Master of Caravan Jara Venn",
      "briefing": "A silver order between escort and investigation, the group is supposed to take the caravan safely to the nearest transhipment point, find out the cause of the strange animal behavior and decide whether a competitor or a batch of deliveries is behind it.",
      "objectives": [
        "Caravan, drivers and train animals on the risked route.",
        "feed, hoof care, dishes and water fibers.",
        "Identify the last transshipment point or a saboteur."
      ],
      "complications": [
        "A part of the caravan guard secretly works for a rival knight.",
        "The animals react to certain whistles and metal clays with delayed panic."
      ],
      "clues": [
        "Several husks have an odorless, reactive oil.",
        "The quietest animals were all trodden at the same well."
      ],
      "rewards": [
        "98 GP",
        "Transportation place for a later journey",
        "Trade contact with caravans and transhipment areas"
      ],
      "outcomes": {
        "success": "The caravan reaches its destination and a transhipment point is digestible as a distribution point.",
        "partial": "The goods arrive, but an animal is lost and the saboteur escapes.",
        "failure": "The caravan disperses on the road, and several traces disappear with the cargo."
      }
    },
    "15": {
      "id": "AG-044",
      "titel": "The red bricks",
      "tier": "Silver",
      "aushang": "Special order for the bauhuette: a new shipment of red bricks bursts in heat, grows camphouse owners and makes workers sick. Cause unknown. Resilient people are sought for investigation.",
      "auftraggeber": "Bauhuette der Stadt",
      "briefing": "A silver order with a material and sabotage focus, the group is tasked with examining warehouses, kilns and delivery routes, preventing further shales and determining whether the bricks have been intentionally manipulated.",
      "objectives": [
        "Securing the bearing and furnace area.",
        "Compare delivered bricks with old batches.",
        "Check the delivery route, brands and burning logs."
      ],
      "complications": [
        "A construction project for an influential client is waiting for exactly these stones.",
        "The master of the oven tries to disguise his own negligence as sabotage."
      ],
      "clues": [
        "Only the youngest batches show a violet dark core.",
        "Several carts were transhipped at the same intermediate station."
      ],
      "rewards": [
        "86 GP",
        "Building contacts and storage aid",
        "Building materials or craftsman assistance worth 20 GP"
      ],
      "outcomes": {
        "success": "The rotten batches are recognized and the intermediate station is digested.",
        "partial": "Further disruptions are prevented, but the supply chain remains lukewarm.",
        "failure": "A warehouse fire or collapse makes the situation worse."
      }
    },
    "16": {
      "id": "AG-045",
      "titel": "In the shadow of the arena",
      "tier": "Silver",
      "aushang": "A neutral group is sought to ensure that the preparation and investigation of possible sabotage before the start of the game.",
      "auftraggeber": "Arena manager Selka Dorn",
      "briefing": "A silver order with public risk: the arena must not sink into chaos. The contractors should secure back rooms, find saboteurs and save the games or cancel them.",
      "objectives": [
        "Secure the back room, the chambers and price warehouse.",
        "Missing points and manipulated lists.",
        "Identify possible saboteurs among staff, bettorship or fighters."
      ],
      "complications": [
        "Bettors are betting on a scandal and sting the investigation.",
        "A famous gladiator protects a proven weapon master."
      ],
      "clues": [
        "Several start lists were modified with almost identical handwriting.",
        "A winning blade appears in the pawn register of a nearby house."
      ],
      "rewards": [
        "92 GP",
        "Free Entry and Contacts to the Arena",
        "Betting vouchers or stadium stamps worth 15 GP"
      ],
      "outcomes": {
        "success": "The games remain controllable and a sabotage path is revealed.",
        "partial": "The arena remains open, but a public incident damages the guild's reputation.",
        "failure": "The games end in scandal and the track is bought up by betting makers."
      }
    },
    "id": "abenteuergilde-auftraege-silber",
    "titel": "Adventurers' Guild Jobs (Silver)",
    "description": "Silver contracts of the Adventurer Guild as a peculiar random table with full order entries.",
    "tier": "Silver",
    "dice": 16,
    "parts": false
  },
  "ereignisse-nacht.json": {
    "id": "ereignisse-nacht",
    "titel": "Minor Nighttime Events",
    "description": "Low-stakes nighttime events for a rest, encampment, or inn stay. The results involve minor incidents, small sums of money, or ordinary objects.",
    "dice": 100,
    "parts": false,
    "1-60": "Nothing happens.",
    "61-64": "You have a harmless dream that you remember only fragmentarily after waking up.",
    "65-67": "You have a slight nightmare and wake up bathed in sweat for a short time, but can fall asleep again.",
    "68-72": "Rats have nibbled on your luggage and 1d4 Proviant or a cheap bag (ammunition) damaged.",
    "73-77": "A curious animal has carried a few copper coins or small stuff out of your open luggage. 1d6 KM.",
    "78-80": "You’ll find tiny pawprints around your camp or bed in the morning, but nothing of any importance happened.",
    "81-84": "You dream strikingly clearly of a symbol, animal or place, it seems meaningful but has no immediate effect.",
    "85-86": "At dawn, a bird, frog or other small animal sits right on your luggage and looks at you before it flees.",
    "86-90": "A beggar, a street boy or a night thief has tried his hand at your camp and only caught small stuff. 1d10 KM or a cheap everyday object.",
    "91-94": "You will find a strange little thing in your luggage or next to your storage: a feather, marble, shell, nut or cheap coin.",
    "95-100": "The night brings a remarkably clear but harmless omen: a dream, a shooting star, an animal sound or a whispering phrase that you may interpret as vague prophecy."
  },
  "ereignisse-tempelbrand.json": {
    "1": "A small statue of the Herd Goddess begins to shine calmly and golden despite the inferno; nothing burns in her circle.",
    "2": "A row of roof beams breaks down and blocks the direct path to the main ship.",
    "3": "Incense from the shrine of a dream deity mixes with smoke; all nearby have confused visions for a moment.",
    "4": "A shrine of the sea deity breaks open and a wave of consecrated water extinguishes a fire at short notice.",
    "5": "Panicked believers argue about which relics should be saved first.",
    "6": "Bells start to ring on their own, although no one pulls the rope.",
    "7": "A priest claims the flames are a divine trial and refuses to flee.",
    "8": "Burning fabric banners fall from the ceiling, forming dangerous fire barriers.",
    "9": "An altar of the god of fortune tips over and spills hundreds of coins across the floor.",
    "10": "The flames in the shrine of a god of war take on for a moment the form of marching soldiers.",
    "11": "A group of children's choir boys incarcerated calls for help from a side chapel.",
    "12": "A sanctuary of the wind goddess suddenly produces a violent blast of air that drives the fire into another temple wing.",
    "13": "The sacred oil of a lamp goddess explodes in a stab flame.",
    "14": "A statue of the garden or harvest deity allows slope-like roots to grow from the cracks, blocking an escape route.",
    "15": "The ground above an old tomb is sinking dangerously.",
    "16": "From a sacrificial pool, silver sparks rise, dancing like tiny stars through the smoke.",
    "17": "A novice carries out a false relic while the real one lies unnoticed in the fire.",
    "18": "The icon of a cat deity remains intact, even though everything around it chars.",
    "19": "A swarm of sacred pigeons panics and whirls through the main ship.",
    "20": "The shrine of a trading god opens a secret shaft to the donations through heat.",
    "21": "Two rival priests accuse each other of arson.",
    "22": "A mural begins to melt and reveals an older, forgotten depiction underneath.",
    "23": "The prayer wheels of a knowledge goddess suddenly turn on their own and mumble prophecies in the smoke.",
    "24": "A traveller’s shrine briefly protects a corridor with cool, clear air.",
    "25": "A shattering glass window rains burning shards on the courtyard.",
    "26": "The metal of a sun shrine becomes hot and threatens to burn anyone who approaches it.",
    "27": "The flames spread to the library niche with sacred texts.",
    "28": "A possessed believer wants to save the bones of a local saint at all costs.",
    "29": "The smoke turns violet in the area of a moon shrine, making noises dull and distant.",
    "30": "An altar of justice tips exactly on the side of one of the factions in dispute.",
    "31": "The sacrificial fire of a small war god reluctantly eats no more and forms a safe island.",
    "32": "A shrine of childhood or family calls by flickering voices the names of those present.",
    "33": "A huge chandelier breaks loose and falls burning into the middle ship.",
    "34": "A statue suddenly cries blood, resin or molten gold.",
    "35": "The relic of a weather shrine crackles and charges the air with static energy.",
    "36": "A secret relic room is opened by the heat.",
    "37": "A sacred fountain begins to cook.",
    "38": "A beggar tries in chaos to take sacrifices and alms.",
    "39": "In the shrine of the mask or theater deity, burning faces seem to laugh in smoke.",
    "40": "A small temple dog leads someone to a trapped priest.",
    "41": "The bell tower threatens to collapse, but it remains for a few moments.",
    "42": "A hospital room with injured pilgrims fills dangerously quickly with smoke.",
    "43": "A shrine of hunting is broken by panicked sacrificial animals kept in the temple.",
    "44": "The fire reaches a chamber of sacred herbs and produces intoxicating fumes.",
    "45": "A metal prayer chain glows red and burns into the stone floor.",
    "46": "A shrine of night devours the light in its perimeter; there it is suddenly unnaturally dark.",
    "47": "The flames reveal a hidden wall relief of a forbidden deity.",
    "48": "A novice does not want to flee because he is still waiting for a sign of his divinity.",
    "49": "The flames in front of the shrine of the forge deity strike blue and controlled instead of chaotic.",
    "50": "A door is sealed by molten wax of hundreds of votive candles.",
    "51": "The smoke gathers into a figure that resembles a local demigod or folk saint.",
    "52": "A couple still wants to complete a vow or wedding in the burning temple.",
    "53": "Burning scraps of parchment from the hall calendar chamber swirl around and carry names, dates or omens.",
    "54": "A basin of sacrificial fish or sacred amphibians breaks and floods a corridor.",
    "55": "The sacred bells fall silent abruptly – and in the following silence one hears only distant cries for help.",
    "56": "A subordinate fire god seems to deliberately keep the flames away from his own shrine.",
    "57": "A shrine of healing remains cool, but every person cared for there hears quiet whispering prayers.",
    "58": "A relic box is locked and the key bearer is missing.",
    "59": "The bottom of the treasury becomes so hot that coins and gemstones can only be recovered under danger.",
    "60": "A pious procession tries to sing through the fire in order to ask for a miracle.",
    "61": "A confessional contains an enclosed person who, out of fear, gives no answer.",
    "62": "Through breaking roof windows, moonlight or sunlight falls directly on a single altar.",
    "63": "A sacred tree in the courtyard catches fire and lets glowing seeds float through the temple.",
    "64": "The chains of the large smoking pool tear and the boiler swings burning through the room.",
    "65": "A statue of fertility or birth protects a hidden child under its plinth.",
    "66": "In a shrine of truth, suddenly no one can lie anymore – even in panic.",
    "67": "The offerings of a wine god ignite and turn the soil into a burning, sticky surface.",
    "68": "A gold mosaic detaches itself from the wall and falls off in a chop.",
    "69": "The shrine of a river deity breaks a narrow watercourse through the temple floor.",
    "70": "A priest reports that he saw in the smoke the cause of the fire.",
    "71": "Burning ropes loosen a net that used to be an ornament and can now arrest people.",
    "72": "In the shrine of a god of fate, loose wands, bones or cards begin to fall by themselves.",
    "73": "A side passage seems to be getting longer or shorter, as if a small way deity had lost its influence.",
    "74": "The ashes in the sanctuary of a god of the dead move as if hands were reaching out.",
    "75": "A dedicated sword or banner must be left behind or saved at risk.",
    "76": "The heat blows up a wall and reveals a hidden secondary chapel.",
    "77": "A shrine of music responds to the crackling of fire with ghostly singing.",
    "78": "A temple thief pretends to be an aide in stealing a significant relic unnoticed.",
    "79": "The flames in the shrine of a love god form for a moment intertwined silhouettes.",
    "80": "From the ceiling, molten stained glass rains like colored hail.",
    "81": "A shrine of messengers or travelers reveals a small escape door known only to initiated ones.",
    "82": "An icon of hope shines so brightly that the smoke near it becomes briefly transparent.",
    "83": "A sacrificial animal, temple deer or other sacred animal breaks out in panic.",
    "84": "The flames reach a stock of alchemical cleaners and suddenly change color and intensity.",
    "85": "A shrine of sleep radiates calm; exhausted people just want to stay there.",
    "86": "A blind oracle priest describes a safe way, although he cannot see the flames.",
    "87": "The smoke confuses the scents of various cults, triggering hallucinations or emotional memories.",
    "88": "A shrine of order remains eerily untouched, as if the fire had respected an invisible border.",
    "89": "The donation lists of the temple threaten to burn and with them burdening or protective secrets.",
    "90": "A subordinate thunder god sends a short discharge that blows up a gate – or hurts someone.",
    "91": "A wall of votive panels collapses and exposes hidden skeletons, treasures or evidence behind it.",
    "92": "A shrine of forgiveness suddenly dampens panic; for a moment, even enemies lay down their weapons.",
    "93": "A madman or truly inspired dances in the midst of the fire and calls out that the gods are present.",
    "94": "The vault above the main altar cracks loudly and threatens to give in at any moment.",
    "95": "A small guardian spirit, temple goblin or consecrated animal leads rescuers to an enclosed group.",
    "96": "The flames burn a banner and reveal below it the symbol of a repressed cult.",
    "97": "A shrine of the stars shows in smoke a constellation or an omen that could later become important.",
    "98": "The heat breaks an ancient seal under which something hidden lay.",
    "99": "Just when everything seems lost, a single prayer is heard from several shrines at the same time.",
    "100": "In the midst of the inferno, a visible miracle of several lower deities manifests for a moment at once – water, light, wind, shadow or roots interlock – and dramatically changes the course of the fire.",
    "id": "ereignisse-tempelbrand",
    "titel": "d100 Temple Fire Events",
    "description": "Dramatic events, divine manifestations, and rescue complications during a fire in a temple devoted to several gods.",
    "dice": 100,
    "parts": false,
    "header": "Events"
  },
  "ortsnamen-baukasten.json": {
    "1": [
      "Aben",
      "-au"
    ],
    "2": [
      "Abern",
      "-bach"
    ],
    "3": [
      "Achen",
      "-berg"
    ],
    "4": [
      "Adler",
      "-born"
    ],
    "5": [
      "Ahorn",
      "-bruch"
    ],
    "6": [
      "Alten",
      "-brück"
    ],
    "7": [
      "Amber",
      "-brunn"
    ],
    "8": [
      "Anger",
      "-burg"
    ],
    "9": [
      "Arken",
      "-busch"
    ],
    "10": [
      "Aschen",
      "-damm"
    ],
    "11": [
      "Auen",
      "-dorf"
    ],
    "12": [
      "Bären",
      "-eck"
    ],
    "13": [
      "Berg",
      "-fels"
    ],
    "14": [
      "Bern",
      "-feld"
    ],
    "15": [
      "Birken",
      "-furt"
    ],
    "16": [
      "blue",
      "-garten"
    ],
    "17": [
      "Blumen",
      "-grund"
    ],
    "18": [
      "Bracken",
      "green"
    ],
    "19": [
      "Brand",
      "-hag"
    ],
    "20": [
      "brown",
      "-hain"
    ],
    "21": [
      "Brom",
      "-halde"
    ],
    "22": [
      "Brunn",
      "-hall"
    ],
    "23": [
      "Buchen",
      "-heim"
    ],
    "24": [
      "Dämmer",
      "-hof"
    ],
    "25": [
      "Dorn",
      "-höhe"
    ],
    "26": [
      "Drachen",
      "-horn"
    ],
    "27": [
      "Dunkel",
      "-kamp"
    ],
    "28": [
      "Eber",
      "-kamm"
    ],
    "29": [
      "Eiben",
      "-klamm"
    ],
    "30": [
      "Eichen",
      "-klippe"
    ],
    "31": [
      "Eisen",
      "-mark"
    ],
    "32": [
      "Elben",
      "-meer"
    ],
    "33": [
      "Erlen",
      "-moor"
    ],
    "34": [
      "Falken",
      "-mühle"
    ],
    "35": [
      "Farn",
      "-rain"
    ],
    "36": [
      "Felsen",
      "-ried"
    ],
    "37": [
      "Fichten",
      "-ruh"
    ],
    "38": [
      "Finster",
      "-sand"
    ],
    "39": [
      "Flammen",
      "-schacht"
    ],
    "40": [
      "Fluss",
      "-scheid"
    ],
    "41": [
      "Forst",
      "-see"
    ],
    "42": [
      "Frost",
      "-senke"
    ],
    "43": [
      "Gold",
      "-spitz"
    ],
    "44": [
      "gray",
      "-stadt"
    ],
    "45": [
      "Grim",
      "-steg"
    ],
    "46": [
      "green",
      "-stein"
    ],
    "47": [
      "Hain",
      "-tal"
    ],
    "48": [
      "Hammer",
      "-thal"
    ],
    "49": [
      "Hasel",
      "-tor"
    ],
    "50": [
      "Hecken",
      "-trift"
    ],
    "51": [
      "Heide",
      "-ufer"
    ],
    "52": [
      "Herbst",
      "-wald"
    ],
    "53": [
      "Hirsch",
      "-wang"
    ],
    "54": [
      "Hoch",
      "-wart"
    ],
    "55": [
      "Holz",
      "-wacht"
    ],
    "56": [
      "Hohen",
      "-weg"
    ],
    "57": [
      "Jade",
      "-weiler"
    ],
    "58": [
      "Hunter",
      "-wiese"
    ],
    "59": [
      "Kalten",
      "-wind"
    ],
    "60": [
      "Kiefer",
      "-winkel"
    ],
    "61": [
      "Klingen",
      "-zell"
    ],
    "62": [
      "Königs",
      "-zelln"
    ],
    "63": [
      "Kupfer",
      "-quell"
    ],
    "64": [
      "Lärchen",
      "-strom"
    ],
    "65": [
      "light",
      "-hafen"
    ],
    "66": [
      "Lilien",
      "-kron"
    ],
    "67": [
      "Linden",
      "-ring"
    ],
    "68": [
      "Marder",
      "-graben"
    ],
    "69": [
      "Mistel",
      "-quarz"
    ],
    "70": [
      "Mond",
      "-schlucht"
    ],
    "71": [
      "Moor",
      "-plateau"
    ],
    "72": [
      "Mühlen",
      "-forst"
    ],
    "73": [
      "Nacht",
      "-auwald"
    ],
    "74": [
      "Nebel",
      "-nest"
    ],
    "75": [
      "Nord",
      "-hainen"
    ],
    "76": [
      "Ober",
      "-bruchwald"
    ],
    "77": [
      "Ochsen",
      "-kuppe"
    ],
    "78": [
      "Pilger",
      "-zahn"
    ],
    "79": [
      "Quarz",
      "-sporn"
    ],
    "80": [
      "Quell",
      "-grat"
    ],
    "81": [
      "Raben",
      "-hügel"
    ],
    "82": [
      "Regen",
      "-klippe"
    ],
    "83": [
      "Ried",
      "-torf"
    ],
    "84": [
      "Rosen",
      "-horst"
    ],
    "85": [
      "red",
      "-pfad"
    ],
    "86": [
      "Schatten",
      "-ruhen"
    ],
    "87": [
      "Schiefer",
      "-hort"
    ],
    "88": [
      "Silver",
      "-blick"
    ],
    "89": [
      "Sonnen",
      "-felde"
    ],
    "90": [
      "Stahl",
      "-land"
    ],
    "91": [
      "Stein",
      "-reich"
    ],
    "92": [
      "Sturm",
      "-strom"
    ],
    "93": [
      "Tannen",
      "-wasser"
    ],
    "94": [
      "Thorn",
      "-pass"
    ],
    "95": [
      "Ulmen",
      "-bronn"
    ],
    "96": [
      "Wald",
      "-hainwald"
    ],
    "97": [
      "Weiden",
      "-felsen"
    ],
    "98": [
      "Winter",
      "-krone"
    ],
    "99": [
      "Wolf",
      "-acker"
    ],
    "100": [
      "Zedern",
      "-furten"
    ],
    "id": "ortsnamen-baukasten",
    "titel": "d100 Place-Name Generator",
    "description": "A two-part d100 table for medieval fantasy place names. Roll once for the prefix and once for the suffix.",
    "dice": 100,
    "parts": true,
    "header": [
      "Prefix",
      "Suffix"
    ]
  },
  "ortsnamen.json": {
    "1": [
      "The Golden Pitcher",
      "Avaron",
      "Amberfall",
      "Auenfeld",
      "Arkenhall",
      "Aderstrom",
      "Abendkamm",
      "Avarien",
      "Aeloria"
    ],
    "2": [
      "The Sleeping Dragon",
      "Belmoor",
      "Aschfurt",
      "Birkendorf",
      "Aurelstadt",
      "Albenfluss",
      "Adlergrat",
      "Belmoor",
      "Alvaron"
    ],
    "3": [
      "The Three Humps",
      "Caldor",
      "Birkenhain",
      "Bruchheim",
      "Brackenhall",
      "Aschenstrom",
      "Aschenzahn",
      "Caldor",
      "Amarith"
    ],
    "4": [
      "The Black Aries",
      "Durnheim",
      "Dornwacht",
      "Dämmerdorf",
      "Calenburg",
      "Bernfluss",
      "Bärenhorn",
      "Dornmark",
      "Arkenor"
    ],
    "5": [
      "The Silver Goose",
      "Elmsfelde",
      "Eibenruh",
      "Eberfeld",
      "Durnheim",
      "Birkenlauf",
      "Bernsteinspitze",
      "Eryndor",
      "Avaron"
    ],
    "6": [
      "The Red Rooster",
      "Falkenried",
      "Falkenbrunn",
      "Eichenried",
      "Eberfels",
      "Blauwasser",
      "Blutfels",
      "Falkenmark",
      "Belthara"
    ],
    "7": [
      "The crooked spoon",
      "Grauquell",
      "Graustein",
      "Falkendorf",
      "Eisenfurt",
      "Brunnader",
      "Dornkamm",
      "Graumark",
      "Caledoria"
    ],
    "8": [
      "The Old Defense Tower",
      "Hohenfels",
      "Hohenrain",
      "Fennheim",
      "Falkenstadt",
      "Dornbach",
      "Drachenzahn",
      "Hohenland",
      "Cindorath"
    ],
    "9": [
      "The copper lantern",
      "Isental",
      "Ilmfurt",
      "Fichtenau",
      "Felsenhain",
      "Eibenfluss",
      "Düsterfels",
      "Isenmark",
      "Damaris"
    ],
    "10": [
      "The dry throat",
      "Jornwacht",
      "Jägerwald",
      "Forstweiler",
      "Gildenmark",
      "Eisenbach",
      "Ebergrat",
      "Jadekraun",
      "Durnakar"
    ],
    "11": [
      "The Golden Apple",
      "Karshain",
      "Kesselmark",
      "Grünbach",
      "Grauwacht",
      "Falkenwasser",
      "Eisenkamm",
      "Karshain",
      "Elarion"
    ],
    "12": [
      "Of the fat carp",
      "Lichtenau",
      "Lichtenquell",
      "Hainfeld",
      "Grünhaven",
      "Fernquell",
      "Falkenspitze",
      "Königsmark",
      "Elyndra"
    ],
    "13": [
      "The Last Stop",
      "Mondhain",
      "Mondwacht",
      "Haselried",
      "Hafenau",
      "Flutlauf",
      "Feuerzahn",
      "Kaldorien",
      "Erythar"
    ],
    "14": [
      "The limbing ox",
      "Nebelbruch",
      "Nebelhain",
      "Heudorf",
      "Helmsbruck",
      "Frostwasser",
      "Frostsporn",
      "Lichtenmark",
      "Falvaris"
    ],
    "15": [
      "The Brown Pony",
      "Orinth",
      "Osenbruch",
      "Hirschweiler",
      "Hohenfels",
      "Glutbach",
      "Gletscherhorn",
      "Lornheim",
      "Fendoria"
    ],
    "16": [
      "The Green Linde",
      "Rabenmark",
      "Pilgersteg",
      "Holzdorf",
      "Ilmaris",
      "Goldader",
      "Goldkamm",
      "Morgenland",
      "Galadorn"
    ],
    "17": [
      "The thirsty goblin",
      "Silberfurt",
      "Quellenruh",
      "Hügelfeld",
      "Jadern",
      "Grauwasser",
      "Grauhorn",
      "Nebelmark",
      "Ghalyra"
    ],
    "18": [
      "The salt port",
      "Tannwacht",
      "Rotschlucht",
      "Kleeheim",
      "Kaldor",
      "Grünquell",
      "Grünzacke",
      "Nordmark",
      "Graemora"
    ],
    "19": [
      "Iron barrel",
      "Uldheim",
      "Schattenau",
      "Knappendorf",
      "Königsruh",
      "Haderfluss",
      "Haderfels",
      "Orenshain",
      "Halcyr"
    ],
    "20": [
      "The Burning Torch",
      "Valdorn",
      "Steinwiese",
      "Kornau",
      "Königswacht",
      "Hirschlauf",
      "Himmelsgrat",
      "Ostmark",
      "Ilaris"
    ],
    "21": [
      "The Moon's Crucible",
      "Winterhall",
      "Talwacht",
      "Kräuterdorf",
      "Kupferhall",
      "Ilmstrom",
      "Hochfels",
      "Quellheim",
      "Isandria"
    ],
    "22": [
      "The Leaning Tower",
      "Ysmark",
      "Ulmenpfad",
      "Krugweiler",
      "Lauerhafen",
      "Jadewasser",
      "Ilmspitze",
      "Riedmark",
      "Jadessar"
    ],
    "23": [
      "The rusty sword",
      "Zornfels",
      "Waldsee",
      "Krummfurt",
      "Lichtentor",
      "Kaltquell",
      "Jorngrat",
      "Silberhain",
      "Karador"
    ],
    "24": [
      "The mist crow",
      "Arkenwald",
      "Windbruch",
      "Kupferdorf",
      "Löwentor",
      "Kornbach",
      "Kaiserzahn",
      "Sonnwald",
      "Kharanth"
    ],
    "25": [
      "The Drunken Owl",
      "Birkental",
      "Zedernruh",
      "Lindenau",
      "Mondbruck",
      "Krähenader",
      "Kalenfels",
      "Sternenmark",
      "Liorath"
    ],
    "26": [
      "The rusty anchor",
      "Cindor",
      "Quellfurt",
      "Kornheim",
      "Kronwacht",
      "Lichtenlauf",
      "Kaltgrat",
      "Lorenmark",
      "Lorandis"
    ],
    "27": [
      "The Laughing Nixe",
      "Dornau",
      "Rabenstein",
      "Lenzdorf",
      "Lichtenmark",
      "Marderlauf",
      "Klingenberg",
      "Mornthal",
      "Marnakar"
    ],
    "28": [
      "The copper boiler",
      "Eberquell",
      "Rosenmark",
      "Lindengrund",
      "Mornhafen",
      "Morgenquell",
      "Königsgrat",
      "Norrheim",
      "Myrathis"
    ],
    "29": [
      "The Drunken Gryphon",
      "Finsterried",
      "Schieferau",
      "Moorfurt",
      "Nachtfurt",
      "Nebelwasser",
      "Krähenzacke",
      "Ophira",
      "Navoris"
    ],
    "30": [
      "The amber rose",
      "Goldhain",
      "Silberrain",
      "Ochsenfurt",
      "Nordhall",
      "Nordstrom",
      "Kupferkuppe",
      "Praedor",
      "Nythoria"
    ],
    "31": [
      "The Watchful Wolf",
      "Harrowind",
      "Sonnenhang",
      "Pilgerheim",
      "Orinsbruck",
      "Osenquell",
      "Löwenzahn",
      "Quarien",
      "Ophirion"
    ],
    "32": [
      "The Feiste pike",
      "Ironthal",
      "Steinfeld",
      "Quellheim",
      "Oberwall",
      "Pilgerstrom",
      "Mondzacke",
      "Rabenwald",
      "Orinthia"
    ],
    "33": [
      "The White Boar",
      "Jaderfels",
      "Totenfurt",
      "Nebeldorf",
      "Praedor",
      "Quellwind",
      "Nebelhorn",
      "Rosenwald",
      "Praedoria"
    ],
    "34": [
      "The Torkelde Witch",
      "Kronfurt",
      "Ulmengraben",
      "Riedfeld",
      "Quorheim",
      "Rabenwasser",
      "Nordgrat",
      "Schattenhain",
      "Quendor"
    ],
    "35": [
      "The split helmet",
      "Lorenthal",
      "Wachtfels",
      "Rinderau",
      "Rabenwall",
      "Regenlauf",
      "Ophirspitze",
      "Silbermark",
      "Ravendor"
    ],
    "36": [
      "The Nine Goats",
      "Mornheim",
      "Weidensteg",
      "Rothain",
      "Rosengard",
      "Riedstrom",
      "Rabenhorn",
      "Sonnenfels",
      "Rhyndor"
    ],
    "37": [
      "The Fleak Raven",
      "Nordquell",
      "Wintersteg",
      "Schafsteg",
      "Schieferhall",
      "Rosenquell",
      "Regenkuppe",
      "Steinmark",
      "Selvaris"
    ],
    "38": [
      "The Dancing Troll",
      "Ostwald",
      "Zinnenruh",
      "Schollenheim",
      "Silberstadt",
      "Schaumfluss",
      "Riesengrat",
      "Sturmwald",
      "Serephor"
    ],
    "39": [
      "The incandescent hoof",
      "Perrinau",
      "Ahornmark",
      "Sonnenweiler",
      "Sonnenwall",
      "Schilfstrom",
      "Rosenfels",
      "Tannland",
      "Silvaron"
    ],
    "40": [
      "The Nimble Swallow",
      "Quelldorn",
      "Brackenfeld",
      "Steinweiler",
      "Steinbruck",
      "Schattenader",
      "Schildgrat",
      "Uldorien",
      "Sorandor"
    ],
    "41": [
      "The Singing Stone",
      "Rotsenke",
      "Dornrain",
      "Taldorf",
      "Sturmhafen",
      "Silberstrom",
      "Schattenhorn",
      "Valdorn",
      "Stormara"
    ],
    "42": [
      "The Elfalb",
      "Steinwacht",
      "Eichenwacht",
      "Ulmenau",
      "Tannburg",
      "Sonnenlauf",
      "Silbergrat",
      "Waldheim",
      "Sundarim"
    ],
    "43": [
      "The Golden Trout",
      "Trübersee",
      "Frostquell",
      "Waldheim",
      "Uldenhall",
      "Spiegelbach",
      "Sonnenkuppe",
      "Wintermark",
      "Talandor"
    ],
    "44": [
      "The Seventh Star",
      "Ulmenau",
      "Glutsteg",
      "Wasserau",
      "Valenbruck",
      "Steinquell",
      "Steinzahn",
      "Xeranthia",
      "Thamor"
    ],
    "45": [
      "The growling bear",
      "Varnheim",
      "Heidefurt",
      "Wiesengrund",
      "Wellenmark",
      "Sternlauf",
      "Sternenhorn",
      "Ysorien",
      "Uldorim"
    ],
    "46": [
      "The Green Sailing",
      "Westmark",
      "Igelhain",
      "Winterheim",
      "Westfurt",
      "Tannenquell",
      "Sturmgrat",
      "Zedoria",
      "Valoria"
    ],
    "47": [
      "The Black Cat",
      "Ylvenau",
      "Jadestein",
      "Wolfsau",
      "Windmark",
      "Tiefwasser",
      "Tannhorn",
      "Abendmark",
      "Velaryn"
    ],
    "48": [
      "The Honey Moon",
      "Zinnenwald",
      "Krähenfurt",
      "Zedernfeld",
      "Ylvenstadt",
      "Trauerfluss",
      "Tiefkuppe",
      "Bernsteinland",
      "Veyrath"
    ],
    "49": [
      "The White Hirsch",
      "Aschenfurt",
      "Lerchenfeld",
      "Ackerheim",
      "Zedernhall",
      "Uferstrom",
      "Todesgrat",
      "Drachenmark",
      "Wyrmara"
    ],
    "50": [
      "The amber barrel",
      "Bromtal",
      "Mühlengraben",
      "Birkenweiler",
      "Aschenburg",
      "Wellenlauf",
      "Uldkamm",
      "Eichenreich",
      "Xandria"
    ],
    "51": [
      "The Green Boiler",
      "Corvain",
      "Sturmhain",
      "Steinau",
      "Sternenfels",
      "Sturmader",
      "Sturmzahn",
      "Sonnenmark",
      "Thalorien"
    ],
    "52": [
      "The Silver Cup",
      "Drachenruh",
      "Tannengrund",
      "Tannheim",
      "Sturmwacht",
      "Taunfluss",
      "Talhorn",
      "Sturmreich",
      "Uldareth"
    ],
    "53": [
      "The Old Bridge",
      "Eibenhall",
      "Ulmenhof",
      "Uhlenried",
      "Talring",
      "Ulmenstrom",
      "Ulmenkamm",
      "Talandor",
      "Valerion"
    ],
    "54": [
      "The blue deer",
      "Falkenquell",
      "Veldenau",
      "Weilerau",
      "Torenheim",
      "Velisar",
      "Velenspitze",
      "Uldmark",
      "Vespera"
    ],
    "55": [
      "The Traveller's Candle",
      "Glutkamm",
      "Waldesruh",
      "Winterried",
      "Velenburg",
      "Waldstrom",
      "Waldkamm",
      "Valoria",
      "Westoria"
    ],
    "56": [
      "The octopus",
      "Hirschau",
      "Xerfall",
      "Ziegenhain",
      "Westmark",
      "Winterwasser",
      "Wintergrat",
      "Westmark",
      "Xeranth"
    ],
    "57": [
      "Lost Boots",
      "Immerquell",
      "Ysental",
      "Abendweiler",
      "Winterhall",
      "Zedernquell",
      "Zornspitze",
      "Zorndor",
      "Ysoria"
    ],
    "58": [
      "The crescent moon",
      "Jarnfels",
      "Zedernfurt",
      "Buchenried",
      "Ysandor",
      "Abendstrom",
      "Amberkuppe",
      "Ysland",
      "Zandorim"
    ],
    "59": [
      "Soot chimney",
      "Königsried",
      "Abendstein",
      "Drosselheim",
      "Amberstadt",
      "Bernsteinlauf",
      "Brackenfels",
      "Amberien",
      "Zorathia"
    ],
    "60": [
      "The Happy Club",
      "Lornsee",
      "Bärenhang",
      "Eibenweiler",
      "Zinnenburg",
      "Dämmerfluss",
      "Caldorhorn",
      "Brackenor",
      "Amberis"
    ],
    "61": [
      "The Golden Ear",
      "Marderfurt",
      "Calenau",
      "Furtheim",
      "Bernsteinfurt",
      "Eryndra",
      "Donnergrat",
      "Corvain",
      "Bravaron"
    ],
    "62": [
      "The Broken Spear",
      "Nebelwacht",
      "Dämmerbrunn",
      "Grünweiler",
      "Corvantis",
      "Falkenader",
      "Eibenzacke",
      "Finstermark",
      "Caeloria"
    ],
    "63": [
      "The Silent Source",
      "Oakenhall",
      "Eberfurt",
      "Heckenfeld",
      "Drachenwacht",
      "Glimmerlauf",
      "Falkenkamm",
      "Dämmerland",
      "Duskara"
    ],
    "64": [
      "The Red Tower",
      "Praedor",
      "Fichtenruh",
      "Immenried",
      "Eichenhall",
      "Himmelsquell",
      "Glutkamm",
      "Eibenland",
      "Ebonreach"
    ],
    "65": [
      "The Moon Sheep",
      "Quarnheim",
      "Goldquell",
      "Kaltenau",
      "Flammfurt",
      "Immerfluss",
      "Hochzahn",
      "Grünmark",
      "Feralis"
    ],
    "66": [
      "The crown of pigeons",
      "Riedmark",
      "Haderwald",
      "Lärchenheim",
      "Grauburg",
      "Jorstrom",
      "Immerfels",
      "Hirschmark",
      "Glavorn"
    ],
    "67": [
      "The Old Customs Court",
      "Sturmfels",
      "Isenklamm",
      "Marderfeld",
      "Hadermark",
      "Kelterbach",
      "Jadekuppe",
      "Immerreich",
      "Highthera"
    ],
    "68": [
      "The Grey Wolf",
      "Tormund",
      "Klingenrain",
      "Nussdorf",
      "Irongard",
      "Lornfluss",
      "Knochengrat",
      "Jadedor",
      "Iskandor"
    ],
    "69": [
      "The sweet meadow",
      "Ulvengrat",
      "Lichtenau",
      "Oberried",
      "Jaspistor",
      "Moorwasser",
      "Lauerfels",
      "Kesselmark",
      "Jhaelor"
    ],
    "70": [
      "The Wide Stairs",
      "Velisar",
      "Moorgrund",
      "Pflaumenheim",
      "Klingenwall",
      "Nachtfluss",
      "Mondgrat",
      "Lorenwald",
      "Korvath"
    ],
    "71": [
      "The Copper Rooster",
      "Wolfsquell",
      "Nebelsteg",
      "Quendelau",
      "Lorensheim",
      "Ophirstrom",
      "Nebelspitze",
      "Moorreich",
      "Lumeria"
    ],
    "72": [
      "The smoking barrel",
      "Xandor",
      "Ochsengrund",
      "Rabenfeld",
      "Marmorhall",
      "Perlfluss",
      "Orinberg",
      "Nordorien",
      "Mythrassa"
    ],
    "73": [
      "The Laughing Harp",
      "Ysental",
      "Pappelrain",
      "Schlehdorf",
      "Nordbruck",
      "Quellenwind",
      "Praedorfels",
      "Ostrand",
      "Norathis"
    ],
    "74": [
      "The stone cup",
      "Zedernmark",
      "Riedwacht",
      "Silberau",
      "Osthafen",
      "Rauschstrom",
      "Quellsporn",
      "Pilgerland",
      "Olyndor"
    ],
    "75": [
      "The Tired Pilgrim",
      "Abendhain",
      "Sommerquell",
      "Sommerheim",
      "Pilgerhall",
      "Sommerwasser",
      "Rabenkamm",
      "Quenland",
      "Phaedoria"
    ],
    "76": [
      "The scarlet fox",
      "Bärenfels",
      "Grünwacht",
      "Golddorf",
      "Goldhafen",
      "Goldstrom",
      "Graugrat",
      "Goldmark",
      "Goldoria"
    ],
    "77": [
      "The Leaning Shield",
      "Calenfurt",
      "Himmelsrain",
      "Hagendorf",
      "Hohenbrück",
      "Hainfluss",
      "Himmelssporn",
      "Haderland",
      "Hesperon"
    ],
    "78": [
      "The boar tooth",
      "Dunkelried",
      "Eisenquell",
      "Igelheim",
      "Isenstadt",
      "Isenlauf",
      "Isengrat",
      "Irondor",
      "Ilyrion"
    ],
    "79": [
      "The shattered horn",
      "Eryndor",
      "Kranichmoor",
      "Jägerdorf",
      "Jorwacht",
      "Jägerstrom",
      "Jägerhorn",
      "Jornreich",
      "Jorath"
    ],
    "80": [
      "The Saffron Moon",
      "Felswacht",
      "Lärchenwacht",
      "Kesselried",
      "Kesselburg",
      "Klingenfluss",
      "Kesselzahn",
      "Kronland",
      "Kaledor"
    ],
    "81": [
      "The Four Winds",
      "Graumark",
      "Mondensteg",
      "Lerchweiler",
      "Löwenhall",
      "Lerchenlauf",
      "Lichtgrat",
      "Lichtenland",
      "Letharis"
    ],
    "82": [
      "The whistling boiler",
      "Hochquell",
      "Nordbrunn",
      "Mühlau",
      "Mondstadt",
      "Mondwasser",
      "Mornzahn",
      "Mondmark",
      "Morvannon"
    ],
    "83": [
      "The brass falcon",
      "Ironshade",
      "Ockerhain",
      "Nesselgrund",
      "Nebelmark",
      "Nebelader",
      "Nordkamm",
      "Nebelreich",
      "Nordrien"
    ],
    "84": [
      "The Last Barrel",
      "Jadekamm",
      "Pfauenfeld",
      "Ochsweiler",
      "Oakhall",
      "Ockerstrom",
      "Ockerhorn",
      "Orinthia",
      "Otherys"
    ],
    "85": [
      "The Grey Coat",
      "Klingenau",
      "Quarzbach",
      "Pappelried",
      "Purpurheim",
      "Pappelstrom",
      "Pilgerkamm",
      "Purpurmark",
      "Pyranor"
    ],
    "86": [
      "The Golden Donkey",
      "Lyrendorf",
      "Rotkamm",
      "Quellried",
      "Quarzbruck",
      "Quarzlauf",
      "Quarzhorn",
      "Quellmark",
      "Quelthas"
    ],
    "87": [
      "The Twelve Candles",
      "Moorhain",
      "Salzwind",
      "Rosenau",
      "Rotenhall",
      "Rotsandstrom",
      "Rotenfels",
      "Rotenreich",
      "Rhenoria"
    ],
    "88": [
      "The granate",
      "Norrheim",
      "Ophira",
      "Tannwacht",
      "Seidenmark",
      "Silberbach",
      "Schieferhorn",
      "Seidenmark",
      "Solvaron"
    ],
    "89": [
      "The Runestone",
      "Rabenquell",
      "Uferhall",
      "Sauerfeld",
      "Thalburg",
      "Tannstrom",
      "Tannspitze",
      "Thalorien",
      "Talvaria"
    ],
    "90": [
      "The Hellenic Anvil",
      "Sonnemark",
      "Vierwinkel",
      "Tannengrund",
      "Ulmenstadt",
      "Uferlauf",
      "Uralspitze",
      "Ulvmark",
      "Umberon"
    ],
    "91": [
      "Eel shimmering",
      "Thalgrim",
      "Wildau",
      "Uferdorf",
      "Varnheim",
      "Vierquell",
      "Viergrat",
      "Varnor",
      "Vardessa"
    ],
    "92": [
      "The black broom",
      "Umberwald",
      "Yorhain",
      "Vogelried",
      "Waldbruck",
      "Waldader",
      "Waldsporn",
      "Waldor",
      "Wyrandor"
    ],
    "93": [
      "The Whispering Forest",
      "Vesperau",
      "Zornfurt",
      "Weidenheim",
      "Xenhaven",
      "Windwasser",
      "Windhorn",
      "Westorien",
      "Xaloria"
    ],
    "94": [
      "The crooked wheel",
      "Waldruh",
      "Amselried",
      "Wiesenau",
      "Ysmark",
      "Yorstrom",
      "Xerzahn",
      "Xenor",
      "Ysvaris"
    ],
    "95": [
      "The Iron Seagull",
      "Xeranth",
      "Braunquell",
      "Zedernried",
      "Zorngard",
      "Zornquell",
      "Ysensporn",
      "Yrdor",
      "Zethar"
    ],
    "96": [
      "The Sleepless Giant",
      "Yrdor",
      "Dornklamm",
      "Amselheim",
      "Auenstadt",
      "Auenbach",
      "Zedernkuppe",
      "Zedorien",
      "Avarith"
    ],
    "97": [
      "The red plum",
      "Zorngrat",
      "Ebermark",
      "Braunweiler",
      "Brunnstadt",
      "Braunquell",
      "Amselgrat",
      "Aelmark",
      "Brackenor"
    ],
    "98": [
      "The Wolf and the Krug",
      "Aeloria",
      "Felsengrün",
      "Dornweiler",
      "Dornwall",
      "Drachenlauf",
      "Braunfels",
      "Braunmark",
      "Corandis"
    ],
    "99": [
      "The Golden Sleep",
      "Brackenhall",
      "Graubrück",
      "Eberried",
      "Eryndor",
      "Eibenquell",
      "Dämmerhorn",
      "Calenor",
      "Dravaria"
    ],
    "100": [
      "The Queen's Rest",
      "Callau",
      "Hohenbrunn",
      "Fichtenheim",
      "Finstermark",
      "Fennfluss",
      "Erynkamm",
      "Dunmark",
      "Everion"
    ],
    "id": "ortsnamen",
    "titel": "Various Place Names",
    "description": "Roll on this d100 table for ready-made names for taverns, villages, cities, rivers, mountains, countries, and continents.",
    "dice": 100,
    "parts": true,
    "header": [
      "Tavern",
      "Locations",
      "Villages",
      "Cities",
      "Countries",
      "Rivers",
      "Mountains",
      "Countries",
      "Continents"
    ]
  },
  "taverne-bauskasten.json": {
    "1": [
      "Golden",
      "Pitcher"
    ],
    "2": [
      "Sleeping",
      "Dragon"
    ],
    "3": [
      "Red",
      "Boar"
    ],
    "4": [
      "Black",
      "Wolf"
    ],
    "5": [
      "Silver",
      "Stag"
    ],
    "6": [
      "Green",
      "Griffin"
    ],
    "7": [
      "Thirsty",
      "Bear"
    ],
    "8": [
      "Old",
      "Anchor"
    ],
    "9": [
      "Rusty",
      "Helm"
    ],
    "10": [
      "Drunken",
      "Spear"
    ],
    "11": [
      "Laughing",
      "Cauldron"
    ],
    "12": [
      "Burning",
      "Tower"
    ],
    "13": [
      "Limping",
      "Ox"
    ],
    "14": [
      "Singing",
      "Falcon"
    ],
    "15": [
      "Barking",
      "Dog"
    ],
    "16": [
      "Howling",
      "Raven"
    ],
    "17": [
      "Copper",
      "Chalice"
    ],
    "18": [
      "Iron",
      "Shield"
    ],
    "19": [
      "Glass",
      "Cup"
    ],
    "20": [
      "Stone-Gray",
      "Ram"
    ],
    "21": [
      "Blue",
      "Moon"
    ],
    "22": [
      "White",
      "Star"
    ],
    "23": [
      "Gray",
      "Donkey"
    ],
    "24": [
      "Brown",
      "Stallion"
    ],
    "25": [
      "Weary",
      "Pilgrim"
    ],
    "26": [
      "Watchful",
      "Guard"
    ],
    "27": [
      "Swift",
      "Fox"
    ],
    "28": [
      "Wild",
      "Boar"
    ],
    "29": [
      "Cunning",
      "Kobold"
    ],
    "30": [
      "Whistling",
      "Tomcat"
    ],
    "31": [
      "Whispering",
      "Forest"
    ],
    "32": [
      "Thundering",
      "Anvil"
    ],
    "33": [
      "Glowing",
      "Spark"
    ],
    "34": [
      "Cracked",
      "Tankard"
    ],
    "35": [
      "Lopsided",
      "Spoon"
    ],
    "36": [
      "Crooked",
      "Nail"
    ],
    "37": [
      "Rune-Carved",
      "Stone"
    ],
    "38": [
      "Pale",
      "Lion"
    ],
    "39": [
      "Honey-Yellow",
      "Mead"
    ],
    "40": [
      "Misty",
      "Morningstar"
    ],
    "41": [
      "Sooty",
      "Chimney"
    ],
    "42": [
      "Sweet",
      "Apple"
    ],
    "43": [
      "Salty",
      "Harbor"
    ],
    "44": [
      "Distant",
      "Wanderer"
    ],
    "45": [
      "Last",
      "Road"
    ],
    "46": [
      "First",
      "Cup"
    ],
    "47": [
      "Proud",
      "Knight"
    ],
    "48": [
      "Lost",
      "Boot"
    ],
    "49": [
      "Split",
      "Skull"
    ],
    "50": [
      "Glowing",
      "Hoof"
    ],
    "51": [
      "Cold",
      "Well"
    ],
    "52": [
      "Warm",
      "Hearth"
    ],
    "53": [
      "Blessed",
      "Hammer"
    ],
    "54": [
      "Forgotten",
      "King"
    ],
    "55": [
      "Hidden",
      "Path"
    ],
    "56": [
      "Silent",
      "Messenger"
    ],
    "57": [
      "Dancing",
      "Troll"
    ],
    "58": [
      "Scarlet",
      "Rooster"
    ],
    "59": [
      "Golden-Brown",
      "Ram's Head"
    ],
    "60": [
      "Amber",
      "Fish"
    ],
    "61": [
      "Dim",
      "Cellar"
    ],
    "62": [
      "Cheerful",
      "Reveler"
    ],
    "63": [
      "Gloomy",
      "Giant"
    ],
    "64": [
      "Storm-Tossed",
      "Mast"
    ],
    "65": [
      "Moonless",
      "Sky"
    ],
    "66": [
      "Sunlit",
      "Hall"
    ],
    "67": [
      "Traveling",
      "Wagon"
    ],
    "68": [
      "Lone",
      "Rider"
    ],
    "69": [
      "Clinking",
      "Pouch"
    ],
    "70": [
      "Clever",
      "Raven's Head"
    ],
    "71": [
      "Red-Bearded",
      "Dwarf"
    ],
    "72": [
      "Shiny",
      "Penny"
    ],
    "73": [
      "Fat",
      "Griffin"
    ],
    "74": [
      "Creaking",
      "Wagon Wheel"
    ],
    "75": [
      "Staggering",
      "Buck"
    ],
    "76": [
      "Shimmering",
      "Eel"
    ],
    "77": [
      "Shady",
      "Juggler"
    ],
    "78": [
      "Sparkling",
      "Ruby"
    ],
    "79": [
      "Stranded",
      "Sailor"
    ],
    "80": [
      "Enchanted",
      "Mirror"
    ],
    "81": [
      "Still",
      "Spring"
    ],
    "82": [
      "Arrow-Swift",
      "Hare"
    ],
    "83": [
      "Dark",
      "Cellar Barrel"
    ],
    "84": [
      "Smoky",
      "Barrel"
    ],
    "85": [
      "Spiced",
      "Mead Jug"
    ],
    "86": [
      "Broken",
      "Arrow"
    ],
    "87": [
      "Heavy",
      "Hammerhead"
    ],
    "88": [
      "Deep",
      "Shaft"
    ],
    "89": [
      "Surging",
      "Seal"
    ],
    "90": [
      "Foaming",
      "Cider Barrel"
    ],
    "91": [
      "Three-Eyed",
      "Billy Goat"
    ],
    "92": [
      "One-Eyed",
      "Giant"
    ],
    "93": [
      "Spotted",
      "Stallion's Head"
    ],
    "94": [
      "Purple",
      "Phoenix"
    ],
    "95": [
      "Winter-Cold",
      "Fireplace"
    ],
    "96": [
      "Summer-Warm",
      "Garden"
    ],
    "97": [
      "Blood-Red",
      "Dagger"
    ],
    "98": [
      "Gentle",
      "Wind"
    ],
    "99": [
      "Merry",
      "Minstrel"
    ],
    "100": [
      "Royal",
      "Griffin's Head"
    ],
    "id": "taverne-baukasten",
    "titel": "d100 Tavern Name Generator",
    "description": "Roll once for the adjective and once for the noun to create a tavern or inn name.",
    "dice": 100,
    "parts": true,
    "header": [
      "Adjective",
      "Noun"
    ]
  },
  "traeume-athene+poseidon.json": {
    "1": "You stand on a cliff over the black sea, while an owl sits on your shield and looks into the surf as if it were expecting an enemy there.",
    "2": "A bearded king silently puts a hand on your shoulder, but his shadow ends in a broken spear.",
    "3": "You wander through burning walls without knowing their name, while behind you a single helmet remains in the dust.",
    "4": "Athena hands you a spear of white light, but Poseidon is pulling with a wave on his shaft.",
    "5": "You see a palace made of ithaca stone, but its doors open directly into the ruins of a foreign city.",
    "6": "A man with tired eyes calls you son, while behind him the sea hisses liars.",
    "7": "In your dream you kneel before an altar of Athena, but the holy water tastes like salt.",
    "8": "You see a little boy on a battlefield who is carried away by two men at once: a victor and a dead man.",
    "9": "An owl sits on a broken Trojan wall and looks at you as if she knows your true name.",
    "10": "You hold a sword in your hand, but the metal reflects not your face, but the features of a fallen prince.",
    "11": "Poseidon sends you a ship without rudder in a dream, on which only a spear and a child cape lie.",
    "12": "You stand in the courtyard of a palace while Athena draws a chalk line that you should never cross.",
    "13": "A man with the voice of Odysseus, but without a face, says: Staying away is not forgetting.",
    "14": "You see a wooden horse, but from within it no warriors penetrate, but children's cries and prayers.",
    "15": "A golden helmet rolls over marble floor and remains in front of your feet; inside is only a name that you cannot read.",
    "16": "You will walk through a maze of ship jams that ends in a Trojan throne hall.",
    "17": "Athena puts on you a laurel wreath that slowly turns into a wreath of spearheads.",
    "18": "In the dream, Ithaka lies peacefully in the morning light, but under the island something like a sleeping heart of anger throbbs.",
    "19": "You fight against waves with shield and sword until the sea itself adopts your fighting style.",
    "20": "A strange old man calls you the heir of two defeats and disappears into the fog.",
    "21": "You see Odysseus sitting on a throne, but instead of a scepter he holds a broken children’s chain in his hand.",
    "22": "A voice whispers: It is not he who begat thee that formed thee, but blood remembers his way.",
    "23": "You go through a library of Athena where all the maps lead to Troy, even those of Ithaca.",
    "24": "Poseidon strikes into the sea with his trident, and each wave carries a different face of your father.",
    "25": "You stand in front of a tomb without a name, but decorated with Trojan lions and ithak olive branches.",
    "26": "In a dream, someone calls you from the deck of a ship, but you do not know whether it is a father or an enemy.",
    "27": "An owl chops on a bronze helmet until black horse hair comes out underneath.",
    "28": "You see yourself sitting at Odysseus’ table as a child, while an invisible hand arranges oracle shards in the background.",
    "29": "Athena speaks to you in a soft voice, but behind her a storm surge is piling up.",
    "30": "You carry a standard through a city of fire; at the front is the sign of Ithaka, on the back of Troy.",
    "31": "In your dream, Odysseus gives you a knife with the warning: Not everything that cuts is betrayal.",
    "32": "You will find a child sign on the beach with the Trojan horse on it – and you do not know why it seems familiar to you.",
    "33": "Poseidon’s temple is empty, only a wet trail leads to an altar of Athena.",
    "34": "A winged helmet is on a pillow, but when you put it on, you hear battle cries from a burning city.",
    "35": "You see Penelope in the dream weaving a mantle, in whose pattern city walls and waves wind around each other.",
    "36": "A blind seer points to you and says: Loved, sent and feared.",
    "37": "You stand at a fork on the left, a palace under olive trees, and on the right a city of ashes and gold.",
    "38": "Odysseus embraces you in a dream, but between you there is a spear in the ground.",
    "39": "An owl flies over the sea and loses feathers that fall into the water as small ships.",
    "40": "You hear a woman’s voice say in her sleep: Wisdom does not protect against the price of truth.",
    "41": "A prince in Trojan armor kneels before you and takes off his helmet – underneath is your face.",
    "42": "You wake up in a dream in a strange bed, while outside at the same time sound sea noise and battle drums.",
    "43": "Athena shows you a chessboard of black and gold; the last character bears your name.",
    "44": "Poseidon pulls a furrow through the sea with one finger, which turns into a scar on your chest.",
    "45": "You see Odysseus as a young man from Troy, with a bundle in his arm and tears in view.",
    "46": "In your dream, your shield is half owl, half jumping dolphin, and both sides argue with each other.",
    "47": "An unfinished fresco shows the fall of Troy, but the most important figure has been knocked out.",
    "48": "You wander through a temple full of statues of Athena; in each one stands another possible father.",
    "49": "On a table are two loaves: one sprinkled with olives, one with pomegranate seeds; you may take only one.",
    "50": "Poseidon whispers to you: Even wisdom has limits when it defies the sea.",
    "51": "You dream of an oath that Odysseus swore before Athena while holding you in his arms as a baby.",
    "52": "An old helmet from Troy is described inside with ithakian blessing formulas.",
    "53": "You stand in full armor before a child who turns out to be both Odysseus and Hector at the same time.",
    "54": "An owl sits on the mast of a ship until a wave pushes it away and it reappears as a spear.",
    "55": "You go through the remains of a battle and find only two things intact: a toy and an Eidring.",
    "56": "Athena holds a mirror for you; in it you see no hero, but a decision.",
    "57": "In the dream, a choir of Trojan women calls you return, while ithak voices sing demise.",
    "58": "You stand on a city wall and you don’t know whether to defend it or storm it.",
    "59": "Odysseus sits alone by the fire and reads a prophecy that goes up in flames every time you get closer.",
    "60": "A man with noble Trojan features silently puts a cape on you before the sea swallows it.",
    "61": "Poseidon’s wrath is a ship’s graveyard where only your name is carved intact in wood.",
    "62": "You see a sword that is in the earth of Ithaca, but its blade is made of Trojan bronze.",
    "63": "Athena will take you to a garden of olive trees, under whose roots lie helmets and bones.",
    "64": "A child asks you in a dream: If you knew whose son you are, whom would you betray?",
    "65": "You walk through Ithaca’s halls, but all the servants wear Trojan mourning pads.",
    "66": "An owl picks up a shell and inside it you will find the picture of a burning city.",
    "67": "You dream, Odysseus will set you on a journey, but every way back to the palace is swallowed by waves.",
    "68": "In a bronze bowl, Athena reads your future: fame, truth, loss and a dying king.",
    "69": "Poseidon rises from the sea and speaks not to you, but to Athena: This is your plaything.",
    "70": "A Trojan spear is in the bottom of an Ithakian temple, and no one seems to see it except you.",
    "71": "You are sitting at the banquet with Odysseus, but every empty chair is marked with the name of a fallen man.",
    "72": "In a dream, a woman kisses you on the forehead with light and says: You are loved even if love knows fear.",
    "73": "A shadow with the attitude of Hector trains you silently in sword fighting, without ever turning around.",
    "74": "Athena writes a single word on your shield, but saltwater always erases it.",
    "75": "You will find a Trojan children’s amulet in your travel bag, even though you have never owned it.",
    "76": "Poseidon lets a palace flood in a dream, but only a nursery remains dry.",
    "77": "An oracle shouts: The son who was not allowed to stay will return one day when it is too late.",
    "78": "You stand before Odysseus, who is wearing a crown that is slowly becoming a thorny ripe of ship’s nails.",
    "79": "In a dream, Athena holds your hand while you walk across the sea, but behind you chains run through the water.",
    "80": "You hear the word Father from two directions at once: from the sea and from a burning wall.",
    "81": "An owl lands on a Trojan statue and turns it into a signpost to Ithaca.",
    "82": "You dream of a last conversation with Odysseus that never happened, but hurts like memory.",
    "83": "A small wooden horse swims in a puddle that expands into an ocean.",
    "84": "Poseidon shows you an island of bones and says: There end cunning and wisdom.",
    "85": "You kneel in a temple of Athena, but the ground beneath you is built of planks.",
    "86": "A man in Trojan armor silently puts his hand on your heart, and you feel the same gesture of Odysseus’ hand about it.",
    "87": "In the dream, Penelope stands between you and a locked door and weaves a border with tears.",
    "88": "Athena shows you a spear that is only straight when you judge it against yourself.",
    "89": "You see a throne room where every council is accompanied by owls, but seeps through each pillar of seawater.",
    "90": "A raptor carries a bloody helmet across the sea until he lays it down in front of an altar.",
    "91": "Odysseus calls you my son, while behind him an invisible voice not only complements.",
    "92": "You dream of a tournament where you fight against an unknown Trojan knight who knows your movements.",
    "93": "Poseidon dreams of breaking a statue of Athena, but from the ruins grows an olive tree.",
    "94": "You are on a ship between Ithaca and Troy, and both coasts move away from you at the same time.",
    "95": "An old oracle writes your name next to that of a king and a fallen hero.",
    "96": "Athena says, Truth is not a blade; it is what remains when blades break.",
    "97": "You see Odysseus at the end of his life, alone on the shore, and behind you falls the shadow of a spear upon him.",
    "98": "An owl and seahorse pull in opposite directions on your coat until the fabric breaks.",
    "99": "In the dream, the last door finally opens: behind it stand Odysseus, Hector and Athena silently next to each other.",
    "100": "You stand on the walls of a nameless city over a storm-swept sea. Athena puts her hand on your shoulder, Poseidon’s waves strike against the foundation, and two voices – that of a loving father and that of a fallen hero – say at once: you will decide what remains of us.",
    "id": "traeume-athene+poseidon",
    "titel": "Dream Table for the Conflict between Athena and Poseidon",
    "description": "Dreams of one for Astyax with reference to Athena, Poseidon, Ethaka, hidden origin and prophecy.",
    "dice": 100,
    "parts": false,
    "header": "Dreams"
  },
  "traeume-druidin.json": {
    "1": "You sit on a mossy stone as a child while your grandma shows you how to distinguish the whisper of young birches from ordinary wind.",
    "2": "A robin lands on your finger and sings the same melody that your grandma used to call you to study with.",
    "3": "You walk barefoot through taunasses grass and find the tiny traces of your parents crossing into a forest trail somewhere on the horizon.",
    "4": "An ancient oak tree opens two eyes in its bark and asks you if you still know which mushroom heals and which only tells beautiful lies.",
    "5": "Your grandma brews tea from fern tips and moon blooms, and each cup briefly shows you a different place your parents could be storing right now.",
    "6": "You sleep in a nest of clover and moss, while fireflies above you draw constellations in the form of animals.",
    "7": "A badger with a silver nose leads you to a hidden grove where every stone smells like rain.",
    "8": "You hear your parents’ laughter among the trees, but as you go after them, you only find a circle of mushrooms and fresh hazel leaves.",
    "9": "A snail carries a tiny house on her back that looks just like your grandma’s hut.",
    "10": "Your grandma puts soil in your hand and says that every good druidin must first learn to listen before she speaks.",
    "11": "You see a river where the fish swim upstream as little lights, humming stories from distant lands.",
    "12": "A fox sleeps curled up in your lap, while on the edge of the forest two familiar figures move on without turning around.",
    "13": "Between tree roots grows a wreath of mushrooms, and in each cap is reflected another evening with your grandma.",
    "14": "You float on a large maple leaf over an endless forest landscape where somewhere your parents’ campfire flashes.",
    "15": "A toad with friendly eyes carries a small walking stick in its mouth and solemnly lays it at your feet.",
    "16": "The wind weaves a face similar to your grandma from birch pollen and nods silently at you.",
    "17": "You plant seeds in a black soil, and from each one grows immediately a tiny tree with golden leaves.",
    "18": "A squirrel steals a nut from you in a dream and hides it in an old magic book of your grandma.",
    "19": "Your parents wave to you from a hill, but between you an entire forest grows in seconds.",
    "20": "An old deer lowers his antlers so that you can hang small chimes of acorns and feathers on them.",
    "21": "You follow a stream of clear water, in which the pebbles shine like small moons.",
    "22": "Your grandma sits on a tree stump and carves tiny animal figures out of bark, which then run away alive.",
    "23": "A whole swarm of butterflies carries scraps of letters through the forest; each one has only one word in your parents’ handwriting.",
    "24": "You pitch a tent of ferns, and the tent buzzes at night quietly the same lullaby as your grandma used to.",
    "25": "An owl brings you in the dream a smooth stone, in which the stars of last fall are enclosed.",
    "26": "You’re going through a rain of petals that turn into little green runes on your skin.",
    "27": "A tree trunk opens like a door and shows you your grandma’s secret storage hiding place for herbs and honey.",
    "28": "In the moonlight, badgers, hares and foxes dance in a circle and politely leave a seat.",
    "29": "You will find a path of mushroom circles that will always take you back to the same peaceful pond.",
    "30": "Your parents are sitting by a distant campfire and roasting chestnuts while their shadows look like wandering trees.",
    "31": "You hear the slow murmur of roots under the earth telling stories from the last century to each other.",
    "32": "Your grandma will show you how to collect rope from spiderwebs without damaging the web.",
    "33": "A wild cat brings you a bunch of herbs that contains the exact mixture your grandma always used for fever.",
    "34": "A beaver builds a dam of colorful autumn leaves instead of wood and nods proudly as you praise it.",
    "35": "You sit on a huge mushroom and look out over a forest that turns into a different season with every breath.",
    "36": "A crane will pull over you and drop a single silver feather that smells of morning dew.",
    "37": "The floor under your feet becomes soft like moss and carries you like a bed through a silent grove.",
    "38": "You find a basket full of berries that your grandma must have packed for you, even though no one is to be seen.",
    "39": "A rainbow does not end in the sky, but begins at the roots of an ancient pasture.",
    "40": "You see your parents on a boat from reeds descending a river accompanied by otters.",
    "41": "A hedgehog carries apple blossoms on its spines and bowed as if it had an important message for you.",
    "42": "Your grandma asks you to feel the difference between silent earth and sleeping earth.",
    "43": "A swarm of little frogs jumps to the beat of a song you know from your childhood.",
    "44": "You sleep in the branches of an old oak tree while woodpeckers knock in the bark patterns like Druidic characters.",
    "45": "A cloud in the form of a rabbit pulls deep over the ground and eats clover as it passes.",
    "46": "You collect mushrooms with your grandma, but each mushroom contains a tiny starry sky on its bottom when it is turned over.",
    "47": "A Bach speaks with your mother’s voice and laughs at a joke that only your family knows.",
    "48": "A fox and a crow argue friendly about who can lead you to a hidden grove first.",
    "49": "You see your old learning place in the forest, but every root is now covered with gently glowing moss.",
    "50": "A dragonfly with emerald green wings circles three times around your head and then flies away towards sunrise.",
    "51": "Your grandma lets seeds trickle out of her pocket to the ground, and from each grows a different sacred tree.",
    "52": "A circle of mushrooms rises like small stools from the ground, as if the forest were waiting for a conversation with you.",
    "53": "You hear your parents’ distant horn, but instead of echo, forest birds respond in the same tone sequence.",
    "54": "An old deer leads you to a spring, in whose water you see yourself as a small child with muddy knees.",
    "55": "Between ferns lies a small carved spoon, just like the one your grandma stirt healing potions with.",
    "56": "A vineyard snail draws a silver track that turns out to be a map of an unknown forest.",
    "57": "You pick elderberries, and each one contains a picture of your parents traveling for a heartbeat.",
    "58": "A rabbit sits in front of you and washes itself with such seriousness as if he were performing a ritual.",
    "59": "The stars sink deep between the branches until you can pick them like glowing fruit.",
    "60": "Your grandma puts an acorn in your pocket and says that you only understand some ways when you take root.",
    "61": "A waterfall rushes backwards and fills the clouds with rain.",
    "62": "You see two small lights wandering through a dark forest and recognize in them the lanterns of your parents.",
    "63": "An old raven speaks only in the name of trees and seems to expect you to answer.",
    "64": "In a meadow, deer, rabbits and foxes sleep peacefully next to each other as if there were no fear in the world.",
    "65": "You learn in the dream how to weave a blessing spell from three blades of grass and a dewdrop.",
    "66": "A willow bends down low to you so that in its reflection under the roots you can see the sky.",
    "67": "Your grandma has bound small figures of your parents from herbs and puts them on a window stick in the morning light.",
    "68": "A dozen fireflies form the outline of a cozy cart, such as your parents could use when traveling.",
    "69": "You follow the tracks of a badger and instead of a building you find a library of bark, leaves and stone.",
    "70": "A squirrel will bury a nut and a tiny silver bell in front of you as if they were equally valuable.",
    "71": "In the dream, it rains only on a single circle of wild flowers, while around the air remains dry.",
    "72": "You smell fresh bread and wet soil and find your grandma sitting on a clay oven in the middle of the forest.",
    "73": "A snake skinns, and the old skin becomes a fluttering band of ferns and moss.",
    "74": "You see a camp of your parents, leaving only for a moment while a curious raccoon searches for cookies in it.",
    "75": "A woodpecker hammers three clear beats on a tree, and then all pine cones in the grove open at the same time.",
    "76": "A marmot carries a small travel bag and looks so determined that you have to laugh.",
    "77": "The flowers of an entire field turn at night to the moon instead of the sun.",
    "78": "Your grandma brushes earth on your forehead and says that every druidin must be blessed once by the world itself.",
    "79": "A koi swims through the air as well as water, leaving shimmering drops that become margerites.",
    "80": "You wander through a forest where each tree carries the bark of another tree.",
    "81": "A bear snores in a bed of moss and is not even disturbed by dancing mice.",
    "82": "You hear your parents tell a story by the fire, but only the animals of the forest listen to them.",
    "83": "A spider weaves its web between two antler tips, and the web shows the course of the seasons.",
    "84": "You hold a handful of forest floor and feel the calm pulsation of earthworms, roots and dormant seeds.",
    "85": "Your grandma draws circles into the mud with a stick and each circle becomes a small pond.",
    "86": "A swarm of bees buzzes at the beat of your heart and builds a golden honeycomb into the air from light.",
    "87": "You find a walking stick that already carries buds as if it were still growing.",
    "88": "A deer steps out of the undergrowth and carries around his neck a small string with a feather from your mother and a button from your father.",
    "89": "A river arm dries up and immediately becomes a path of smooth, sun-warm stones.",
    "90": "You sleep in the womb of an old oak tree, and the leaves above you tell you the names of all the winds.",
    "91": "A marten brings you a shiny pebble and obviously expects you to trade it for something equally beautiful.",
    "92": "The shadows of trees detach from their trunks in the moonlight and walk silently.",
    "93": "Your grandma shows you a garden where every medicinal plant only blooms if you kindly say good morning.",
    "94": "You see your parents’ bootprints in the snow, but a crocus grows immediately from every imprint.",
    "95": "An old owl is perched on a signpost whose arrows instead of places only indicate seasons.",
    "96": "You pick berries in your dream, and each tastes like a different place you haven’t traveled to yet.",
    "97": "A gentle summer rain falls on a spider web and turns it into a glittering harp.",
    "98": "Your grandma sits at a spring and says that sometimes the best way to find lost people is by thanking the water first.",
    "99": "A whole forest bows in the wind as if to a bowing before you, and for a moment you feel completely at home.",
    "100": "You stand in an ancient grove where your grandmother, parents and countless animals wait silently for you; when the sun rises, all trees begin to bloom at once.",
    "id": "traeume-druidin",
    "titel": "Dream Table for a Gnome Druid",
    "description": "Jade’s nature-loving dreams about her grandma and her parents.",
    "dice": 100,
    "parts": false
  },
  "traeume-hera.json": {
    "1": "You're standing in a marble-paved hall, while a golden woman with peacock feathers in her hair sits on a throne of dragon sheds, and behind her sleeps something tremendous under black cloths.",
    "2": "You see your family coat of arms on a castle wall, but with each gust of wind it alternately turns into a dragon’s head and a tarrasquen eye.",
    "3": "In your dream, you walk through a white stone wedding hall, and under the floor you hear slow, deep breathing like a titan locked up.",
    "4": "Hera puts a scepter in your hand, but when you grasp it, it turns out to be a mighty claw.",
    "5": "You stand in front of a nest of gold, marble and bones, with a dragon egg and a stone egg, both warm.",
    "6": "A voice calls your family name in a language that sounds like thunder and hissing breath at the same time.",
    "7": "You see a long banquet table with your ancestors, each wearing crowns, but one wearing bone horns instead.",
    "8": "A peacock passes through a burned plain and picks out a single dragon's claw from the ashes.",
    "9": "You kneel before a hearth fire that suddenly blazes and takes the form of a torn Tarrasquen mouth.",
    "10": "In a quiet chapel of Hera hangs a banner that seems made of dragon skin but shines sacredly.",
    "11": "You walk through the ancestral hall and all the portraits suddenly have reptile eyes.",
    "12": "A queen with your mother’s face wears a veil of scales and tears.",
    "13": "You dream of a golden crown that is much too heavy because small teeth grow inside.",
    "14": "In a white stone rose garden, a young dragon wraps around an old family statue.",
    "15": "You hear a judgment spoken by Hera herself, but instead of words sheds on the floor.",
    "16": "Your hand is on a sacred oath book, but the sides are made of hardened monster skin.",
    "17": "You see a dragon watching over your castle, but its shadow is much larger than its body and reminds of something monstrous in time.",
    "18": "A mighty kick shatters your dream, and wine cups burst into a royal hall.",
    "19": "You go in armor through a temple of Hera, but beasts chained to sleep in the niches.",
    "20": "A golden door with ten locks bears the inscription: The family preserves what must not rule.",
    "21": "You see your parents at an altar on which there are neither wedding rings nor swords, but teeth and scales.",
    "22": "A peacock loses a feather, and when it touches the ground, it becomes a dragon spear.",
    "23": "In a mirror, your own face appears to you, but behind you two huge eyes open in the darkness.",
    "24": "A choir of noble voices sings a wedding song that slowly turns into a warning prayer.",
    "25": "Hera puts on you a laurel wreath, but the leaves turn into small emerald-green dragon tongues.",
    "26": "On a moon night, you see a silhouette with wings landing on the top of your family seat.",
    "27": "The marble floor of a throne room is tearing open, and underneath it lies a sleeping tank of stone and anger.",
    "28": "You carry a banner into battle, but the fabric is heavy as scale plates.",
    "29": "An egg of black marble lies in a golden cradle basket, and everyone kneels before it.",
    "30": "A voice says: Faithfulness protects, pride corrupts, while you stand between a dragon hoard and a family altar.",
    "31": "You see a little half-elves boy with your face feeding a dragon with his bare hand.",
    "32": "In a palace courtyard, a peacock drinks from a puddle of liquid gold in which scales are reflected.",
    "33": "An old ancestor kisses your forehead and leaves a trail of a claw there.",
    "34": "You walk through a tomb where, instead of sarcophagi, huge chains are anchored in the ground.",
    "35": "A dragon head from mosaic starts to ask you questions about honor, family and obedience.",
    "36": "Hera stands on a wall and looks at a valley full of bones, as if she were judging fallen kingdoms.",
    "37": "You see a wedding ceremony where the vow is made on an ancient scale.",
    "38": "In your dream, your sword carries a mirror shine until a monstrous pupil opens inside.",
    "39": "Your family sits silently at the meal, but with each blink they have different faces: Elbian, draconian, Titanic, human again.",
    "40": "A golden chain holds a huge beating heart under a temple floor.",
    "41": "You stand on a balcony, and above you circles a dragon with peacock feathers on the wings.",
    "42": "A signet ring of your house will be too hot until you drop it; where it lands, scales sprout from the stone.",
    "43": "You hear the word inheritance and see at the same time a throne and an abyss.",
    "44": "In a temple pool, instead of water, liquid sky floats, in it a huge back plate.",
    "45": "A noble woman from your family tree opens a casket in which lies a dragon egg, wrapped by a wedding ring.",
    "46": "You see a procession of white-clad priestesses wearing one giant horn.",
    "47": "At your family cemetery, all the tombstones are provided with claw grooves.",
    "48": "A dragon bows to Hera, but the next moment the ground breaks under his claws.",
    "49": "You kneel before an altar of the Queen of the Gods, and behind the altar a tail slowly strikes against stone.",
    "50": "A pair of golden doors opens and shows a cave that is at once treasure, crypt and dungeon.",
    "51": "Your dream shows a family tree whose roots do not end in earth, but wind around an ancient scale.",
    "52": "You see seven crowns on a table, but only one remains unharmed as fire rolls through the room.",
    "53": "An ancient dragon speaks with your father’s voice and calls Hera a witness of our covenant.",
    "54": "From a chalice full of wine, smoke rises, which takes the form of a beast with armor skin.",
    "55": "A peacock repeatedly chops on a golden helmet until dragon bones become visible underneath.",
    "56": "You walk through a rain of gems, but every stone is actually a tooth.",
    "57": "A priestess of Hera draws a circle with chalk that is more like a banana than a blessing sign.",
    "58": "In a long corridor, you can hear scales scratching over stone, although no one is seen.",
    "59": "You see your family at court, snuggling and smiling, while a huge eye opens under the blackboard.",
    "60": "Hera holds a scepter in one hand and a chain in the other, and you do not know what gift is meant for you.",
    "61": "In a burning library, only two books remain intact: the marriage law and a bestiary of ancient titans.",
    "62": "You dream of an oath sealed with blood, gold and a single drop of dragon fire.",
    "63": "Your shield does not reflect you, but an armored back moving underground.",
    "64": "In a cathedral, banners hang with your colors, but they flutter like living wings.",
    "65": "A voice whispers: Not everything that is guarded should be freed.",
    "66": "You see a royal wedding where the bridal veil is made of a wafer-thin membrane between sheds.",
    "67": "An old ivory door bears the engraved names of your ancestors; the last place is empty.",
    "68": "In a dream court, Hera throws scales on a scale to measure the guilt and dignity of your family.",
    "69": "You walk through a menagerie of statues, but one of them breathes warm smoke.",
    "70": "A dragon hoard lies in front of you, but in the middle of it is a single, dull, monstrously large claw.",
    "71": "Your armor is decorated with gold until it suddenly turns into a tank of interlocking plates.",
    "72": "An ancestral spirit shows you a cave where royal insignia stand next to feeding troughs.",
    "73": "In the dream you have to take an oath, while behind you something tugs at chains.",
    "74": "You see a peacock dancing on a mountain of shields, and under the shields grows a scale ridge.",
    "75": "A silver bell rings, and with each sound another dragon’s eye opens in the darkness.",
    "76": "A child in aristocratic clothing feeds white pigeons, but among them a small reptile boy creeps.",
    "77": "You stand in front of a marble pedigree, where some names have been wiped out like with claws.",
    "78": "In a glass hall, chains hang from the ceiling, each large enough for another monster.",
    "79": "Hera looks at you in silence, while a golden ring is slowly pushed around a huge scale.",
    "80": "A beast sleeps under a rose bed, and each rose grows from an old scar.",
    "81": "A dragon raises its wings, and on the inside are written the names of ancient covenants.",
    "82": "In a dream you wear a crown made of ten small dragon skulls, but Hera takes it from you wordlessly.",
    "83": "You see your family home on fire, but the fire does not come from outside, but from within the walls.",
    "84": "A golden peacock feather falls into an abyss and becomes a shed halfway.",
    "85": "You stand in front of an ancestral statue, whose base is armored with Tarrasquen plates.",
    "86": "A knight in your house’s armor rides on what seems like a draconian nightmare from legend.",
    "87": "In a feast room, Hera knocks over a cup, and on the spilled wine appear the outlines of an old seal.",
    "88": "You dream of a tomb where instead of bones only hides, pieces of armor and broken crowns are kept.",
    "89": "A dragon queen kisses your forehead, and Hera wipes the track away with a strict look.",
    "90": "You carry a torch through a cave of treasure until you realize that every treasure is part of a prison.",
    "91": "In the dream you talk to an ancient dragon about duty, and he calls your family guardians against will.",
    "92": "You see an altar with two offerings: a wedding ring and a dragon tooth; Hera demands that you choose.",
    "93": "A black sky full of lightning briefly illuminates a huge armored silhouette behind your castle.",
    "94": "Your paladin oath appears in flaming letters on a cave wall with deep scratch marks.",
    "95": "A procession of your house passes through a temple, but instead of music you hear distant roaring.",
    "96": "Hera shows you a golden key that would fit exactly into the breastplate of an ancient creature.",
    "97": "You stand by a cradle of stone, in which lies not a child but a sleeping, scaly shadow.",
    "98": "In a dream garden, instead of fruits, crowns, teeth and small egg shells grow.",
    "99": "The Queen of the Gods says: Your line tied hunger, but the bond is not eternal.",
    "100": "You're standing alone in the great hall of your family. Hera sits on the throne, a dragon winding to her right, a tarrasquential silhouette resting on the left in the shadows. She just says: Your blood is not merely an inheritance. It's responsibility.",
    "id": "traeume-hera",
    "titel": "Dream Table for Hera",
    "description": "Dynastic, mythical and threatening dreams for Tybald with reference to Hera and his family history.",
    "dice": 100,
    "parts": false,
    "header": "Dreams"
  },
  "traeume-hestia.json": {
    "1": "You sit at the home stove, but the flames are blue, and a quiet voice demands that you throw a silver ring into the fire so that an argument in the family ends.",
    "2": "You see an abandoned dwarf hall full of cold fireplaces. Hestia demands a barrel of good beer to open at the stove and offer to the ancestors.",
    "3": "In your dream, your mother kneads bread from burning ashes.The goddess demands a loaf of fine flour and herbs, baked only for those in need.",
    "4": "A hearthstone jumps in half, and gold drips out of the crack. Hestia demands 10 GP in minted coins, melted down or sacrificed to spare the house.",
    "5": "You hear children laughing from a fireplace where there is no fire, and the goddess calls for a carved wooden doll or a child's toy as a gift for protecting youth.",
    "6": "An iron cauldron over the fire shows a stranger's face. Hestia demands that you donate a hot meal to a traveler.",
    "7": "You walk through snow until a single hearth fire calls you, and the goddess demands your thickest woolen cloak for a cold man.",
    "8": "A statue of ancestors sits by the fire and is silent. Hestia demands a gemstone worth at least 25 GP to remember a forgotten promise.",
    "9": "You see bread that never burns, though it is in white flames.The goddess asks for a feast for your companions before she embarks on a dangerous project.",
    "10": "A small flame jumps from your stove into your hand and does not hurt. Hestia demands a sacrifice of his own blood on the stove stone, just a drop, as a sign of personal attachment.",
    "11": "You dream of a tavern where every place is covered but no one eats. Hestia demands a golden bowl or gilded cup as a hearth gift.",
    "12": "Your ancestors are forging bread anvils on a stove, and the goddess demands a tool of your craft that you give to a young dwarf.",
    "13": "A child asks you for soup, but his face is of glow. Hestia demands a meal for seven needy people.",
    "14": "You see your parents' house, but all the doors are walled up.The goddess demands an iron key that must be sacrificed in the hearth fire.",
    "15": "A brick crown rests on a stove. Hestia demands a precious crown, tiara or at least a gold-decorated symbol of the estate sacrificed for the benefit of the community.",
    "16": "A black smoke forms the word hospitality, and the goddess asks for a stranger to be taken in for one night without question.",
    "17": "In your dream, bowls and pots sing in the choir. Hestia calls for a set of good cooking utensils for a poor household or temple.",
    "18": "An old hearth fire goes out until you throw a coin in it. 1d6 x 10 GP, which may not be withdrawn.",
    "19": "You see a fox sleeping on the stove. Hestia demands milk, honey and bread as a simple but pure offering.",
    "20": "A flaming hand puts a heavy family ring in your hand. Hestia demands that you sacrifice an heirloom temporarily or definitively to keep away a greater evil.",
    "21": "You dream of a banquet where all seats are empty except one, and the goddess demands that you keep a place by the fire permanently free for guests.",
    "22": "Maps of embers appear in the hearth fire. Hestia demands 15 GP travel provincial donations to pilgrims or refugees.",
    "23": "A dwarf hall collapses, but a single stove stops. The goddess calls for a hewn stone with your clan sign, placed in the fire or in a temple.",
    "24": "You hear the cracking of chestnuts, though there are none. Hestia demands a winter-time offering: nuts, flour, oil and salt.",
    "25": "A hearth string of silver winds like a snake, Hestia demands a silver string or brooch to tie an oath.",
    "26": "You see your reflection in the soup pot, older and more tired. The goddess calls for a night watch on the stove of a sick person.",
    "27": "A small fire in a loaf of bread burns without eating it. Hestia demands the first bread of a new oven or store.",
    "28": "You sit with your ancestors at a quiet table, and the goddess asks for a prayer of incense and oil, spoken in complete silence.",
    "29": "Your dream shows a stove without a roof over it. Hestia demands wood, stone or money to rebuild a house.",
    "30": "You wear a glowing anvil that turns into a loaf. Hestia asks for a donation to a temple or orphanage worth 25 GP.",
    "31": "An old ram is curled up in front of the fire. Hestia demands a valuable animal product: wool, cheese or milk of the best quality.",
    "32": "You see a copper boiler where stars are cooking. Hestia demands a copper donation of at least 20 GP value.",
    "33": "The hearth flames form a cradle, and the goddess demands a blanket, clothing or food for a newborn.",
    "34": "In your dream, a deceased ancestor asks for one last cup, and Hestia asks to pour expensive wine or strong dwarf brandy into the fire.",
    "35": "A fire spirit slowly counts your coins. Hestia demands exactly 33 GP, no more and no less.",
    "36": "You find a golden spoon in the ashes. Hestia demands cutlery or tableware made of good metal for a temple.",
    "37": "From a hearthstone grows an olive tree of iron, and the goddess demands quality oil, rare herbs and clean salt.",
    "38": "A door in the fireplace opens to a warm hall. Hestia demands an invitation for someone your clan avoids.",
    "39": "Your dream shows a fire pit in the heart of a volcano. Hestia demands a ruby or carnelol worth 50 GP.",
    "40": "You see two hands over a stove that almost touch each other.The goddess demands an atonement gift: bread and salt shared between enemies.",
    "41": "A cat with eyes of coal sleeps on your lap. Hestia demands a small silver pendant in animal form.",
    "42": "You hear hammers in the beat of a heartbeat. Hestia calls for a bell or bowl for a temple or shrine.",
    "43": "A widow sits in the stove in white ashes, and the goddess asks for a candle and a prayer every evening for one week.",
    "44": "A red coat hangs over the fireplace, but no one wears it. Hestia demands a fine garment, given away to someone in need.",
    "45": "You see loaves of bread burned with runes of the clan. Hestia demands a feast for the whole clan, paid for from your own bag.",
    "46": "The fireplace speaks with your grandmother's voice. Hestia demands a family recipe or family tradition to be shared with strangers.",
    "47": "A hearth fire slowly eats a scroll, and the goddess demands a precious secret that you must give or give up.",
    "48": "You see seven empty plates and one full. Hestia demands fasting until the evening and then sharing the only meal.",
    "49": "An iron fork points north. Hestia demands a pilgrimage to a forgotten hearth shrine.",
    "50": "In the dream, soup is cooked in your helmet. Hestia demands your helmet or equivalent piece of equipment as a pledge until a debt is paid off.",
    "51": "Flames play around the names of your ancestors. The goddess demands an ancestral sacrifice in the form of gold dust or engraved tiles worth 40 GP.",
    "52": "You see a stove in a cave where monsters eat peacefully. Hestia demands hospitality even to an enemy as long as he respects the fire.",
    "53": "An icy wind puts out all the torches except a candle. Hestia demands pure beeswax and a silver candle holder.",
    "54": "You carry burning coals in your bare hands and do not burn yourself.The goddess demands a test of devotion: an important personal gem in the fire.",
    "55": "An old dwarf counts pieces of bread like coins, and Hestia demands ten freshly baked loaves for the poor or travellers.",
    "56": "From your stove grows a tower of bowls. Hestia demands fine dishes worth 25 GP.",
    "57": "Your shadow is already sitting by the fire before you arrive. Hestia calls for a night of silent prayer without weapons within reach.",
    "58": "You see a ceiling full of smoke signs. Hestia demands a message of peace to a distant relative or rival.",
    "59": "In the embers lies a single pearl, and the goddess demands a pearl or moonstone worth 50 GP.",
    "60": "A child gives you burnt bread and smiles. Hestia demands humility: you must eat the simplest meal and give away the best.",
    "61": "A hearthstone bleeds liquid copper, and Hestia demands a copper sacrifice and the forging of a symbol of protection.",
    "62": "You dream of an endless table in a mine hall.The goddess demands a meal together for workers, guards or servants.",
    "63": "Three flames talk to you one after the other: Home, clan, temple. Hestia demands that you prioritize one of three and put the others off for now.",
    "64": "An iron cradle rocks in front of the stove, and the goddess demands a protection for mother and child, paid for by you.",
    "65": "You see a ring of salt drawn around a fire. Hestia demands a cleansing ceremony with salt, oil and ashes.",
    "66": "A soup kettle opens like an eye. Hestia demands your sincere confession before the hearth fire, before the next journey begins.",
    "67": "You hear the voice of the goddess from a bread oven say, \"No home without price.\" She asks for 100 GP for a new stove or shrine.",
    "68": "Your dream shows a hall where all the spears are laid down at the entrance. Hestia calls for a ceasefire on a sacred fire, even reluctantly.",
    "69": "In the ashes lies a tooth of gold. The goddess demands a precious personal piece of jewelry, sacrificed freely.",
    "70": "You see flames in the form of an anvil and a bowl. Hestia demands work and care at the same time: building during the day, eating in the evening.",
    "71": "An old fireplace in a ruin calls your name. Hestia demands its rekindling with precious oil and prayer.",
    "72": "In the dream you serve a beggar on golden plates.The goddess demands an abundant meal for someone who can not give anything back.",
    "73": "You see a chain of hearth stones connecting a valley. Hestia asks for a donation to several households instead of just one temple.",
    "74": "An open hand over the fire holds a sapphire. Hestia demands a blue gemstone worth 75 GP.",
    "75": "Your ancestral home is abandoned, but the stove is still warm. Hestia demands a return to an old family town with sacrifices of bread, salt and coins.",
    "76": "In the fireplace, a silent guest is in traveling robe. Hestia demands that you trust a traveler even though your instincts warn.",
    "77": "You see a gold-plated oven, and the goddess demands an ornate sacred vessel or decorated cauldron.",
    "78": "From the embers rises a wall of bread. Hestia demands a feeding of an entire community for danger or war.",
    "79": "A single coal smolders in total darkness. Hestia demands that you share the last bit of hope or stock, not keep it to yourself.",
    "80": "A hearth fire in the rain burns only because someone watches over it. Hestia calls for a night without sleep at a protective fire.",
    "81": "You're wearing a golden cauldron on a pilgrimage road. Hestia demands a precious cooking vessel for a shrine.",
    "82": "A family chronicle is open in the ashes.The goddess demands a story or truth that heals but shames the clan.",
    "83": "You see loaves of bread in the shape of small houses. Hestia calls for the construction or financing of an emergency camp.",
    "84": "A spark jumps out of the hearth into a wedding ring. Hestia demands a blessing, rescue or preservation of a covenant, if necessary at a great personal cost.",
    "85": "A stone bowl fills with liquid silver. Hestia demands 50 GP of silver, but only honest profit, not stolen goods.",
    "86": "You are sitting by a fire with your companions, but one is missing. Hestia demands a memorial meal and a sacrifice for a lost comrade.",
    "87": "There's a cluster of stars in the hearth fire. Hestia demands a particularly rare frankincense, gemstone or meteor splinter if you can get it.",
    "88": "A child of smoke asks who owns your fire, Hestia calls for the consecration of a new stove in her name.",
    "89": "You see a golden spoon bending because soup is cooked for just one. Hestia demands generosity instead of stockpiling.",
    "90": "A hall full of cold coals only warms when you put your amulet in it.The goddess demands your sacred symbol for a night in the fire, without any certainty that it will remain unharmed.",
    "91": "Hestia asks for seven sacrifices in seven nights: bread, salt, oil, beer, milk, herbs and a coin.",
    "92": "A flame sits like a crown on your head.The goddess demands the renunciation of pride or rank: give away something that shows your status.",
    "93": "A tablecloth of embers spreads over a whole feast hall. Hestia demands a great reconciliation meal between hostile groups.",
    "94": "Coins and bones lie peacefully side by side in the hearth fire, and the goddess demands both material and personal devotion: gold and a vow.",
    "95": "An ancient dwarf priestess stirs in a golden pot. Hestia demands a sacrifice worth 100 GP or more to protect a house, temple or clan.",
    "96": "Your dream shows a stove in the depths of the earth, fed by magma. Hestia calls a rare metal bar into the fire for a greater fire to be blessed.",
    "97": "All your ancestors turn to you and wait silently, the goddess demands a heirloom of your clan that you can only sacrifice with a heavy heart.",
    "98": "From the embers, a house of pure gold rises and falls apart. Hestia calls for the renunciation of wealth in favor of security and community.",
    "99": "You stand alone in front of a huge stove burning your loved ones' names. Hestia demands a sacrifice that hurts: a treasure, a status symbol or an old entitlement.",
    "100": "The goddess herself appears as a silent dwarf by the fire, saying, No home without devotion, and then she demands the most precious sacrifice so far, something worth at least 250 GP, a significant heirloom or a heavy personal vow, promising that a home, family or sacred place will be preserved.",
    "id": "traeume-hestia",
    "titel": "d100 Dream Table for Hestia",
    "description": "Prophetic, demanding and domestic-holy dreams for Mila with reference to Hestia.",
    "dice": 100,
    "parts": false,
    "header": "Dreams"
  },
  "wanted-bronze.json": {
    "1": {
      "name": "Tillo \"Fast finger\" Merz",
      "vergehen": "Pickpocketing, bag cutting, escape from the city guard",
      "beschreibung": "Male halfling, curly brown hair, striking green vest, always with too big a hat.",
      "zuletzt_gesehen": "On the market square in Gerberviertel.",
      "besonderer_hinweis": "She likes to work in crowds and use children or street vendors as a distraction.",
      "belohnung": "25 gold pieces",
      "hinweis": "Settle alive. Secure prey as much as possible."
    },
    "2": {
      "name": "Alva crow tooth",
      "vergehen": "Fraud with fake healing potions, selling worthless tinctures",
      "beschreibung": "Human woman, black hair, weather-tanned face, often carries travel box and herbal bag.",
      "zuletzt_gesehen": "In the outer streets near the south gate.",
      "besonderer_hinweis": "She acts as a wandering healer and usually disappears before dawn.",
      "belohnung": "30 gold pieces",
      "hinweis": "Beware of smoke powder and glare dust."
    },
    "3": {
      "name": "Borch eyes",
      "vergehen": "Brawl, highway, threat to traders",
      "beschreibung": "Human man, tall, strong, left eye milky blind, shredded leather coat.",
      "zuletzt_gesehen": "On the road to the northern mill path.",
      "besonderer_hinweis": "Probably with 2–3 more scoundrels on the way.",
      "belohnung": "35 gold pieces",
      "hinweis": "Armed with a billet or rusty short sword."
    },
    "4": {
      "name": "Mira \"The Wrong Nun\"",
      "vergehen": "Donation fraud, usurpation of office, theft of temples",
      "beschreibung": "Human woman, middle age, simple gray robe, speaks gently and convincingly.",
      "zuletzt_gesehen": "In front of small shrines in slums.",
      "besonderer_hinweis": "She is a religious collector for orphans or temple repairs.",
      "belohnung": "25 gold pieces",
      "hinweis": "If possible, show the records and donation funds."
    },
    "5": {
      "name": "Ollo and Pell",
      "vergehen": "House-caught, chicken and goat theft, minor burglaries",
      "beschreibung": "Two young half-elves, often together, one red blonde, one black-haired.",
      "zuletzt_gesehen": "In the case of farmsteads southwest of the city.",
      "besonderer_hinweis": "Riding often on stolen donkeys.",
      "belohnung": "20 gold pieces per person",
      "hinweis": "Repatriate stolen animals intact."
    },
    "6": {
      "name": "Grete's rocky",
      "vergehen": "False game, marked dice, fraud in gambling",
      "beschreibung": "Dwarf, copper braids, wide grin, wearing many rings on the fingers.",
      "zuletzt_gesehen": "In taverns near the port.",
      "besonderer_hinweis": "Claims loudly to win only out of luck.",
      "belohnung": "30 gold pieces",
      "hinweis": "Bring cubes, cards and coins as evidence."
    },
    "7": {
      "name": "The Sackman",
      "vergehen": "Break-in in warehouses, theft of flour, salt and supplies",
      "beschreibung": "Identity unknown; wears sack hood with eye slots, narrow, nimble.",
      "zuletzt_gesehen": "Lagergassen at the eastern port.",
      "besonderer_hinweis": "Often leaves spilled grain and severed ropes.",
      "belohnung": "40 gold pieces",
      "hinweis": "Maybe just a single perpetrator, maybe an imitator."
    },
    "8": {
      "name": "Kella Riemenhand",
      "vergehen": "Hidden small goods, resale of stolen belts, tools and knives",
      "beschreibung": "Half-orc woman, bald-shaved skull, leather bracelet, sharp voice.",
      "zuletzt_gesehen": "In the Gerber and Sattler quarter.",
      "besonderer_hinweis": "Buys stolen goods cheaply and sells them unrecognizably.",
      "belohnung": "35 gold pieces",
      "hinweis": "Place of storage of stolen goods of particular interest."
    },
    "9": {
      "name": "Father Enzio",
      "vergehen": "Selling false blessings, superstition, blackmailing farmers",
      "beschreibung": "Elderly man, thinning hair, false priest collar, wears bronze bell.",
      "zuletzt_gesehen": "On roads between villages.",
      "besonderer_hinweis": "Threatens with “divine curse” if no coins are paid.",
      "belohnung": "20 gold pieces",
      "hinweis": "If possible, without public brawl."
    },
    "10": {
      "name": "Nib and Nab",
      "vergehen": "Fire from will, vandalism, destruction of market stalls",
      "beschreibung": "Two young gnomes, probably siblings, constantly smeared with soot, wear fuses.",
      "zuletzt_gesehen": "Near the closed workshops.",
      "besonderer_hinweis": "Use pop powder, smoke bullets and smelly alchemy.",
      "belohnung": "40 gold pieces for both together",
      "hinweis": "Beware of improvised traps."
    },
    "id": "wanted-poster-bronze-steckbriefe",
    "titel": "Wanted Posters (Bronze)",
    "description": "Roll for a bronze-rank wanted poster from the notice board.",
    "dice": 10,
    "parts": false
  },
  "wanted-gold.json": {
    "1": {
      "name": "Rask \"Lantern knife\"",
      "vergehen": "Multiple murders, robbery, escape from custody",
      "beschreibung": "Human man, haggard, short black hair, deep cut scar over the right cheek.",
      "zuletzt_gesehen": "In dark alleys near the harbour wall.",
      "besonderer_hinweis": "Attacks preferably at night and from ambush.",
      "belohnung": "300 gold pieces",
      "hinweis": "To be classified as extremely dangerous."
    },
    "2": {
      "name": "Noreia Aschensang",
      "vergehen": "Fire, blackmail, incitement to riot",
      "beschreibung": "Half-elf, red hair, gold earrings, strikingly melodic voice.",
      "zuletzt_gesehen": "In the case of poor kitchens, marketplaces and public gatherings.",
      "besonderer_hinweis": "Use charm, music and targeted hate speech before setting fire.",
      "belohnung": "325 gold pieces",
      "hinweis": "As much as possible to identify the backers."
    },
    "3": {
      "name": "Vargan stone fist",
      "vergehen": "Reigning armed robbers, raids on caravans, killing guards",
      "beschreibung": "Dwarf, massive, grey beard, iron prosthesis.",
      "zuletzt_gesehen": "On the trade route through the hill pass.",
      "besonderer_hinweis": "Leads a disciplined robber group with military rigour.",
      "belohnung": "350 gold pieces",
      "hinweis": "His gang is organized and well armed."
    },
    "4": {
      "name": "General callidra",
      "vergehen": "Prohibited necromancy, funerary desecration, trade in bones",
      "beschreibung": "Human woman, pale skin, purple robe, often with bone rod.",
      "zuletzt_gesehen": "In old cemeteries and dilapidated chapels.",
      "besonderer_hinweis": "Presumably accompanied by undead or alchemical servants.",
      "belohnung": "400 gold pieces",
      "hinweis": "Priestly support is recommended."
    },
    "5": {
      "name": "Ordinance of the collectors",
      "vergehen": "Kidnapping of artisans and scribes, forced labour, torture",
      "beschreibung": "Human man, snailed, narrow nose, always with fine stick.",
      "zuletzt_gesehen": "In abandoned townhouses near the river.",
      "besonderer_hinweis": "Allegedly considers victims to be “useful resources.”",
      "belohnung": "375 gold pieces",
      "hinweis": "Victim rescue is a priority."
    },
    "6": {
      "name": "The Grey Natters",
      "vergehen": "Espionage, contract murder, selling state secrets",
      "beschreibung": "True identity unknown; rumors speak of changing looks and many names.",
      "zuletzt_gesehen": "No safe sighting.",
      "besonderer_hinweis": "Possibly has contacts with court, guard or council.",
      "belohnung": "450 gold pieces",
      "hinweis": "Any reliable information is also subject to remuneration."
    },
    "id": "wanted-poster-gold-steckbriefe",
    "titel": "Wanted Posters (Gold)",
    "description": "Roll for a gold-rank wanted poster from the notice board.",
    "dice": 6,
    "parts": false
  },
  "wanted-platin.json": {
    "1": {
      "name": "Garrick Moorkrone",
      "vergehen": "Treason, financing of armed uprisings, bribery of officers",
      "beschreibung": "Human nobleman, grey hair, upright walk, often wears dark riding coat with silver brooch.",
      "zuletzt_gesehen": "On country estates east of the capital, but often traveling under protection.",
      "besonderer_hinweis": "Politically networked, has loyal armed followers.",
      "belohnung": "1,000 gold pieces",
      "hinweis": "Only with the permission of higher authorities or on behalf of the crown."
    },
    "2": {
      "name": "Sereth the Black Bell",
      "vergehen": "Cult leadership, human sacrifice, abduction, demon pact",
      "beschreibung": "Elf of unclear age, white hair, black bell on the belt, dark ceremonial robes.",
      "zuletzt_gesehen": "In ruins south of the King's Forest.",
      "besonderer_hinweis": "Lead fanatical followers and use dark magic.",
      "belohnung": "1,200 gold pieces",
      "hinweis": "Priests, magicians and experienced fighters are highly recommended."
    },
    "3": {
      "name": "King killer half-right",
      "vergehen": "Attempted assassination of high-ranking dignitaries, multiple murders, escape from royal custody",
      "beschreibung": "Human man, medium-sized, beardless, inconspicuous face, often disguised as a servant.",
      "zuletzt_gesehen": "Last in the capital; since then no confirmed trace.",
      "besonderer_hinweis": "Master of camouflage and poison use.",
      "belohnung": "1,500 gold pieces",
      "hinweis": "Proceed with extreme caution. Not pursue alone."
    },
    "4": {
      "name": "Brynja Fire Chain",
      "vergehen": "Piracy, fire pillage, sinking of royal merchant ships, murder",
      "beschreibung": "Dwarf, braided black beard, burnt-grained face, chain coat with red metal rings.",
      "zuletzt_gesehen": "On a fast black river ship with red sail.",
      "besonderer_hinweis": "Leads a disciplined and cruel river robber gang.",
      "belohnung": "1,300 gold pieces",
      "hinweis": "Access preferably with water guard or armed escort."
    },
    "id": "wanted-poster-platin-steckbriefe",
    "titel": "Wanted Posters (Platinum)",
    "description": "Roll for a platinum-rank wanted poster from the notice board.",
    "dice": 4,
    "parts": false
  },
  "wanted-silber.json": {
    "1": {
      "name": "Harlon \"The Cupper\"",
      "vergehen": "Extortion of money, threat to shopkeepers, serious personal injury",
      "beschreibung": "Human man, scars over his chin, grey coat, iron ring.",
      "zuletzt_gesehen": "In the Kramer District.",
      "besonderer_hinweis": "He has several intimidating thugs under him.",
      "belohnung": "100 gold pieces",
      "hinweis": "Live preferred to receive statements about his network."
    },
    "2": {
      "name": "Salma smoke step",
      "vergehen": "Break-in into wealthy homes, theft of jewelry and documents",
      "beschreibung": "Elfin, dark cape, silver ear piercing, moves silently.",
      "zuletzt_gesehen": "In the better residential areas near Ratsallee.",
      "besonderer_hinweis": "Regarded as an excellent climber and lock cracker.",
      "belohnung": "120 gold pieces",
      "hinweis": "Keep an eye on roofs and balconies."
    },
    "3": {
      "name": "Brother Kalven",
      "vergehen": "Forbidden sermons, incitement, dissemination of anti-state writings",
      "beschreibung": "Human man, tonsure-like haircut, hoarse voice, simple dark robe.",
      "zuletzt_gesehen": "In backyards and cellar devotions.",
      "besonderer_hinweis": "Seduce listeners with fiery speeches and gather followers.",
      "belohnung": "90 gold pieces",
      "hinweis": "Writings and lists of its meetings."
    },
    "4": {
      "name": "Dorga Schiefhammer",
      "vergehen": "Smuggling weapons into the city, bribery, forgery of documents",
      "beschreibung": "Dwarf, heavily built, half bearded braid, dark chain shirt under work clothes.",
      "zuletzt_gesehen": "On the western river quay.",
      "besonderer_hinweis": "Works over harmless freight crates and fake delivery seals.",
      "belohnung": "125 gold pieces",
      "hinweis": "Contacts in the port are possible."
    },
    "5": {
      "name": "Jorin Fassbinder",
      "vergehen": "Poisoning of competing barrels, sabotage, attempted murder",
      "beschreibung": "Human man, pale skin, strong arms, usually wears a barrel knife.",
      "zuletzt_gesehen": "For breweries and warehouses.",
      "besonderer_hinweis": "Mixes bitters and poisons in drink stores.",
      "belohnung": "110 gold pieces",
      "hinweis": "Secure containers and tools as evidence."
    },
    "6": {
      "name": "Mother soot",
      "vergehen": "Recruitment of underage thieves, treasury, gang leadership",
      "beschreibung": "Older woman of unknown origin, sooty face, limping, speaking friendly and cold at the same time.",
      "zuletzt_gesehen": "In the chimney alleys of the slum.",
      "besonderer_hinweis": "Use street children as messengers and scouts.",
      "belohnung": "130 gold pieces",
      "hinweis": "Discretion is recommended in order not to endanger the children unnecessarily."
    },
    "7": {
      "name": "Torvik and the Chain Dogs",
      "vergehen": "Mercenary violence, intimidation, abduction of debtors",
      "beschreibung": "Torvik is a broad-shouldered semi-ork with chain whip; 4–6 followers.",
      "zuletzt_gesehen": "Along the storage and storage sites.",
      "besonderer_hinweis": "Works against payment for loan sharks and dubious traders.",
      "belohnung": "150 gold pieces for Torvik, smaller sums for confirmed followers",
      "hinweis": "Only with sufficient fighting power."
    },
    "8": {
      "name": "Yselle by Dorn",
      "vergehen": "Falsification of letters of nobility, sale of forged seals, extortion",
      "beschreibung": "Noble appearance, dark hair, expensive clothes, always with gloves.",
      "zuletzt_gesehen": "In the finer inns and in the Scribes' Quarter.",
      "besonderer_hinweis": "It is charming and cultivated, but it is extremely dangerous when dealing with documents.",
      "belohnung": "140 gold pieces",
      "hinweis": "Type samples and sealing tools of particular value."
    },
    "id": "wanted-poster-silber-steckbriefe",
    "titel": "Wanted Posters (Silver)",
    "description": "Roll for a silver-rank wanted poster from the notice board.",
    "dice": 8,
    "parts": false
  }
};
