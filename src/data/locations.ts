export interface CountyLocation {
  slug: string;
  name: string;
  county: string;
  h1Prefix: string;
  h1Accent: string;
  description: string;
  localDetail: string;
  intro: string[];
  closing: string;
  nearbyAreas: string[];
  metaTitle: string;
  metaDescription: string;
  featuredTownSlugs?: string[];
}

export interface TownLocation {
  slug: string;
  name: string;
  parentCountySlug: string;
  parentCountyName: string;
  regionLabel: string;
  description: string;
  intro: string[];
  localContextNote: string;
  closing: string;
  nearbyAreas: string[];
  metaTitle: string;
  metaDescription: string;
  highlightAward?: boolean;
  isNew: true;
}

export interface AreaFaqItem {
  q: string;
  a: string;
}

/**
 * Exact 9 county/area pages mirrored verbatim from propertiesmaidclean.co.uk.
 */
export const COUNTIES: CountyLocation[] = [
  {
    slug: "london",
    name: "London",
    county: "Greater London",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "London",
    description:
      "Properties Maid Clean provides professional, fully insured cleaning services across Greater London — from regular weekly cleans to end of tenancy and deep cleaning.",
    localDetail:
      "Covering every London borough — from Barnet, Enfield and Waltham Forest in the north to Croydon and Bromley in the south, Ealing and Hounslow in the west, and Barking, Redbridge and Havering in the east — with same-day and next-day availability in many areas.",
    intro: [
      "From Victorian terraces in Clapham and Georgian townhouses in Islington to riverside apartments in Canary Wharf, London homes come in every shape and size — and each brings its own cleaning challenges. Whether you live in a period conversion in Hampstead, a modern new-build in Stratford, or a family house in Wimbledon, our cleaners adapt their approach to your property.",
      "London life moves fast. Between commutes into the City and busy weekends across the boroughs, finding time to clean can be difficult — that's where we help. Our end of tenancy cleans are letting-agent approved for the capital's busy rental market, and our Airbnb and short-let turnaround service keeps guest accommodation in Central London five-star ready between check-ins.",
      "The capital's property mix means our teams arrive equipped for anything: deep cleaning a Kensington mansion flat before it goes on the market, carpet and upholstery cleaning for a family home in Enfield, or after-builders cleaning following a loft conversion in Walthamstow. Offices and commercial premises across the City and Docklands rely on our commercial cleaning teams too — one company, one standard, wherever in London you are.",
    ],
    closing:
      "Wherever you are in Greater London — from Barnet to Brixton, Ealing to Greenwich — Properties Maid Clean has a DBS-checked cleaner ready to help. Call 01582 283168 or use the booking form below for your free quote, and see why households across the capital rate us 4.5 stars on Google.",
    nearbyAreas: [
      "Central London",
      "North London",
      "South London",
      "East London",
      "West London",
      "Canary Wharf",
    ],
    metaTitle: "Cleaning Services in London | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in London. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm. Free quote.",
    featuredTownSlugs: [
      "canary-wharf",
      "islington",
      "clapham",
      "stratford",
      "barnet",
      "ealing",
    ],
  },
  {
    slug: "essex",
    name: "Essex",
    county: "Essex",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Essex",
    description:
      "Properties Maid Clean delivers reliable, professional cleaning services throughout Essex — trusted by homeowners, landlords, and businesses across the county.",
    localDetail:
      "Serving towns and villages across Essex including Chelmsford, Colchester, Southend-on-Sea, Brentwood, Harlow, Basildon, Billericay, Wickford, Braintree, Witham, Maldon, Loughton and Chigwell.",
    intro: [
      "Essex offers a wonderful mix of homes — from Victorian terraces in Colchester, Britain's oldest recorded town, to modern developments around Chelmsford, coastal bungalows along the Southend-on-Sea seafront, and quiet rural cottages in villages near Brentwood. Whatever type of property you call home, our cleaners tailor every visit to suit it.",
      "Essex homes face particular challenges: salty coastal air that dulls windows and sills, muddy country lanes that follow boots indoors, and busy commuter households where time is precious. Our regular home cleaning keeps on top of daily wear, while deep cleaning and end of tenancy cleans help landlords and tenants across the county secure deposits and keep properties let-ready.",
      "The county's commuter belt — Billericay, Wickford, Loughton and Chigwell among them — is full of families who head into London each morning, and our weekly and fortnightly cleans keep their homes guest-ready all week. Holiday lets along the coast, from Southend to Frinton, book our Airbnb turnaround service so every check-in starts with a sparkling property, while offices in Basildon and Chelmsford's business parks depend on our commercial cleaning teams.",
    ],
    closing:
      "From Harlow new town to the Essex coast, our DBS-checked team covers the whole county, Monday to Sunday, 8am–8pm. Call 01582 283168 or request a quote below — and find out why Essex homeowners, landlords, and holiday-let owners trust Properties Maid Clean.",
    nearbyAreas: [
      "Chelmsford",
      "Colchester",
      "Brentwood",
      "Harlow",
      "Basildon",
      "Southend-on-Sea",
    ],
    metaTitle: "Cleaning Services in Essex | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning across Essex. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm. Free quote.",
  },
  {
    slug: "hertfordshire",
    name: "Hertfordshire",
    county: "Hertfordshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Hertfordshire",
    description:
      "Properties Maid Clean provides high-quality, professional cleaning services across Hertfordshire — from regular home cleans to specialist end of tenancy and deep cleaning.",
    localDetail:
      "Covering towns across Hertfordshire including St Albans, Watford, Stevenage, Hemel Hempstead, Hatfield, Welwyn Garden City, Bishop's Stortford, Hertford, Hitchin, Letchworth, Potters Bar and Borehamwood.",
    intro: [
      "Hertfordshire is a county of contrasts: the elegant Georgian streets of St Albans beneath its ancient cathedral, the post-war charm of Stevenage — one of Britain's first new towns — the garden city boulevards of Welwyn Garden City, and historic Hatfield, home to the centuries-old Hatfield House estate. Our cleaners know these neighbourhoods and the properties that fill them.",
      "With so many Hertfordshire residents commuting into London each day, weekends are precious — and household chores shouldn't eat into them. Our weekly and fortnightly home cleaning keeps commuter households in Watford, St Albans and beyond looking their best, while our end of tenancy service is trusted by landlords managing the county's busy rental market.",
      "Market towns such as Bishop's Stortford, Hertford, Hitchin and Letchworth bring their own mix of cottages, 1930s semis and modern family homes, and our cleaners tailor every visit to the property. Landlords with student houses near the University of Hertfordshire in Hatfield book our end of tenancy cleans between academic years, and businesses from Potters Bar to Borehamwood rely on our office cleaning to keep their premises welcoming for staff and clients alike.",
    ],
    closing:
      "Whether you own a period cottage in the Hertfordshire countryside or a modern apartment beside Watford Junction, our fully insured, DBS-checked cleaners are ready to help. Get your free quote below or call 01582 283168 — we're available every day of the week.",
    nearbyAreas: [
      "St Albans",
      "Watford",
      "Stevenage",
      "Hemel Hempstead",
      "Hatfield",
      "Welwyn Garden City",
    ],
    metaTitle: "Cleaning Services in Hertfordshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Hertfordshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
  },
  {
    slug: "bedfordshire",
    name: "Bedfordshire",
    county: "Bedfordshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Bedfordshire",
    description:
      "Properties Maid Clean offers professional, fully insured cleaning services across Bedfordshire — trusted by families, landlords, and businesses throughout the county.",
    localDetail:
      "Serving Bedfordshire towns including Luton, Bedford, Dunstable, Leighton Buzzard, Biggleswade, Ampthill, Flitwick, Shefford, Houghton Regis and surrounding villages.",
    intro: [
      "Bedfordshire combines the busy commuter hub of Luton — with its international airport right on the doorstep — the riverside charm of Bedford along the Great Ouse, and the open chalk downland of Dunstable Downs on the county's southern edge. Homes here range from Victorian terraces near Luton town centre to spacious family houses in Leighton Buzzard and character cottages around Ampthill.",
      "Shift patterns at Luton Airport and long commutes into London mean many Bedfordshire households need cleaning that works around unpredictable hours. Our cleaners are available Monday to Sunday, 8am–8pm, so your home is cared for when it suits you. Landlords near the University of Bedfordshire also rely on our end of tenancy cleans to turn properties around quickly between tenants.",
      "Beyond the main towns, villages like Flitwick, Shefford and Houghton Regis are home to growing commuter communities whose homes range from thatched cottages to brand-new estates. Chalk dust from the downs and mud from the countryside track indoors all year round — our regular cleaning keeps floors and hallways spotless whatever the season, and our carpet and upholstery cleaning revives staircases and living rooms that see heavy family use.",
    ],
    closing:
      "From Biggleswade to Dunstable, Properties Maid Clean brings the same DBS-checked, fully insured service to every corner of Bedfordshire. Request your free quote below or call 01582 283168 to speak with our friendly team today.",
    nearbyAreas: [
      "Luton",
      "Bedford",
      "Dunstable",
      "Leighton Buzzard",
      "Biggleswade",
      "Ampthill",
    ],
    metaTitle: "Cleaning Services in Bedfordshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Bedfordshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
    featuredTownSlugs: ["luton", "dunstable", "bedford"],
  },
  {
    slug: "buckinghamshire",
    name: "Buckinghamshire",
    county: "Buckinghamshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Buckinghamshire",
    description:
      "Properties Maid Clean delivers professional cleaning services across Buckinghamshire — reliable, DBS-checked cleaners for homes and businesses throughout the county.",
    localDetail:
      "Covering Buckinghamshire including Milton Keynes, Aylesbury, High Wycombe, Amersham, Chesham, Marlow, Beaconsfield, Gerrards Cross, Princes Risborough, Newport Pagnell and Bletchley.",
    intro: [
      "Buckinghamshire is a county of genuine variety: the striking modern grid of Milton Keynes, the Georgian elegance of Marlow on the River Thames, historic Amersham Old Town with its medieval market hall, and the chalk hills of the Chilterns dotted with brick-and-flint cottages. High Wycombe adds its own heritage as England's historic furniture-making capital.",
      "Homes across the county each demand different care: new-build apartments in Milton Keynes benefit from regular upkeep, riverside properties in Marlow need windows kept sparkling after Thames-side breezes, and listed cottages in the Chilterns call for a gentle, experienced touch. Our cleaners adapt to every property type, from compact city flats to sprawling family homes near Waddesdon Manor.",
      "Commuter favourites like Beaconsfield and Gerrards Cross — both a short hop from London on the Chiltern line — are packed with busy households who'd rather spend their weekend in the countryside than with a mop, and our weekly cleans make that possible. Garden towns around Aylesbury keep us busy with post-builders cleans on new developments, while offices and workshops in High Wycombe and Milton Keynes trust our commercial teams to keep their premises professional every working day.",
    ],
    closing:
      "Wherever you live in Buckinghamshire — Aylesbury, Chesham, High Wycombe or beyond — a DBS-checked cleaner from Properties Maid Clean is ready to help. Call 01582 283168 or request your free quote below, and enjoy a spotless home without lifting a finger.",
    nearbyAreas: [
      "Milton Keynes",
      "Aylesbury",
      "High Wycombe",
      "Amersham",
      "Chesham",
      "Marlow",
    ],
    metaTitle: "Cleaning Services in Buckinghamshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Buckinghamshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
  },
  {
    slug: "berkshire",
    name: "Berkshire",
    county: "Berkshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Berkshire",
    description:
      "Properties Maid Clean provides professional, fully insured cleaning services across Berkshire — from regular home cleans to end of tenancy and commercial cleaning.",
    localDetail:
      "Serving Berkshire towns including Reading, Slough, Windsor, Bracknell, Newbury, Maidenhead, Wokingham, Woodley, Thatcham, Hungerford and Pangbourne.",
    intro: [
      "Berkshire sits at the heart of the Thames Valley: royal Windsor with its famous castle, the riverside walkways of Eton, Reading's thriving technology corridor, and the business parks of Slough — home to one of the UK's largest trading estates. Newbury's racecourse and the quiet riverside lanes of Maidenhead complete a county with something for everyone.",
      "With so many professionals relocating to Berkshire for work, end of tenancy cleaning is one of our most requested services here — helping tenants secure full deposits from letting agents across Reading, Slough and Bracknell. Corporate households appreciate our flexible scheduling around busy careers, while our office and commercial cleaning keeps Thames Valley businesses presentable for clients and staff.",
      "Family suburbs in Wokingham and Woodley, apartments close to Reading station, riverside homes in Pangbourne and country properties around Hungerford and Thatcham all get the same DBS-checked, fully insured service. Berkshire's wine-growing countryside and Thames paths bring their fair share of mud and garden debris indoors — our regular cleaning and seasonal deep cleans keep hallways, conservatories and patios doors spotless, whatever the weather has tracked in.",
    ],
    closing:
      "From Windsor to Newbury, our fully insured, DBS-checked cleaners serve every Berkshire town, Monday to Sunday, 8am–8pm. Call 01582 283168 or book your free quote below — and join the households and businesses across the county who rely on Properties Maid Clean.",
    nearbyAreas: ["Reading", "Slough", "Windsor", "Bracknell", "Newbury", "Maidenhead"],
    metaTitle: "Cleaning Services in Berkshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Berkshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm. Free quote.",
  },
  {
    slug: "cambridgeshire",
    name: "Cambridgeshire",
    county: "Cambridgeshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Cambridgeshire",
    description:
      "Properties Maid Clean offers reliable, professional cleaning services across Cambridgeshire — trusted by homeowners, landlords, and letting agents throughout the county.",
    localDetail:
      "Covering Cambridgeshire including Cambridge, Peterborough, Ely, Huntingdon, St Ives, Wisbech, Ramsey, Chatteris, Soham and March.",
    intro: [
      "Cambridgeshire is instantly recognisable: the dreamy spires and cobbled lanes of Cambridge, students punting along the River Cam, the magnificent cathedral that towers over Ely's fenland skyline, and Peterborough's blend of medieval old town and modern growth. Quiet villages around Huntingdon, St Ives and March complete this distinctive county.",
      "The university city creates a rental market like no other — student houses and HMOs in Cambridge need dependable, thorough cleaning between academic terms, and our team is experienced with exactly that. Across the fenland villages and growing commuter towns, our regular home cleaning keeps busy households on top of the dust and mud that country life brings indoors.",
      "Cambridgeshire's fenland landscape brings its own challenges: fine silt and dust carried on the wind, hard water that limescales bathrooms and kettles, and long flat roads that make our cleaners' routes between Wisbech, Chatteris, Ramsey and Soham quick and reliable. In Peterborough and the growing estates around Cambridge North, families moving into brand-new homes book our after-builders cleaning to clear construction dust before the boxes are even unpacked.",
    ],
    closing:
      "Whether you're a Cambridge landlord preparing for new tenants or a family in Ely looking for a reliable weekly clean, Properties Maid Clean is here to help. Fully insured, DBS-checked and available seven days a week — call 01582 283168 or request your free quote below.",
    nearbyAreas: ["Cambridge", "Peterborough", "Ely", "Huntingdon", "St Ives", "March"],
    metaTitle: "Cleaning Services in Cambridgeshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Cambridgeshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
  },
  {
    slug: "northamptonshire",
    name: "Northamptonshire",
    county: "Northamptonshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Northamptonshire",
    description:
      "Properties Maid Clean provides professional cleaning services across Northamptonshire — fully insured, DBS-checked cleaners for homes and businesses throughout the county.",
    localDetail:
      "Serving Northamptonshire towns including Northampton, Kettering, Corby, Wellingborough, Daventry, Towcester, Rushden, Brackley, Oundle and Thrapston.",
    intro: [
      "Northamptonshire wears its heritage proudly: Northampton's famous shoe-making history, the world-famous Silverstone circuit on its southern edge, Towcester's Roman roots and racecourse, and the transformed steel town of Corby. Elegant Georgian terraces in Northampton, stone cottages along the Welland valley, and sweeping new-build estates around Kettering and Daventry make for a wonderfully varied property landscape.",
      "The county's growing logistics sector — with major distribution hubs around Daventry — means many households work non-standard hours. Our 8am–8pm, seven-days-a-week availability means your home is cleaned when it suits your shift, not the other way round. Families settling into Northamptonshire's new housing developments also trust our regular cleans to keep their new homes in perfect condition from day one.",
      "Market towns like Oundle, Rushden and Brackley are surrounded by ironstone villages where period properties need a careful, experienced hand. Racing families around Towcester and Silverstone book our deep cleans ahead of the season's big weekends, country cottages benefit from our carpet and upholstery cleaning after wet winters, and offices across Northampton's town centre and the Brackmills industrial estate rely on our commercial cleaning teams week in, week out.",
    ],
    closing:
      "From Wellingborough to Towcester, our DBS-checked cleaners bring professional, fully insured cleaning to every Northamptonshire town and village. Get your free quote below or call 01582 283168 — we'd love to look after your home.",
    nearbyAreas: [
      "Northampton",
      "Kettering",
      "Corby",
      "Wellingborough",
      "Daventry",
      "Towcester",
    ],
    metaTitle: "Cleaning Services in Northamptonshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Northamptonshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
  },
  {
    slug: "oxfordshire",
    name: "Oxfordshire",
    county: "Oxfordshire",
    h1Prefix: "Professional Cleaning Services in",
    h1Accent: "Oxfordshire",
    description:
      "Properties Maid Clean delivers professional, fully insured cleaning services across Oxfordshire — from regular weekly cleans to specialist deep and end of tenancy cleaning.",
    localDetail:
      "Covering Oxfordshire including Oxford, Banbury, Bicester, Witney, Abingdon, Didcot, Henley-on-Thames, Thame, Wallingford and Carterton.",
    intro: [
      "Oxfordshire is one of England's most storied counties: Oxford's dreaming spires and ancient colleges, Blenheim Palace rising above Woodstock, the designer boutiques of Bicester Village, and the market towns of Banbury, Witney and Abingdon along the Thames. From Cotswold stone cottages at the county's western edge to modern apartments in Didcot, properties here span every era.",
      "Oxford's academic calendar shapes the local rental market — student accommodation needs meticulous cleaning between terms, and our team works with landlords across the city to turn properties around quickly. For households in Bicester, one of the country's fastest-growing garden towns, our regular cleaning keeps new-build homes pristine, while riverside properties in Abingdon and Oxford rely on our window and deep cleaning services.",
      "Market towns like Henley-on-Thames, Thame, Wallingford and Carterton bring riverside homes, Georgian townhouses and post-war family houses onto our round, and Cotswold stone cottages need the gentle, knowledgeable treatment our experienced cleaners provide. Science and business parks around Didcot and Oxford trust our commercial cleaning for offices and laboratories, and after wet Oxfordshire winters our carpet and upholstery service revives staircases and living rooms across the county.",
    ],
    closing:
      "Wherever you are in Oxfordshire — from Witney to Banbury, Oxford to Didcot — a DBS-checked, fully insured Properties Maid Clean cleaner is ready to help. Call 01582 283168 or request your free quote below and discover the difference a professional clean makes.",
    nearbyAreas: ["Oxford", "Banbury", "Bicester", "Witney", "Abingdon", "Didcot"],
    metaTitle: "Cleaning Services in Oxfordshire | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaning in Oxfordshire. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm. Free quote.",
  },
];

/**
 * NEW town pages requested by the project brief.
 * Strictly grounded in facts, services, published rates, reviews, and county prose
 * already present on propertiesmaidclean.co.uk — no invented prices, reviews, or claims.
 */
export const TOWNS: TownLocation[] = [
  {
    slug: "luton",
    name: "Luton",
    parentCountySlug: "bedfordshire",
    parentCountyName: "Bedfordshire",
    regionLabel: "Bedfordshire · Luton",
    description:
      "Professional, fully insured and DBS-checked cleaning services in Luton — recognised by Three Best Rated for Cleaning Services in Luton 2026.",
    intro: [
      "As part of our core Bedfordshire coverage, our team serves homes, landlords, and businesses across Luton — from Victorian terraces near Luton town centre to family houses and rental properties close to the University of Bedfordshire.",
      "Shift patterns at Luton Airport and long commutes into London mean many Luton households need cleaning that fits around unpredictable hours. Our cleaners are available Monday to Sunday, 8am–8pm, with your own personal allocated cleaner guaranteed for recurring visits.",
      "Landlords and tenants across Luton also rely on our end of tenancy cleaning (starting from £149 with a re-clean guarantee) to turn properties around quickly between lets, alongside deep cleaning, Airbnb turnarounds, carpet and upholstery cleaning, office cleaning, window cleaning, post-construction cleaning, and gardening services.",
    ],
    localContextNote:
      "This is a dedicated town landing page built from Properties Maid Clean's verified Bedfordshire coverage, published pricing, and Three Best Rated Luton 2026 recognition.",
    closing:
      "Call 01582 283168, message us on WhatsApp on 07504 825007, or request a free, no-obligation quote for your Luton property today.",
    nearbyAreas: ["Dunstable", "Houghton Regis", "Bedford", "Ampthill", "Flitwick", "Leighton Buzzard"],
    metaTitle: "Cleaning Services in Luton | Properties Maid Clean",
    metaDescription:
      "DBS-checked, fully insured cleaners in Luton. Regular, deep & end of tenancy cleans. Three Best Rated Luton 2026. Open Mon–Sun 8am–8pm.",
    highlightAward: true,
    isNew: true,
  },
  {
    slug: "dunstable",
    name: "Dunstable",
    parentCountySlug: "bedfordshire",
    parentCountyName: "Bedfordshire",
    regionLabel: "Bedfordshire · Dunstable",
    description:
      "Reliable, fully insured and DBS-checked cleaning services across Dunstable and the surrounding Bedfordshire villages.",
    intro: [
      "On the southern edge of Bedfordshire near Dunstable Downs, Dunstable homes experience chalk dust from the downs and outdoor mud carried in throughout the year. Our regular weekly and fortnightly cleaning keeps floors, hallways, kitchens, and bathrooms consistently spotless.",
      "Properties Maid Clean serves Dunstable and nearby Houghton Regis, Luton, and Leighton Buzzard seven days a week, 8am–8pm, so families, commuters, and shift workers can arrange visits at times that suit their schedule.",
      "Every cleaner is vetted, DBS-checked, and fully insured. Alongside regular home cleaning from £25 per hour, we provide deep cleans from £30 per hour, end of tenancy cleans from £149, carpet and upholstery extraction from £150, gardening services from £30 per hour, and custom-quoted post-construction and window cleaning.",
    ],
    localContextNote:
      "This is a dedicated town landing page built from Properties Maid Clean's verified Bedfordshire coverage, services, and published pricing.",
    closing:
      "Ready for a spotless home in Dunstable? Request your free quote online or call 01582 283168 today.",
    nearbyAreas: ["Luton", "Houghton Regis", "Leighton Buzzard", "Bedford", "Ampthill", "Flitwick"],
    metaTitle: "Cleaning Services in Dunstable | Properties Maid Clean",
    metaDescription:
      "Trusted, DBS-checked cleaners in Dunstable, Bedfordshire. Regular, deep & end of tenancy cleaning. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
  {
    slug: "bedford",
    name: "Bedford",
    parentCountySlug: "bedfordshire",
    parentCountyName: "Bedfordshire",
    regionLabel: "Bedfordshire · Bedford",
    description:
      "Professional, fully insured and DBS-checked cleaning services in Bedford along the Great Ouse and across surrounding villages.",
    intro: [
      "From riverside homes along the Great Ouse in Bedford to modern family houses and period cottages across the wider borough, Properties Maid Clean brings the same vetted, fully insured cleaning service to every visit.",
      "Whether you are a busy household looking for a personal allocated cleaner every week or fortnight, or a landlord near the University of Bedfordshire preparing a property between tenants, our team offers flexible scheduling Monday to Sunday, 8am–8pm.",
      "Manage bookings, track visits, and communicate with your cleaner online through your personal client hub — backed by our satisfaction and re-clean guarantee.",
    ],
    localContextNote:
      "This is a dedicated town landing page built from Properties Maid Clean's verified Bedfordshire coverage, services, and published pricing.",
    closing:
      "From Bedford town centre to Ampthill and Biggleswade, call 01582 283168 or request your free quote below.",
    nearbyAreas: ["Ampthill", "Biggleswade", "Shefford", "Flitwick", "Luton", "Dunstable"],
    metaTitle: "Cleaning Services in Bedford | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked cleaners in Bedford. Regular, deep & end of tenancy cleaning. Fully insured, Mon–Sun 8am–8pm. Free quote.",
    isNew: true,
  },
  {
    slug: "canary-wharf",
    name: "Canary Wharf",
    parentCountySlug: "london",
    parentCountyName: "Greater London",
    regionLabel: "London · Canary Wharf",
    description:
      "Fully insured, DBS-checked domestic, end of tenancy, Airbnb, and commercial cleaning services in Canary Wharf and the Docklands.",
    intro: [
      "Canary Wharf's riverside apartments and commercial premises demand punctual, consistent cleaning that fits around busy City and Docklands schedules. Properties Maid Clean serves households, landlords, short-let hosts, and offices across Canary Wharf and East London.",
      "Our end of tenancy cleans follow a landlord and letting-agent approved checklist with a re-clean guarantee, while our Airbnb and short-let turnaround service prepares apartments for arriving guests seven days a week.",
      "Commercial premises across the City and Docklands also rely on our office and commercial cleaning teams — with early morning, evening, and weekend slots and DBS-checked staff.",
    ],
    localContextNote:
      "Dedicated London area page built from Properties Maid Clean's verified Greater London coverage (Canary Wharf is listed directly on the live London page).",
    closing:
      "Request your free Canary Wharf cleaning quote online, WhatsApp 07504 825007, or call 01582 283168 today.",
    nearbyAreas: ["Central London", "East London", "Stratford", "Islington", "South London", "Greenwich"],
    metaTitle: "Cleaning Services in Canary Wharf | Properties Maid Clean",
    metaDescription:
      "DBS-checked cleaners in Canary Wharf & Docklands. Regular, end of tenancy, Airbnb & office cleaning. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
  {
    slug: "islington",
    name: "Islington",
    parentCountySlug: "london",
    parentCountyName: "Greater London",
    regionLabel: "London · Islington",
    description:
      "Professional, fully insured cleaning services in Islington — close to our registered London office at 124 City Road, EC1V 2NX.",
    intro: [
      "Right beside our registered office at 124 City Road (EC1V 2NX), Islington's Georgian townhouses, period conversions, and modern apartments benefit from flexible, DBS-checked cleaning tailored to each property.",
      "Choose regular weekly or fortnightly home cleaning with a personal allocated cleaner, one-off deep cleaning, letting-agent approved end of tenancy cleaning, or rapid Airbnb and short-let turnarounds.",
      "Our team is available Monday to Sunday, 8am–8pm, with every booking backed by full insurance and our satisfaction guarantee.",
    ],
    localContextNote:
      "Dedicated London area page built from Properties Maid Clean's verified Greater London coverage (Islington is referenced directly on the live London page).",
    closing:
      "Get a free, no-obligation quote for your Islington home or office by calling 01582 283168 or booking online below.",
    nearbyAreas: ["Central London", "North London", "East London", "Canary Wharf", "Barnet", "Stratford"],
    metaTitle: "Cleaning Services in Islington | Properties Maid Clean",
    metaDescription:
      "Trusted, DBS-checked house & office cleaners in Islington, London. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
  {
    slug: "clapham",
    name: "Clapham",
    parentCountySlug: "london",
    parentCountyName: "Greater London",
    regionLabel: "London · Clapham",
    description:
      "Reliable, fully insured and DBS-checked cleaners for Victorian terraces, flats, and family homes in Clapham and South London.",
    intro: [
      "From Victorian terraces in Clapham to flats and family homes across South London, our cleaners tailor every visit to your property's layout and priorities — using your preferred products or our own eco-friendly range.",
      "With busy commutes and weekend schedules, many Clapham households choose a weekly or fortnightly visit with the same personal allocated cleaner, while moving tenants rely on our deposit-focused end of tenancy cleaning starting from £149.",
      "We are available seven days a week, 8am–8pm, and every clean is covered by our insurance and re-clean guarantee.",
    ],
    localContextNote:
      "Dedicated London area page built from Properties Maid Clean's verified Greater London coverage (Clapham is referenced directly on the live London page).",
    closing:
      "Call 01582 283168 or request your free quote below for cleaning services in Clapham.",
    nearbyAreas: ["South London", "Central London", "West London", "Brixton", "Wimbledon", "Ealing"],
    metaTitle: "Cleaning Services in Clapham | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked house cleaners in Clapham, South London. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
  {
    slug: "stratford",
    name: "Stratford",
    parentCountySlug: "london",
    parentCountyName: "Greater London",
    regionLabel: "London · Stratford",
    description:
      "DBS-checked, fully insured home, end of tenancy, Airbnb, and office cleaning in Stratford and East London.",
    intro: [
      "Serving modern new-builds, flats, and family properties in Stratford and across East London, Properties Maid Clean delivers reliable, consistent cleaning managed easily through your online client hub.",
      "Whether you need regular home upkeep, an intensive deep clean, a landlord-approved end of tenancy clean, or fast Airbnb turnarounds between guests, our team works Monday to Sunday, 8am–8pm.",
      "Every cleaner is fully vetted, DBS-checked, and insured, with flexible scheduling to fit around London commutes.",
    ],
    localContextNote:
      "Dedicated London area page built from Properties Maid Clean's verified Greater London coverage (Stratford is referenced directly on the live London page).",
    closing:
      "Book a free quote for your Stratford property online, message us on WhatsApp, or call 01582 283168.",
    nearbyAreas: ["East London", "Canary Wharf", "Waltham Forest", "Redbridge", "Islington", "Central London"],
    metaTitle: "Cleaning Services in Stratford | Properties Maid Clean",
    metaDescription:
      "DBS-checked cleaners in Stratford, East London. Regular, deep, end of tenancy & Airbnb cleaning. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
  {
    slug: "barnet",
    name: "Barnet",
    parentCountySlug: "london",
    parentCountyName: "Greater London",
    regionLabel: "London · Barnet",
    description:
      "Fully insured, DBS-checked cleaning services across Barnet and North London for homes, landlords, and offices.",
    intro: [
      "Covering Barnet, Enfield, and surrounding North London neighbourhoods, Properties Maid Clean provides consistent residential and commercial cleaning tailored to family homes, flats, and local workplaces.",
      "Our regular home cleaning guarantees the same dedicated cleaner every visit, while deep cleans, end of tenancy cleans, carpet and upholstery cleaning, post-construction cleaning, window cleaning, and gardening services handle specialist needs.",
      "With flexible Monday to Sunday, 8am–8pm availability, we work around your week without long-term contracts.",
    ],
    localContextNote:
      "Dedicated London area page built from Properties Maid Clean's verified Greater London coverage (Barnet is referenced directly on the live London page).",
    closing:
      "Call 01582 283168 or request your free Barnet quote below — we typically respond within a few hours.",
    nearbyAreas: ["North London", "Enfield", "Hampstead", "Islington", "Waltham Forest", "Central London"],
    metaTitle: "Cleaning Services in Barnet | Properties Maid Clean",
    metaDescription:
      "Professional, DBS-checked cleaners in Barnet, North London. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
  {
    slug: "ealing",
    name: "Ealing",
    parentCountySlug: "london",
    parentCountyName: "Greater London",
    regionLabel: "London · Ealing",
    description:
      "Professional, fully insured and DBS-checked home, end of tenancy, and commercial cleaning across Ealing and West London.",
    intro: [
      "Serving Ealing, Hounslow, and West London, Properties Maid Clean offers dependable cleaning for flats, Victorian houses, new-builds, and commercial premises — seven days a week from 8am to 8pm.",
      "Tenants and landlords across West London rely on our letting-agent approved end of tenancy cleaning with a re-clean guarantee, while busy families keep homes fresh with a personal allocated weekly or fortnightly cleaner.",
      "Get clear, upfront pricing before any work begins, managed conveniently through your personal online client hub.",
    ],
    localContextNote:
      "Dedicated London area page built from Properties Maid Clean's verified Greater London coverage (Ealing is referenced directly on the live London page).",
    closing:
      "Request your free Ealing cleaning quote online, WhatsApp 07504 825007, or call 01582 283168 today.",
    nearbyAreas: ["West London", "Hounslow", "Central London", "Clapham", "Barnet", "North London"],
    metaTitle: "Cleaning Services in Ealing | Properties Maid Clean",
    metaDescription:
      "Trusted, DBS-checked cleaners in Ealing, West London. Regular, deep & end of tenancy cleans. Fully insured, Mon–Sun 8am–8pm.",
    isNew: true,
  },
];

export function getCountyBySlug(slug: string): CountyLocation | undefined {
  return COUNTIES.find((c) => c.slug === slug);
}

export function getTownBySlug(slug: string): TownLocation | undefined {
  return TOWNS.find((t) => t.slug === slug);
}

export function getAreaBySlug(
  slug: string
): { type: "county"; data: CountyLocation } | { type: "town"; data: TownLocation } | undefined {
  const county = getCountyBySlug(slug);
  if (county) return { type: "county", data: county };
  const town = getTownBySlug(slug);
  if (town) return { type: "town", data: town };
  return undefined;
}

/**
 * Exact 6 FAQ generator mirrored verbatim from LocationPage.tsx on propertiesmaidclean.co.uk.
 */
export function buildAreaFaqs(locationName: string, countyName: string): AreaFaqItem[] {
  return [
    {
      q: `Do you offer cleaning services in ${locationName}?`,
      a: `Yes — we provide professional cleaning services across ${countyName}, including regular home cleaning, deep cleaning, end of tenancy, and office cleaning. We're available Monday to Sunday, 8am–8pm.`,
    },
    {
      q: `How much does a cleaner cost in ${locationName}?`,
      a: `Our regular home cleaning starts from £25 per hour in ${countyName}. Deep cleans start from £30 per hour, end of tenancy cleans from £149, Airbnb & short-let cleans from £25 per hour, and carpet & upholstery cleaning from £150, gardening services from £30 per hour. Get a free, no-obligation quote using the form on this page.`,
    },
    {
      q: `Are your cleaners DBS checked in ${locationName}?`,
      a: "Absolutely. Every member of our team is fully DBS (Disclosure and Barring Service) checked and insured before they enter your home. Your safety and peace of mind is our top priority.",
    },
    {
      q: `Do I get the same cleaner every visit in ${locationName}?`,
      a: "Yes — we personally allocate you a dedicated cleaner so you always have the same familiar face. This builds trust and ensures a consistently high standard every time.",
    },
    {
      q: `How do I book a cleaner in ${locationName}?`,
      a: "You can book instantly using our online booking form on this page, WhatsApp us on 07504 825007, or call us on 01582 283168. We'll confirm your booking and match you with your allocated cleaner.",
    },
    {
      q: `Do you offer end of tenancy cleaning in ${locationName}?`,
      a: `Yes — our end of tenancy cleaning service in ${countyName} is landlord and letting-agent approved. We offer a fixed-price clean with a re-clean guarantee to help you secure your full deposit back.`,
    },
  ];
}
