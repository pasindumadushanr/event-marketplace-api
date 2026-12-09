// Draft from the supplied MC001–MC017 catalogue. Missing services and keywords
// are intentional. This file never creates, retires, or reassigns live categories.
export type VendorCatalogueGroup = {
  code?: string;
  name: string;
  slug: string;
  services: readonly string[];
  keywords: readonly string[];
};

export type VendorCatalogueCategory = {
  id: string;
  name: string;
  slug: string;
  groups: readonly VendorCatalogueGroup[];
};

export const vendorCatalogueDraft: readonly VendorCatalogueCategory[] = [
  {
    id: "MC001", name: "Venues & Locations", slug: "mc001-venues-and-locations",
    groups: [
      {
        code: "V001", name: "Hotels & Resorts", slug: "mc001-hotels-and-resorts",
        services: ["Hotels","Boutique Hotels","Luxury Hotels","Budget Hotels","Resorts","Beach Resorts","Eco Resorts"],
        keywords: ["Hotel","Hotels","Wedding Hotel","Resort","Resorts","Boutique Hotel","Luxury Hotel","Budget Hotel","Beach Hotel","Eco Resort","Hotel Rooms","Hotel Booking"],
      },
      {
        code: "V002", name: "Banquet & Reception Halls", slug: "mc001-banquet-and-reception-halls",
        services: ["Wedding Halls","Banquet Halls","Reception Halls","Ballrooms","Community Halls","Convention Centres","Event Centres","Club Halls"],
        keywords: ["Hall","Halls","Wedding Hall","Reception Hall","Banquet","Banquet Hall","Banqet Hall","Ballroom","Function Hall","Function Room","Event Hall","Event Centre","Event Center","Community Hall","Wedding Venue","Marriage Hall","Wedding Location"],
      },
      {
        code: "V003", name: "Gardens & Outdoor Venues", slug: "mc001-gardens-and-outdoor-venues",
        services: ["Garden Venues","Beachfront Venues","Rooftop Venues","Poolside Venues","Outdoor Wedding Venues","Lakeside Venues","Riverside Venues","Plantation & Farm Venues"],
        keywords: ["Garden","Gardens","Outdoor","Outdoor Wedding","Garden Wedding","Beach","Beach Wedding","Beachfront","Seaside","Rooftop","Roof Top","Poolside","Pool Side","Nature","Natural Location","Lake View","Riverside","Mountain View","Estate","Plantation","Farm"],
      },
      {
        code: "V004", name: "Villas & Private Properties", slug: "mc001-villas-and-private-properties",
        services: ["Villas","Bungalows","Private Estates","Mansions","Heritage Properties","Private Holiday Homes"],
        keywords: ["Villa","Villas","Vila","Bungalow","Bangalow","Private Villa","Private Property","Estate","Mansion","Heritage","Colonial Bungalow","Holiday Bungalow","Entire Property","Private House"],
      },
      {
        code: "V005", name: "Photoshoot Locations & Studios", slug: "mc001-photoshoot-locations-and-studios",
        services: ["Pre-shoot Locations","Post-shoot Locations","Indoor Photography Studios","Outdoor Photoshoot Locations","Nature Locations","Themed Studios","Vintage Locations","Bridal Getting-ready Locations"],
        keywords: ["Photoshoot","Photo Shoot","Photo Location","Pre Shoot","Preshoot","Pre-shoot","Pre Wedding","Prewedding","Post Shoot","Couple Shoot","Shoot Location","Studio","Studios","Studieios","Indoor Shoot","Outdoor Shoot","Nature Shoot","Vintage Location","Bridal Robe Shoot","Getting Ready"],
      },
      {
        code: "V006", name: "Guest & Group Accommodation", slug: "mc001-guest-and-group-accommodation",
        services: ["Guest Houses","Homestays","Apartments","Lodges","Group Accommodation","Wedding Guest Accommodation","Bridal Party Accommodation","Wedding Crew Accommodation","Day-use Rooms","Overnight Accommodation"],
        keywords: ["Accommodation","Accomodation","Accommadation","Guest House","Guesthouse","Guest Room","Rooms","Room Booking","Lodging","Lodge","Homestay","Home Stay","Apartment","Group Stay","Guest Stay","Wedding Guest Rooms","Crew Accommodation","Family Rooms","Day Room","Day Use","Overnight Stay","Bridal Room","Changing Room","Dressing Room"],
      },
      {
        code: "V007", name: "Honeymoon & Holiday Accommodation", slug: "mc001-honeymoon-and-holiday-accommodation",
        services: ["Honeymoon Suites","Romantic Accommodation","Cabins","Chalets","Cottages","Holiday Homes","Camping Locations","Glamping Locations","Private Pool Villas"],
        keywords: ["Honeymoon","Honey Moon","Honymoon","Honeymoon Hotel","Honeymoon Location","Honeymoon Resort","Honeymoon Suite","Romantic Stay","Romantic Location","Couple Stay","Cabin","Cabins","Chalet","Cottage","Holiday Home","Holiday Stay","Camping","Glamping","Private Pool","Jacuzzi","Romantic Getaway"],
      },
      {
        code: "V008", name: "Restaurants & Private Dining Venues", slug: "mc001-restaurants-and-private-dining-venues",
        services: ["Restaurants","Cafés","Private Dining Spaces","Romantic Dining Locations","Rooftop Restaurants","Beach Restaurants"],
        keywords: ["Restaurant","Restaurants","Resturant","Cafe","Café","Coffee Shop","Private Dining","Romantic Dinner","Candle Light Dinner","Candlelight Dinner","Couple Dinner","Rooftop Dining","Beach Dining","Dinner Location"],
      },
      {
        code: "V009", name: "Religious & Ceremonial Venues", slug: "mc001-religious-and-ceremonial-venues",
        services: ["Buddhist Temples","Churches","Hindu Kovils","Mosques","Marriage Registration Venues","Wedding Ceremony Spaces"],
        keywords: ["Temple","Buddhist Temple","Church","Chapel","Kovil","Hindu Temple","Mosque","Masjid","Religious Venue","Ceremony Venue","Marriage Registration Location","Wedding Ceremony","Registration Venue","Nikah Venue","Nikkah Venue"],
      },
    ],
  },
  {
    id: "MC002", name: "Photography, Videography & Creative Media", slug: "mc002-photography-videography-and-creative-media",
    groups: [
      {
        code: "PV001", name: "Photography", slug: "mc002-photography",
        services: ["Wedding Photography","Pre-wedding Photography","Post-wedding Photography","Homecoming Photography","Engagement Photography","Honeymoon Photography","Event Photography","Couple & Family Photography","Fashion & Concept Photography","Destination Photography","Bridal Getting-ready Photography","Marriage Registration Photography"],
        keywords: ["Photography","Photographer","Photographers","Photograpes","Photograpic","Fotography","Fotographer","Wedding Photography","Wedding Photos","Wedding Photographer","Photo","Photos","Pictures","Photoshoot","Photo Shoot","Pre Shoot","Preshoot","Pre-shoot","Pre Wedding","Prewedding","Post Shoot","Post Wedding","Homecoming Photos","Engagement Photos","Couple Shoot","Honeymoon Shoot","Bridal Shoot","Robe Shoot","Family Shoot","Event Photography","Candid Photography","Traditional Photography","Destination Photography","Fashion Photography","Outdoor Photography","Indoor Photography"],
      },
      {
        code: "PV002", name: "Videography & Cinematography", slug: "mc002-videography-and-cinematography",
        services: ["Wedding Videography","Wedding Cinematography","Pre-wedding Videography","Post-wedding Videography","Homecoming Videography","Engagement Videography","Honeymoon Videography","Event Videography","Wedding Films","Wedding Highlight Videos","Wedding Documentary Videos","Destination Videography"],
        keywords: ["Video","Videos","Videography","Videographer","Videograpy","Video Grapher","Wedding Video","Wedding Videographer","Cinematography","Cinematic","Cinematic Video","Cinematic Wedding","Cinema","Film","Films","Wedding Film","Wedding Movie","Wedding Highlights","Highlight Video","Wedding Trailer","Pre Shoot Video","Pre Wedding Film","Homecoming Video","Engagement Video","Post Wedding Video","Documentary","Full Wedding Video","HD Video","Full HD","4K","Video 4K"],
      },
      {
        code: "PV003", name: "Drone & Aerial Media", slug: "mc002-drone-and-aerial-media",
        services: ["Drone Photography","Drone Videography","Aerial Photography","Aerial Videography"],
        keywords: ["Drone","Drones","Dron","Drone Camera","Drone Photography","Drone Videography","Drone Video","Drone Shoot","Aerial","Arial Photography","Aerial Photography","Aerial Videography","Aerial Video","Aerial Film","Aerial Coverage","Drone Coverage","Flying Camera"],
      },
      {
        code: "PV004", name: "Live Streaming & Content Creation", slug: "mc002-live-streaming-and-content-creation",
        services: ["Wedding Live Streaming","Event Live Streaming","Wedding Content Creation","Social Media Content Creation","Wedding Reels & Short Videos","Behind-the-scenes Content","Same-day Video Editing","Mobile Content Creation"],
        keywords: ["Live","Live Stream","Livestream","Live Streaming","Live Streming","Streaming","Wedding Live","Live Wedding","Online Wedding","Facebook Live","YouTube Live","Live Broadcast","Content Creator","Wedding Content Creator","Content Creation","Wedding Reels","Instagram Reels","TikTok Videos","Short Videos","Social Media Content","BTS","Behind The Scenes","Same Day Edit","Same-day Editing","SDE","Mobile Videography"],
      },
      {
        code: "PV005", name: "Photo Booths & 360° Video Booths", slug: "mc002-photo-booths-and-360-video-booths",
        services: ["Photo Booths","360° Video Booths","Magic Mirror Photo Booths","Selfie Booths","Instant Photo Printing","Digital Photo Booths","Customized Photo Booths"],
        keywords: ["Photo Booth","Photobooth","Photo Both","Photo Booth Rental","360","360 Video","360 Booth","360 Camera","360 Video Booth","360 Degree Video","Magic Mirror","Mirror Booth","Selfie Booth","Selfie Station","Instant Photos","Instant Printing","On-site Printing","Digital Booth","Wedding Booth","Party Booth"],
      },
      {
        code: "PV006", name: "Photo & Video Editing, Albums & Printing", slug: "mc002-photo-and-video-editing-albums-and-printing",
        services: ["Photo Editing","Photo Retouching","Video Editing","Wedding Albums","Photo Books","Photo Printing","Photo Enlargements","Canvas Printing","Photo Frames","Customized Photo Products","Digital Photo Galleries","Photo Restoration"],
        keywords: ["Editing","Photo Editing","Picture Editing","Retouching","Photoshop","Video Editing","Video Editor","Colour Grading","Color Grading","Album","Albums","Wedding Album","Photo Album","Photo Book","Photobook","Prints","Photo Prints","Photo Printing","Picture Printing","Enlargement","Enlargements","Frames","Photo Frame","Picture Frame","Canvas","Canvas Print","Digital Gallery","Online Gallery","Photo Restoration"],
      },
      {
        code: "PV007", name: "Photography Studios & Equipment Rental", slug: "mc002-photography-studios-and-equipment-rental",
        services: ["Studio Photography","Photography Studio Rental","Videography Studio Rental","Camera Rental","Lens Rental","Photography Equipment Rental","Videography Equipment Rental","Lighting Equipment Rental","Studio Backdrop Rental"],
        keywords: ["Studio","Studios","Studieios","Studeo","Photo Studio","Photography Studio","Video Studio","Indoor Studio","Studio Photography","Studio Rental","Studio Hire","Camera","Camera Rental","Camera Hire","Lens Rental","Lens Hire","Photography Equipment","Video Equipment","Equipment Rental","Lighting Equipment","Studio Lights","Backdrop","Background","Green Screen","Studio Space"],
      },
      {
        code: "PV008", name: "Creative Art & Live Painting", slug: "mc002-creative-art-and-live-painting",
        services: ["Live Wedding Painting","Live Guest Illustration","Live Sketching","Custom Wedding Portraits","Couple Portrait Painting","Digital Wedding Illustrations","Caricature Artists","Customized Wedding Artwork"],
        keywords: ["Art","Artist","Painting","Painter","Live Painting","Live Wedding Painting","Wedding Painter","Wedding Painting","Live Artist","Live Art","Guest Painting","Guest Illustration","Illustrator","Illustration","Live Sketching","Sketch Artist","Portrait","Portraits","Wedding Portrait","Couple Portrait","Couple Painting","Custom Portrait","Canvas Painting","Digital Art","Digital Illustration","Caricature","Caricature Artist","Customized Artwork"],
      },
    ],
  },
  {
    id: "MC003", name: "Bridal Styling, Salons & Beauty Care", slug: "mc003-bridal-styling-salons-and-beauty-care",
    groups: [
      {
        code: "BD001", name: "Bridal Dressing, Makeup & Styling", slug: "mc003-bridal-dressing-makeup-and-styling",
        services: ["Full Bridal Packages","Bridal Dressing & Makeup","Bridal Hair Styling","Bridal Styling & Consultation","Bridal Makeup & Hair Trials","Saree & Osariya Draping","Bridal Touch-up Services","Bridal Look & Concept Styling","Bridal Outfit Coordination","Bridal Jewellery & Accessories Styling","Bridal Bouquet Coordination","Mobile & On-location Dressing"],
        keywords: ["Bridal","Bride","Bridel","Bridle","Bridal Salon","Bridal Saloon","Bridal Dressing","Bridal Dresser","Bridal Makeup","Bride Makeup","Wedding Makeup","Wedding Dressing","Bridal Hair","Bridal Hair Styling","Bridal Stylist","Bridal Consultant","Bridal Consultation","Bridal Package","Full Bridal","Full Bridal Package","Full Wedding Package","Complete Bridal","Bridal Trial","Makeup Trial","Hair Trial","Touch Up","Touch-up","Saree Draping","Sari Draping","Saree Dressing","Saree Pleating","Osariya","Osari","Osariya Dressing","Bridal Look","Bridal Concept","Bridal Jewellery Styling","Bridal Accessories Styling","Bridal Bouquet Coordination","Mobile Bridal Dressing","Home Dressing","Hotel Dressing","Manali Dressing","Manaliya","Manali Andima"],
      },
      {
        code: "BD002", name: "Bridal Party & Event Dressing", slug: "mc003-bridal-party-and-event-dressing",
        services: ["Bridesmaids' Dressing & Makeup","Flower Girls' Dressing & Styling","Bridal Party & Family Dressing","Mother of the Bride Dressing & Makeup","Homecoming Dressing & Makeup","Engagement Dressing & Makeup","Pre-wedding Photoshoot Styling","Post-wedding Photoshoot Styling","Bridal Robe Shoot Styling","Party & Event Dressing","Individual Makeup & Hair Styling"],
        keywords: ["Bridesmaid","Bridesmaids","Bride Maid","Bride Maids","Bridesmaid Makeup","Bridesmaid Dressing","Bridesmaid Hair","Flower Girl","Flower Girls","Flowergirl","Bridal Party","Bridal Crew","Bride Squad","Family Dressing","Family Makeup","Mother of the Bride","Mother Makeup","Homecoming","Home Coming","Homecoming Makeup","Deweni Dawasa","Engagement","Engagment","Engagement Makeup","Photoshoot Makeup","Pre Shoot","Preshoot","Pre Wedding","Post Shoot","Robe Shoot","Bridal Robe","Party Makeup","Party Dressing","Birthday Makeup","Graduation Makeup","Event Makeup","Makeup Artist","MUA","Makeup","Make Up","Make-up","Mekup","Hair Stylist","Hairdo","Hairstyle"],
      },
      {
        code: "BD003", name: "Pre-Bridal Beauty Care & Consultation", slug: "mc003-pre-bridal-beauty-care-and-consultation",
        services: ["Pre-Bridal Beauty Consultation","Pre-Bridal Beauty Packages","Skin Care Consultation","Hair Care Consultation","Personalized Beauty Preparation","Pre-wedding Skin & Hair Care Routines"],
        keywords: ["Pre Bridal","Prebridal","Pre-Bridal","Pre Wedding Beauty","Bridal Preparation","Bride Preparation","Bridal Beauty Package","Pre Bridal Package","Beauty Consultation","Free Consultation","Bridal Advice","Beauty Advice","Bridal Beauty Advice","Skin Consultation","Skin Care Advice","Skincare Consultation","Skin Analysis","Hair Consultation","Hair Advice","Hair Analysis","Scalp Consultation","Beauty Routine","Skin Care Routine","Hair Care Routine","Bridal Pampering","Pre Wedding Treatment"],
      },
      {
        code: "BD004", name: "Hair Care & Styling", slug: "mc003-hair-care-and-styling",
        services: ["Hair Cutting & Styling","Hair Colouring","Hair Straightening","Hair Curling & Perming","Hair Spa","Hair Care & Treatments","Keratin Treatments","Hair Extensions","Hair Repair & Scalp Care","Wigs & Hairpieces"],
        keywords: ["Hair","Haircut","Hair Cut","Hair Cutting","Hairdresser","Hair Dressing","Hair Salon","Hair Saloon","Hair Stylist","Hair Style","Hairstyle","Hair Colour","Hair Color","Hair Dye","Hair Colouring","Highlights","Balayage","Ombre","Hair Tint","Hair Straightening","Rebonding","Relaxing","Smoothening","Smoothing","Curling","Perming","Hair Ironing","Hair Treatment","Hair Spa","Keratin","Protein Treatment","Hair Botox","Nanoplastia","Hair Repair","Scalp Treatment","Hot Oil","Conditioning","Hair Extension","Hair Extensions","Wig","Wigs","Hairpiece","Clip-in Hair","Artificial Hair","Konda Kapana","Konda Hadana"],
      },
      {
        code: "BD005", name: "Facial & Skin Care", slug: "mc003-facial-and-skin-care",
        services: ["Facial Treatments","Face Clean-up","Bridal Glow Treatments","Skin Hydration","Skin Care Treatments","Lip Care","Under-eye Care","Face Massage","Face Masks & Exfoliation"],
        keywords: ["Facial","Facials","Faceal","Face Treatment","Facial Treatment","Gold Facial","Diamond Facial","Pearl Facial","Herbal Facial","Fruit Facial","Hydra Facial","Hydrafacial","Skin Care","Skincare","Skin Treatment","Skin Hydration","Skin Brightening","Bridal Glow","Glow Facial","Bridal Facial","Wedding Glow","Face Cleanup","Face Clean-up","Clean Up","Face Cleansing","Deep Cleansing","Face Massage","Face Mask","Exfoliation","Lip Care","Lip Scrub","Lip Treatment","Under Eye","Eye Care","Dark Circle Care","Muhuna Hadana"],
      },
      {
        code: "BD006", name: "Manicure, Pedicure & Nail Art", slug: "mc003-manicure-pedicure-and-nail-art",
        services: ["Manicure","Pedicure","Nail Art & Designing","Gel Nails","Acrylic Nails","Nail Extensions","Artificial & Press-on Nails","Nail Polish & Gel Polish","Nail Repair & Removal","Hand Care & Hand Spa","Foot Care & Foot Spa"],
        keywords: ["Manicure","Manicur","Mani","Pedicure","Pedicur","Pedi","Nail","Nails","Nail Art","Nailart","Neil Art","Neilart","Nails Art","Nail Design","Nail Designing","Nail Salon","Nail Saloon","Nail Technician","Nail Artist","Gel Nails","Acrylic Nails","Nail Extensions","Artificial Nails","Fake Nails","Press-on Nails","Nail Polish","Gel Polish","French Nails","French Manicure","Chrome Nails","Glitter Nails","Ombre Nails","Cat Eye Nails","3D Nail Art","Nail Repair","Nail Removal","Hand Spa","Foot Spa","Hand Care","Foot Care","Heel Care","Niyapothu"],
      },
      {
        code: "BD007", name: "Eyelashes, Eyebrows & Hair Removal", slug: "mc003-eyelashes-eyebrows-and-hair-removal",
        services: ["Eyelash Extensions","False Eyelashes","Eyelash Lifting & Tinting","Eyebrow Shaping","Eyebrow Tinting","Brow Lamination","Threading","Waxing","Facial Hair Removal","Body Hair Removal","Sugaring"],
        keywords: ["Eyelash","Eye Lash","Eyelashes","Eyelash Extension","Eyelash Extensions","Lash Extension","Lashes","False Lashes","Fake Eyelashes","Lash Lift","Lash Tint","Eyebrow","Eye Brow","Eyebrows","Brow Shaping","Eyebrow Shaping","Brow Tint","Brow Lamination","Threading","Treading","Eyebrow Threading","Upper Lip Threading","Chin Threading","Face Threading","Wax","Waxing","Waxin","Body Wax","Full Body Wax","Leg Wax","Arm Wax","Underarm Wax","Bikini Wax","Hot Wax","Cold Wax","Hair Removal","Unwanted Hair Removal","Facial Hair Removal","Sugaring","As Pihatu","Ahi Bama"],
      },
      {
        code: "BD008", name: "Body Care, Spa & Wellness", slug: "mc003-body-care-spa-and-wellness",
        services: ["Body Care & Treatments","Body Scrubbing","Body Polishing","Body Massage","Body Masks & Wraps","Head & Shoulder Massage","Relaxation Treatments","Aromatherapy","Ayurvedic Spa Services","Bridal Spa Packages"],
        keywords: ["Spa","Body Spa","Bridal Spa","Massage","Body Massage","Bridal Massage","Head Massage","Shoulder Massage","Relaxation","Body Care","Body Treatment","Body Polish","Body Polishing","Body Scrub","Body Scrubbing","Body Mask","Body Wrap","Back Care","Underarm Care","Aromatherapy","Ayurvedic Spa","Ayurveda Massage","Bridal Relaxation","Bridal Pampering","Pre Wedding Spa","Spa Package","Wellness"],
      },
      {
        code: "BD009", name: "Mehendi & Henna Art", slug: "mc003-mehendi-and-henna-art",
        services: ["Bridal Mehendi","Bridal Party Mehendi","Traditional Mehendi","Indian Mehendi","Arabic Mehendi","Modern Mehendi","Minimalist Mehendi","Customized Henna Designs","Mobile Mehendi Services"],
        keywords: ["Mehendi","Mehndi","Mehandi","Mehendi Art","Mehndi Art","Henna","Hena","Henna Art","Bridal Henna","Bridal Mehendi","Wedding Mehendi","Mehendi Artist","Henna Artist","Henna Design","Mehendi Design","Indian Mehendi","Arabic Mehendi","Traditional Mehendi","Modern Mehendi","Minimalist Mehendi","Customized Mehendi","Hand Henna","Foot Henna","Mobile Mehendi"],
      },
      {
        code: "BD010", name: "Beauty Products & Specialist Treatments", slug: "mc003-beauty-products-and-specialist-treatments",
        services: ["Makeup & Cosmetics","Beauty Products","Hair Care Products","Skin Care Products","Nail Care Products","Bridal Beauty Kits","Perfumes & Fragrances","Salon Equipment & Supplies","Makeup Tools & Accessories","Specialist Aesthetic Treatments","Semi-permanent Makeup","Microblading","Laser Hair Removal","Chemical Peels","Microneedling","Microdermabrasion"],
        keywords: ["Beauty Products","Beauty Items","Cosmetics","Cosmetic","Makeup Products","Makeup Kit","Bridal Beauty Kit","Lipstick","Foundation","Concealer","Makeup Brushes","Makeup Tools","Perfume","Fragrance","Hair Products","Hair Care Products","Skin Products","Skincare Products","Shampoo","Conditioner","Hair Oil","Face Cream","Beauty Cream","Nail Products","Salon Equipment","Salon Supplies","Salon Accessories","Beauty Tools","Hair Dryer","Hair Iron","Aesthetic Clinic","Aesthetic Treatments","Microblading","Semi Permanent Makeup","Permanent Makeup","Laser Hair Removal","Chemical Peel","Microneedling","Microdermabrasion"],
      },
    ],
  },
  {
    id: "MC004", name: "Groom Dressing, Styling & Beauty Care", slug: "mc004-groom-dressing-styling-and-beauty-care",
    groups: [
      {
        code: "GD001", name: "Groom Dressing & Styling", slug: "mc004-groom-dressing-and-styling",
        services: ["Full Groom Packages","Groom Dressing","Groom Styling & Consultation","Groom Outfit Coordination","Groom Accessories Styling","Groom Makeup","Groom Makeup & Dressing Trials","Groom Touch-up Services","Homecoming Dressing","Engagement Dressing","Pre-wedding Photoshoot Styling","Post-wedding Photoshoot Styling","Party & Event Dressing","Mobile & On-location Dressing"],
        keywords: ["Groom","Grom","Bridegroom","Bride Groom","Groom Dressing","Groom Dresser","Groom Styling","Groom Stylist","Groom Consultant","Groom Consultation","Groom Package","Full Groom Package","Full Groom","Complete Groom Package","Wedding Groom Package","Groom Makeup","Gents Makeup","Male Makeup","Men's Makeup","Make Up","Mekup","Natural Makeup","HD Makeup","Groom Trial","Dressing Trial","Touch Up","Outfit Matching","Colour Matching","Outfit Coordination","Accessories Styling","Homecoming Dressing","Home Coming","Engagement Dressing","Pre Shoot Styling","Preshoot Styling","Photoshoot Styling","Wedding Dressing","Mobile Dressing","Hotel Dressing","Home Dressing","Manamala","Manamalaya"],
      },
      {
        code: "GD002", name: "Nilame & Traditional Dressing", slug: "mc004-nilame-and-traditional-dressing",
        services: ["Nilame Dressing","Mul Anduma Dressing","Kandyan Groom Dressing","Low Country Traditional Dressing","Sri Lankan National Dress Styling","Indian Traditional Groom Dressing","Tamil Traditional Groom Dressing","Muslim Traditional Groom Dressing","Traditional Accessories Styling"],
        keywords: ["Nilame","Nilame Dress","Nilame Dressing","Nilame Anduma","Nilame Aduma","Nilame Costume","Mul Anduma","Mul Aduma","Mulanduma","Muladuma","Kandyan","Kandian","Kandyan Groom","Kandyan Dressing","Up Country","Upcountry","Udarata","Low Country","Pahatharata","Traditional Groom","Traditional Dressing","National Dress","National Costume","Sherwani","Sherwanni","Kurta","Kurtha","Achkan","Jodhpuri","Indian Groom","Tamil Groom","Veshti","Dhoti","Muslim Groom","Nikah","Nikkah","Traditional Accessories"],
      },
      {
        code: "GD003", name: "Groomsmen & Family Dressing", slug: "mc004-groomsmen-and-family-dressing",
        services: ["Best Man Dressing","Groomsmen Dressing & Styling","Page Boys' Dressing","Ring Bearer Dressing","Father of the Groom Dressing","Father of the Bride Dressing","Family Dressing & Styling","Group Outfit Coordination"],
        keywords: ["Groomsmen","Groomsman","Groom Men","Groom's Men","Best Man","Bestman","Best Men","Bestmen","Best Man Dressing","Groomsmen Dressing","Page Boy","Pageboy","Page Boys","Ring Bearer","Father of the Bride","Father of the Groom","Family Dressing","Family Styling","Group Dressing","Matching Outfits","Matching Suits","Group Styling","Groom Squad","Groom Crew"],
      },
      {
        code: "GD004", name: "Pre-Groom Beauty Care & Consultation", slug: "mc004-pre-groom-beauty-care-and-consultation",
        services: ["Pre-Groom Beauty Consultation","Pre-Groom Beauty Packages","Pre-wedding Grooming Packages","Skin Care Consultation","Hair Care Consultation","Beard Care Consultation","Pre-wedding Skin Care Routines","Pre-wedding Hair Care Routines"],
        keywords: ["Pre Groom","Pregroom","Pre-Groom","Groom Preparation","Groom Beauty","Groom Beauty Care","Groom Beauty Package","Pre Groom Package","Grooming Package","Pre Wedding Grooming","Pre Wedding Beauty","Men's Beauty Package","Gents Beauty Package","Beauty Consultation","Free Consultation","Beauty Advice","Skin Consultation","Skin Care Advice","Skin Care Routine","Hair Consultation","Hair Care Routine","Beard Care","Groom Care","Men's Grooming","Personal Grooming","Groom Pampering"],
      },
      {
        code: "GD005", name: "Hair & Beard Care", slug: "mc004-hair-and-beard-care",
        services: ["Men's Hair Cutting","Men's Hair Styling","Hair Colouring","Hair Straightening & Curling","Hair Care & Treatments","Hair Spa","Scalp Care","Beard Trimming","Beard Shaping & Styling","Beard Colouring","Shaving","Moustache Styling"],
        keywords: ["Hair","Haircut","Hair Cut","Hair Cutting","Men's Haircut","Gents Haircut","Male Haircut","Hairdresser","Hair Dressing","Hair Stylist","Hair Styling","Hairstyle","Hair Style","Barber","Barber Shop","Barbershop","Gents Salon","Gents Saloon","Men's Salon","Male Salon","Hair Colour","Hair Color","Hair Dye","Highlights","Hair Straightening","Hair Curling","Hair Treatment","Hair Spa","Keratin","Scalp Care","Beard","Beard Trim","Beard Trimming","Beard Styling","Beard Shaping","Beard Colouring","Beard Coloring","Shave","Shaving","Clean Shave","Razor Shave","Moustache","Mustache","Konda Kapana","Konda Hadana","Rawula Kapana","Rawula Hadana"],
      },
      {
        code: "GD006", name: "Facial & Skin Care", slug: "mc004-facial-and-skin-care",
        services: ["Men's Facial Treatments","Face Clean-up","Skin Care Treatments","Skin Hydration","Groom Glow Treatments","Face Massage","Face Masks & Exfoliation","Lip Care","Under-eye Care"],
        keywords: ["Facial","Facials","Faceal","Men's Facial","Men Facial","Gents Facial","Groom Facial","Male Facial","Face Treatment","Facial Treatment","Gold Facial","Diamond Facial","Herbal Facial","Hydra Facial","Hydrafacial","Skin Care","Skincare","Skin Treatment","Skin Hydration","Skin Brightening","Groom Glow","Glow Facial","Face Cleanup","Face Clean-up","Clean Up","Face Cleansing","Deep Cleansing","Face Massage","Face Mask","Exfoliation","Lip Care","Lip Scrub","Under Eye Care","Dark Circle Care","Men's Skin Care","Muhuna Hadana"],
      },
      {
        code: "GD007", name: "Manicure, Pedicure & Nail Care", slug: "mc004-manicure-pedicure-and-nail-care",
        services: ["Men's Manicure","Men's Pedicure","Nail Cutting & Shaping","Nail Cleaning & Care","Nail Buffing","Hand Care","Hand Spa","Foot Care","Foot Spa","Heel Care"],
        keywords: ["Manicure","Manicur","Mani","Pedicure","Pedicur","Pedi","Men's Manicure","Men Manicure","Gents Manicure","Men's Pedicure","Men Pedicure","Gents Pedicure","Groom Manicure","Groom Pedicure","Nail","Nails","Nail Care","Nail Cutting","Nail Cleaning","Nail Shaping","Nail Buffing","Hand Care","Hand Spa","Hand Treatment","Foot Care","Foot Spa","Foot Treatment","Heel Care","Niyapothu","Nail Grooming"],
      },
      {
        code: "GD008", name: "Body Care, Spa & Wellness", slug: "mc004-body-care-spa-and-wellness",
        services: ["Men's Body Care & Treatments","Body Scrubbing","Body Polishing","Body Massage","Head & Shoulder Massage","Body Waxing","Unwanted Hair Removal","Body Masks & Wraps","Relaxation Treatments","Aromatherapy","Ayurvedic Spa Services","Groom Spa Packages"],
        keywords: ["Spa","Men's Spa","Gents Spa","Groom Spa","Body Spa","Massage","Men's Massage","Body Massage","Head Massage","Shoulder Massage","Body Care","Men's Body Care","Body Treatment","Body Scrub","Body Scrubbing","Body Polish","Body Polishing","Body Mask","Body Wrap","Wax","Waxing","Waxin","Men's Waxing","Body Wax","Chest Wax","Back Wax","Hair Removal","Unwanted Hair Removal","Relaxation","Aromatherapy","Ayurvedic Spa","Ayurveda Massage","Groom Spa Package","Pre Wedding Spa","Wellness"],
      },
    ],
  },
  {
    id: "MC005", name: "Clothing, Fashion & Tailoring", slug: "mc005-clothing-fashion-and-tailoring",
    groups: [
      {
        code: "CF001", name: "Bridal & Wedding Clothing", slug: "mc005-bridal-and-wedding-clothing",
        services: ["Ready-made Bridal Clothing","Bridal Clothing Rental","First-Fitting Bridal Rental","Custom-made Bridal Clothing","Bridal Fashion Designing","Bridal Dressmaking & Tailoring","Bridal Gowns","Bridal Sarees","Bridal Osariya","Bridal Lehenga","Saree & Osariya Making","Bridal Hijab & Modest Clothing","Homecoming Clothing","Engagement Clothing","Bridesmaids' Clothing","Flower Girls' Clothing","Bridal Party & Family Clothing","Going-away Dresses","Reception Dresses"],
        keywords: ["Bridal","Bridel","Bridle","Bride","Bridal Clothing","Bridal Clothes","Bridal Wear","Bridal Dress","Bridal Dresses","Bridal Frock","Wedding Frock","Wedding Dress","Wedding Dresses","Wedding Gown","Bridal Gown","Bridal Gowns","Bridal Boutique","Bridal Shop","Wedding Dress Shop","Bridal Dress Sales","Ready-made Bridal","Readymade Bridal","Bridal Dress Rental","Bridal Rent","Wedding Dress Rent","Bridal Hire","Gown Rental","First Fitting Rental","First Fit-on Rental","First Fiton","First Wear Rental","Custom-made Bridal","Customized Bridal","Custom Bridal Dress","Made to Measure","Made to Order","Made to Purchase","Bridal Designer","Bridal Fashion Designer","Bridal Tailor","Bridal Dressmaker","Bridal Saree","Bridal Sari","Saree","Sari","Osariya","Osari","Kandyan Saree","Kandyan Bridal","Udarata","Pahatharata","Low Country Bridal","Ready-made Osariya","Osariya Rental","Osariya Making","Osari Mahana","Saree Making","Lehenga","Lehanga","Lengha","Indian Bridal","Tamil Bridal","Muslim Bridal","Bridal Hijab","Homecoming Dress","Home Coming Dress","Engagement Dress","Bridesmaid Dress","Bride Maid Dress","Flower Girl Dress","Flowergirl Dress","Bridal Party Clothing","Going Away Dress","Reception Dress"],
      },
      {
        code: "CF002", name: "Groom & Men's Wedding Clothing", slug: "mc005-groom-and-men-s-wedding-clothing",
        services: ["Ready-made Groom Clothing","Groom Clothing Rental","First-Fitting Groom Rental","Custom-made Groom Clothing","Groom Fashion Designing","Groom Suit Tailoring","Wedding Suits","Tuxedos","Nilame Outfit Sales & Rental","Mul Anduma","Sherwani & Kurta","National Dress","Traditional Groom Clothing","Homecoming Clothing","Engagement Clothing","Best Man & Groomsmen Clothing","Page Boys' Clothing","Groom's Family Clothing"],
        keywords: ["Groom","Grom","Bridegroom","Groom Clothing","Groom Wear","Groom Outfit","Groom Boutique","Groom Shop","Wedding Suit","Wedding Suits","Groom Suit","Groom Suits","Ready-made Suit","Readymade Suit","Suit Shop","Suit Rental","Suit Rent","Suit Hire","Groom Rental","First Fitting Suit Rental","First Fit-on Suit","First Wear Rental","Custom Suit","Custom-made Suit","Made to Measure Suit","Bespoke Suit","Groom Designer","Groom Fashion Designer","Suit Designer","Suit Tailor","Suit Tailoring","Tuxedo","Tuxedos","Tuxedoes","Blazer","Coat","Waistcoat","Vest","Two Piece Suit","Three Piece Suit","Dinner Suit","Nilame","Nilame Dress","Nilame Outfit","Nilame Rental","Nilame Anduma","Mul Anduma","Mul Aduma","Mulanduma","Muladuma","Kandyan Groom","National Dress","National Costume","Sherwani","Sherwanni","Kurta","Kurtha","Achkan","Jodhpuri Suit","Indian Groom","Tamil Groom","Muslim Groom","Veshti","Dhoti","Homecoming Suit","Engagement Suit","Best Man Suit","Bestman","Groomsmen Suits","Page Boy Suit","Matching Suits"],
      },
      {
        code: "CF003", name: "Ready-made Clothing & Fashion", slug: "mc005-ready-made-clothing-and-fashion",
        services: ["Ladies' Wear","Men's Wear","Children's Wear","Casual Wear","Formal Wear","Party & Evening Wear","Traditional Wear","Modern Fashion","Branded Clothing","Designer Clothing","Sarees & Ethnic Wear","Modest Clothing","Plus-size Clothing"],
        keywords: ["Clothing","Clothes","Clothing Shop","Clothes Shop","Clothing Store","Fashion","Fashion Shop","Fashion Store","Boutique","Garments","Ready-made","Readymade","Ready Made","Ladies Wear","Women's Wear","Womenswear","Menswear","Men's Wear","Gents Wear","Kids Wear","Children's Wear","Casual Wear","Casual Clothing","Formal Wear","Office Wear","Party Wear","Evening Wear","Traditional Wear","Ethnic Wear","Modern Wear","Branded Clothing","Branded Clothes","Designer Wear","Designer Clothing","Dress","Dresses","Frock","Frocks","Shirt","Shirts","T-shirt","Tshirt","Trousers","Pants","Jeans","Denim","Skirt","Blouse","Tops","Shorts","Sarong","Saree","Sari","Salwar","Salwar Kameez","Abaya","Hijab","Anarkali","Modest Wear","Plus Size","Oversized Clothing"],
      },
      {
        code: "CF004", name: "Pre-shoot & Couple Clothing", slug: "mc005-pre-shoot-and-couple-clothing",
        services: ["Pre-shoot Clothing Sales","Pre-shoot Clothing Rental","First-Fitting Pre-shoot Rental","Custom-made Pre-shoot Clothing","Matching Couple Outfits","Themed & Concept Clothing","Traditional Photoshoot Clothing","Casual Photoshoot Clothing","Post-wedding Photoshoot Clothing","Customized Couple T-shirts","Costume Rental"],
        keywords: ["Pre Shoot","Preshoot","Pre-shoot","Pre Wedding","Prewedding","Pre Wedding Clothing","Pre-shoot Dress","Preshoot Frock","Pre-shoot Gown","Pre-shoot Outfit","Pre-shoot Suit","Photoshoot Clothing","Photo Shoot Dress","Photoshoot Costume","Pre-shoot Rental","Dress Rental","Costume Rental","First Fitting Rental","Custom Photoshoot Dress","Couple Clothing","Couple Wear","Couple Outfits","Matching Couple Outfits","Matching Clothes","Matching Dresses","Couple Dress","Couple T-shirt","Couple Tshirt","Customized T-shirts","Personalized T-shirts","Themed Clothing","Concept Clothing","Concept Shoot","Traditional Costume","Vintage Clothing","Bohemian Clothing","Boho Dress","Beach Photoshoot Dress","Casual Photoshoot Outfit","Post Shoot Clothing","Post Wedding Clothing"],
      },
      {
        code: "CF005", name: "Honeymoon Wear, Nightwear & Innerwear", slug: "mc005-honeymoon-wear-nightwear-and-innerwear",
        services: ["Honeymoon Clothing","Holiday & Travel Wear","Beachwear","Resort Wear","Swimwear","Bridal Robes","Matching Couple Robes","Nightwear","Sleepwear","Lingerie","Undergarments","Shapewear","Bridal Innerwear"],
        keywords: ["Honeymoon","Honey Moon","Honymoon","Honeymoon Wear","Honeymoon Clothing","Honeymoon Dress","Honeymoon Outfits","Holiday Wear","Holiday Clothing","Vacation Wear","Travel Clothing","Resort Wear","Beachwear","Beach Wear","Beach Dress","Beach Shorts","Swimwear","Swim Wear","Swimsuit","Swimming Costume","Bikini","Cover-up","Kaftan","Summer Wear","Bridal Robe","Bride Robe","Bridesmaid Robe","Satin Robe","Silk Robe","Couple Robes","Customized Robes","Nightwear","Night Wear","Night Dress","Nightdress","Night Gown","Nightgown","Sleepwear","Pajamas","Pyjamas","Lingerie","Lingery","Innerwear","Inner Wear","Underwear","Undergarments","Bridal Innerwear","Bra","Bridal Bra","Strapless Bra","Shapewear","Shape Wear","Body Shaper","Corset","Petticoat","Underskirt"],
      },
      {
        code: "CF006", name: "Fashion Designing & Tailoring", slug: "mc005-fashion-designing-and-tailoring",
        services: ["Bridal Fashion Designing","Groom Fashion Designing","General Fashion Designing","Bridal Dressmaking & Tailoring","Groom Suit Tailoring","Saree & Osariya Making","Saree Jacket Stitching","Saree Pre-pleating & Custom Fitting","Ladies' Tailoring","Men's Tailoring","Children's Tailoring","Bridesmaids' Dressmaking","Groomsmen Suit Tailoring","Customized Clothing","Clothing Alterations & Fittings","Embroidery & Handwork","Clothing Repairs"],
        keywords: ["Fashion Designer","Fashion Designing","Fashion Design","Designer","Dress Designer","Bridal Designer","Bridal Fashion Designer","Groom Designer","Groom Fashion Designer","Suit Designer","Tailor","Tailors","Tailoring","Tailering","Tailor Shop","Tailoring Shop","Ladies Tailor","Gents Tailor","Men's Tailor","Bridal Tailor","Dressmaker","Dress Maker","Dressmaking","Dress Making","Sewing","Stitching","Custom Stitching","Custom-made Clothing","Custom Made","Customized Clothing","Coustomized Clothing","Bespoke Clothing","Made to Measure","Made to Order","Customer Provided Fabric","Fabric Stitching","Saree Stitching","Saree Jacket","Saree Blouse","Jacket Stitching","Blouse Stitching","Osariya Making","Osariya Stitching","Ready-made Osariya","Saree Pre-pleating","Saree Pleating","Custom Fit","Custom Fit-on","Fiton","Fit-on","First Fitting","Dress Fitting","Suit Fitting","Alteration","Alterations","Dress Alterations","Suit Alterations","Clothing Repair","Dress Repair","Embroidery","Hand Embroidery","Handwork","Beadwork","Beading","Stonework","Andum Mahana","Sari Mahana","Osari Mahana","Jacket Mahana","Suit Mahana"],
      },
      {
        code: "CF007", name: "Fabrics & Sewing Materials", slug: "mc005-fabrics-and-sewing-materials",
        services: ["Bridal Fabrics","Groom Suit Fabrics","Sarees & Saree Materials","Matching Fabrics","Dressmaking Fabrics","Textiles & Fabric Sales","Silk & Satin Fabrics","Cotton & Linen Fabrics","Chiffon & Georgette Fabrics","Velvet & Organza Fabrics","Lace & Net Fabrics","Embroidered Fabrics","Sequin & Decorative Fabrics","Lining Materials","Beads & Decorative Stones","Buttons & Zippers","Threads & Sewing Materials","Tailoring Supplies"],
        keywords: ["Fabric","Fabrics","Fabric Shop","Fabric Store","Textile","Textiles","Textile Shop","Cloth","Cloth Shop","Clothing Materials","Dress Material","Dressmaking Materials","Bridal Fabric","Wedding Fabric","Bridal Materials","Saree Material","Osariya Material","Suit Fabric","Suit Material","Matching Fabric","Matching Materials","Matching Colours","Bridesmaid Fabric","Groomsmen Fabric","Fabric Supplier","Wholesale Fabric","Retail Fabric","Silk","Silks","Satin","Cotton","Linen","Chiffon","Georgette","Velvet","Organza","Tulle","Net","Lace","Bridal Lace","Embroidered Lace","Sequin Fabric","Sequins","Brocade","Crepe","Polyester","Rayon","Denim","Lining","Interlining","Beads","Pearls","Decorative Stones","Rhinestones","Buttons","Zippers","Zip","Threads","Sewing Thread","Sewing Materials","Sewing Supplies","Tailoring Materials","Tailoring Supplies","Redi","Redi Kade","Redi Shop"],
      },
      {
        code: "CF008", name: "Clothing Cleaning & Preservation", slug: "mc005-clothing-cleaning-and-preservation",
        services: ["Laundry Services","Dry Cleaning","Steam Ironing","Clothing Pressing","Bridal Dress Cleaning","Wedding Gown Cleaning","Saree & Osariya Cleaning","Suit Cleaning","Traditional Costume Cleaning","Stain Removal","Wedding Dress Preservation","Clothing Restoration"],
        keywords: ["Laundry","Laundry Service","Laundry Shop","Dry Cleaning","Dry Clean","Dry Cleaner","Drycleaning","Dry Cleaners","Clothing Cleaning","Clothes Cleaning","Washing","Steam Cleaning","Steam Ironing","Steam Pressing","Ironing","Pressing","Bridal Dress Cleaning","Wedding Dress Cleaning","Bridal Gown Cleaning","Wedding Gown Cleaning","Saree Cleaning","Osariya Cleaning","Suit Cleaning","Tuxedo Cleaning","Costume Cleaning","Stain Removal","Spot Cleaning","Wedding Dress Preservation","Bridal Dress Preservation","Gown Preservation","Clothing Preservation","Dress Restoration","Clothing Restoration"],
      },
    ],
  },
  {
    id: "MC006", name: "Fashion Accessories & Footwear", slug: "mc006-fashion-accessories-and-footwear",
    groups: [
      {
        code: "FA001", name: "Footwear & Shoe Shops", slug: "mc006-footwear-and-shoe-shops",
        services: ["Bridal Shoes","Groom Shoes","Wedding Shoes","Ladies' Footwear","Men's Footwear","Children's Footwear","Formal Shoes","Casual Shoes","High Heels","Flat Shoes","Platform & Wedge Shoes","Sandals","Slippers","Sneakers","Sports Shoes","Boots","Traditional Footwear","Branded Footwear","Custom-made Footwear","Footwear Rental"],
        keywords: [],
      },
      {
        code: "FA002", name: "Handbags, Travel Bags & Luggage", slug: "mc006-handbags-travel-bags-and-luggage",
        services: ["Bridal Handbags","Bridal Clutch Bags","Ladies' Handbags","Men's Bags","Casual Bags","Party & Evening Bags","Shoulder Bags","Crossbody Bags","Tote Bags","Travel Bags","Honeymoon Travel Bags","Suitcases & Luggage","Trolley Bags","Backpacks","Duffel Bags","Cosmetic & Makeup Bags","Wallets & Purses","Passport Holders","Luggage Accessories","Branded Bags"],
        keywords: [],
      },
      {
        code: "FA003", name: "Watches & Fashion Accessories", slug: "mc006-watches-and-fashion-accessories",
        services: ["Men's Watches","Ladies' Watches","Couple Watches","Bridal Watches","Groom Watches","Branded Watches","Luxury Watches","Casual Watches","Smartwatches","Watch Straps","Sunglasses","Fashion Eyewear","Fashion Belts","Matching Couple Accessories"],
        keywords: [],
      },
      {
        code: "FA004", name: "Bridal Accessories & Shops", slug: "mc006-bridal-accessories-and-shops",
        services: ["Bridal Veils","Bridal Tiaras","Bridal Crowns","Bridal Hair Accessories","Bridal Hair Pins & Clips","Bridal Hair Combs","Bridal Headbands","Bridal Hair Vines","Bridal Hair Extensions & Hairpieces","Bridal Gloves","Bridal Hand Fans","Bridal Belts & Sashes","Bridal Garters","Bridal Hijab Accessories","Bridal Dupattas","Saree Pins & Accessories","Bridesmaids' Accessories","Flower Girls' Accessories","Bridal Party Accessories","Bridal Accessories Packages"],
        keywords: [],
      },
      {
        code: "FA005", name: "Groom Accessories & Shops", slug: "mc006-groom-accessories-and-shops",
        services: ["Ties","Bow Ties","Cufflinks","Tie Clips & Tie Pins","Pocket Squares","Formal Belts","Suspenders & Braces","Lapel Pins","Collar Accessories","Formal Socks","Groom Handkerchiefs","Groom Fashion Accessories","Nilame Costume Accessories","Traditional Groom Accessories","Best Man Accessories","Groomsmen Accessories","Page Boys' Accessories","Matching Groom Accessories","Groom Accessories Packages"],
        keywords: [],
      },
      {
        code: "FA006", name: "Hats, Caps, Umbrellas & Other Accessories", slug: "mc006-hats-caps-umbrellas-and-other-accessories",
        services: ["Hats","Caps","Fashion Hats","Beach Hats","Sun Hats","Traditional Headwear","Umbrellas","Wedding Umbrellas","Bridal Parasols","Photoshoot Umbrellas","Transparent Umbrellas","Scarves","Shawls","Stoles","Gloves","Socks","Stockings & Tights","Hand Fans","Handkerchiefs","Hair Bands & Scrunchies","General Hair Accessories","Travel Accessories"],
        keywords: [],
      },
      {
        code: "FA007", name: "Customized Fashion Accessories", slug: "mc006-customized-fashion-accessories",
        services: ["Custom-made Bridal Shoes","Custom-made Groom Shoes","Custom-made Footwear","Customized Handbags","Personalized Clutch Bags","Customized Bridal Accessories","Customized Groom Accessories","Customized Hair Accessories","Personalized Watches","Watch Engraving","Customized Belts","Customized Ties & Bow Ties","Customized Cufflinks","Personalized Pocket Squares","Customized Hats & Caps","Customized Umbrellas","Personalized Hand Fans","Matching Couple Accessories","Customized Bridal Party Accessories","Handmade Fashion Accessories"],
        keywords: [],
      },
      {
        code: "FA008", name: "Fashion Accessories Rental & Repairs", slug: "mc006-fashion-accessories-rental-and-repairs",
        services: ["Bridal Accessories Rental","Groom Accessories Rental","Footwear Rental","Bridal Veil Rental","Tiara & Crown Rental","Handbag Rental","Fashion Accessories Rental","Photoshoot Accessories Rental","Traditional Accessories Rental","Shoe Repairs","Shoe Alterations","Shoe Cleaning & Polishing","Handbag Repairs","Travel Ba"],
        keywords: [],
      },
    ],
  },
  {
    id: "MC007", name: "Jewellery & Ornaments", slug: "mc007-jewellery-and-ornaments",
    groups: [
      {
        code: "JO001", name: "Gold Jewellery", slug: "mc007-gold-jewellery",
        services: ["Gold Wedding Rings","Gold Engagement Rings","Gold Couple Rings","Gold Rings","Gold Necklaces","Gold Chains","Gold Earrings","Gold Bangles","Gold Bracelets","Gold Pendants","Gold Anklets","Gold Nose Rings & Studs","Gold Jewellery Sets","Gold Bridal Jewellery","Gold Groom Jewellery","Gold Children's Jewellery","Yellow Gold Jewellery","White Gold Jewellery","Rose Gold Jewellery","Ready-made Gold Jewellery","Custom-made Gold Jewellery","Gold Jewellery Exchange"],
        keywords: [],
      },
      {
        code: "JO002", name: "Silver & Other Precious Metal Jewellery", slug: "mc007-silver-and-other-precious-metal-jewellery",
        services: ["Silver Rings","Silver Wedding & Engagement Rings","Silver Couple Rings","Silver Necklaces & Chains","Silver Earrings","Silver Bangles & Bracelets","Silver Pendants","Silver Anklets","Sterling Silver Jewellery","Silver Jewellery Sets","Platinum Jewellery","Platinum Wedding & Engagement Rings","Palladium Jewellery","Custom-made Silver Jewellery","Custom-made Platinum Jewellery"],
        keywords: [],
      },
      {
        code: "JO003", name: "Diamond, Gemstone & Pearl Jewellery", slug: "mc007-diamond-gemstone-and-pearl-jewellery",
        services: ["Diamond Wedding Rings","Diamond Engagement Rings","Diamond Rings","Diamond Necklaces","Diamond Earrings","Diamond Bracelets","Diamond Pendants","Diamond Jewellery Sets","Natural Diamond Jewellery","Lab-grown Diamond Jewellery","Sapphire Jewellery","Ruby Jewellery","Emerald Jewellery","Gemstone Rings","Gemstone Necklaces & Pendants","Gemstone Earrings & Bracelets","Birthstone Jewellery","Pearl Necklaces","Pearl Earrings","Pearl Bracelets","Pearl Jewellery Sets","Custom-made Gemstone Jewellery"],
        keywords: [],
      },
      {
        code: "JO004", name: "Bridal & Traditional Jewellery", slug: "mc007-bridal-and-traditional-jewellery",
        services: ["Bridal Jewellery Sets","Kandyan Bridal Jewellery","Low Country Bridal Jewellery","Traditional Sri Lankan Jewellery","Indian Bridal Jewellery","Tamil Bridal Jewellery","Muslim Bridal Jewellery","Western Bridal Jewellery","Modern Bridal Jewellery","Homecoming Jewellery","Bridesmaids' Jewellery","Groom Jewellery","Nilame Jewellery & Ornaments","Kandyan Traditional Ornaments","Nalalpata","Kandyan Malaya Sets","Traditional Pendants","Bridal Head Ornaments","Maang Tikka","Nath & Traditional Nose Ornaments","Traditional Waist Chains & Belts","Traditional Bangles","Temple Jewellery","Bridal Jewellery Packages"],
        keywords: [],
      },
      {
        code: "JO005", name: "Artificial & Fashion Jewellery", slug: "mc007-artificial-and-fashion-jewellery",
        services: ["Artificial Jewellery","Imitation Jewellery","Costume Jewellery","Fashion Jewellery","Gold-plated Jewellery","Silver-plated Jewellery","Stainless Steel Jewellery","Brass & Copper Jewellery","Crystal Jewellery","Cubic Zirconia Jewellery","Artificial Diamond Jewellery","Artificial Pearl Jewellery","Handmade Jewellery","Beaded Jewellery","Resin Jewellery","Fashion Rings","Fashion Necklaces","Fashion Earrings","Fashion Bracelets & Bangles","Fashion Anklets","Fashion Pendants","Body Jewellery","Minimalist Jewellery","Matching Couple Jewellery","Artificial Bridal Jewellery Sets"],
        keywords: [],
      },
      {
        code: "JO006", name: "Jewellery Designing & Custom Making", slug: "mc007-jewellery-designing-and-custom-making",
        services: ["Jewellery Designing","Custom-made Gold Jewellery","Custom-made Silver Jewellery","Custom-made Diamond Jewellery","Custom-made Gemstone Jewellery","Custom-made Bridal Jewellery","Custom Wedding Rings","Custom Engagement Rings","Personalized Jewellery","Name & Initial Jewellery","Matching Couple Jewellery","Handmade Jewellery Designing","Goldsmith Services","Silversmith Services","Customer-provided Gold Jewellery Making","Customer-provided Gemstone Jewellery Making","Jewellery Engraving","Jewellery Casting","Gemstone Setting","Jewellery Remo"],
        keywords: [],
      },
      {
        name: "Jewellery Rental", slug: "mc007-jewellery-rental",
        services: [],
        keywords: [],
      },
      {
        name: "Gemstones & Gem Dealers", slug: "mc007-gemstones-and-gem-dealers",
        services: [],
        keywords: [],
      },
      {
        name: "Jewellery Repairs & Restoration", slug: "mc007-jewellery-repairs-and-restoration",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC008", name: "Decorations & Flowers", slug: "mc008-decorations-and-flowers",
    groups: [
      {
        code: "DF001", name: "Bridal Bouquets & Floral Accessories", slug: "mc008-bridal-bouquets-and-floral-accessories",
        services: ["Bridal Bouquets","Fresh Flower Bridal Bouquets","Artificial Flower Bridal Bouquets","Dried Flower Bridal Bouquets","Kandyan Bridal Bouquets","Western Bridal Bouquets","Traditional Bridal Bouquets","Customized Bridal Bouquets","Homecoming Bouquets","Bridesmaids' Bouquets","Flower Girls' Bouquets","Flower Girl Baskets","Groom Boutonnieres","Groomsmen Boutonnieres","Buttonhole Flowers","Wrist Corsages","Floral Hair Accessories","Bridal Hair Flowers","Flower Crowns","Flower Garlands","Floral Jewellery","Floral Accessories Packages","Bridal Bouquet Preservation"],
        keywords: [],
      },
      {
        code: "DF002", name: "Florists, Flower Shops & Suppliers", slug: "mc008-florists-flower-shops-and-suppliers",
        services: ["Florists","Flower Shops","Flower Farms","Flower Growers","Fresh Flower Suppliers","Artificial Flower Suppliers","Imported Flower Suppliers","Locally Grown Flower Suppliers","Wholesale Flower Suppliers","Retail Flower Suppliers","Dried Flower Suppliers","Preserved Flower Suppliers","Cut Flower Suppliers","Tropical Flower Suppliers","Decorative Foliage Suppliers","Greenery Suppliers","Flower Petal Suppliers","Potted Flower Plants","Decorative Plant Suppliers","Flower Arrangements","Flower Baskets","Gift Flower Bouquets","Customized Flower Arrangements","Flower Delivery Services"],
        keywords: [],
      },
      {
        code: "DF003", name: "Wedding & Event Decorations", slug: "mc008-wedding-and-event-decorations",
        services: ["Full Wedding Decoration Packages","Wedding Ceremony Decorations","Wedding Reception Decorations","Homecoming Decorations","Engagement Decorations","Marriage Registration Decorations","Indoor Wedding Decorations","Outdoor Wedding Decorations","Garden Wedding Decorations","Beach Wedding Decorations","Destination Wedding Decorations","Hotel & Banquet Hall Decorations","Wedding Entrance Decorations","Wedding Arch Decorations","Wedding Aisle Decorations","Wedding Car Decorations","Bridal Room Decorations","Honeymoon Room Decorations","Anniversary Decorations","Birthday Decorations","Corporate Event Decorations","Private Event Decorations","Customized Event Decorations","Decoration Designing & Consultation"],
        keywords: [],
      },
      {
        code: "DF004", name: "Poruwa & Traditional Decorations", slug: "mc008-poruwa-and-traditional-decorations",
        services: ["Poruwa Decorations","Traditional Poruwa Decorations","Modern Poruwa Decorations","Floral Poruwa Decorations","Customized Poruwa Designs","Poruwa Structures & Rental","Kandyan Wedding Decorations","Low Country Wedding Decorations","Traditional Sri Lankan Decorations","Traditional Oil Lamp Decorations","Oil Lamp Rental","Traditional Entrance Decorations","Traditional Coconut Flower Decorations","Traditional Coconut Leaf Decorations","Traditional Wedding Canopies","Traditional Wedding Accessories","Hindu Wedding Decorations","Mandap Decorations","Tamil Wedding Decorations","Muslim Wedding Decorations","Nikah Ceremony Decorations","Church Wedding Decorations","Religious Ceremony Decorations","Cultural Event Decorations"],
        keywords: [],
      },
      {
        code: "DF005", name: "Stage, Backdrop & Settee Decorations", slug: "mc008-stage-backdrop-and-settee-decorations",
        services: ["Wedding Stage Decorations","Reception Stage Decorations","Homecoming Stage Decorations","Engagement Stage Decorations","Event Stage Decorations","Wedding Backdrops","Floral Backdrops","Artificial Flower Backdrops","Greenery Backdrops","Fabric Backdrops","Customized Backdrops","Photo Backdrops","Photoshoot Backdrops","Photo Corner Decorations","Settee Back Decorations","Bridal Settee Decorations","Couple Seating Decorations","Wedding Throne Decorations","Decorative Stage Structures","Stage Dr"],
        keywords: [],
      },
      {
        name: "Table, Chair & Venue Decorations", slug: "mc008-table-chair-and-venue-decorations",
        services: [],
        keywords: [],
      },
      {
        name: "Balloon & Themed Decorations", slug: "mc008-balloon-and-themed-decorations",
        services: [],
        keywords: [],
      },
      {
        name: "Decorative Lighting & Special Decorations", slug: "mc008-decorative-lighting-and-special-decorations",
        services: [],
        keywords: [],
      },
      {
        name: "Decoration Items, Suppliers & Rentals", slug: "mc008-decoration-items-suppliers-and-rentals",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC009", name: "Food, Beverages & Bar Services", slug: "mc009-food-beverages-and-bar-services",
    groups: [
      {
        code: "FB001", name: "Wedding & Event Catering", slug: "mc009-wedding-and-event-catering",
        services: ["Full Wedding Catering Packages","Wedding Reception Catering","Homecoming Catering","Engagement Catering","Marriage Registration Catering","Pre-wedding Event Catering","Outdoor Catering","Indoor Catering","Hotel & Banquet Catering","Buffet Catering","Set Menu Catering","Plated Meal Catering","Breakfast Catering","Lunch Catering","Dinner Catering","High Tea Catering","Brunch Catering","Private Party Catering","Birthday Party Catering","Corporate Event Catering","Home-based Catering","Customized Menu Catering","Food Delivery Services","Food Tasting & Menu Consultation"],
        keywords: [],
      },
      {
        code: "FB002", name: "Traditional & Cultural Food Services", slug: "mc009-traditional-and-cultural-food-services",
        services: ["Traditional Sri Lankan Food","Kandyan Traditional Food","Low Country Traditional Food","Sri Lankan Rice & Curry","Traditional Wedding Food","Traditional Sweet Tables","Kiribath & Milk Rice","Traditional Kavili","Kavum","Kokis","Asmi","Aluwa","Mung Kavum","Athirasa","Aggala","Weli Thalapa","Traditional Breakfast Services","Traditional Food Packages","Indian Food Catering","North Indian Food Catering","South Indian Food Catering","Tamil Traditional Food","Muslim Traditional Food","Biryani Catering","Halal Food Catering","Hindu Wedding Food","Traditional Vegetarian Meals","Religious & Ceremonial Food Services"],
        keywords: [],
      },
      {
        code: "FB003", name: "Short Eats, Snacks & Bakery Products", slug: "mc009-short-eats-snacks-and-bakery-products",
        services: ["Short Eats","Finger Food","Canapés","Cocktail Snacks","Savoury Snacks","Sweet Snacks","Sandwiches","Mini Sandwiches","Rolls","Patties","Cutlets","Samosas","Pastries","Mini Pizzas","Mini Burgers","Mini Hot Dogs","Savoury Tarts","Bread & Buns","Croissants","Doughnuts","Muffins","Cookies & Biscuits","Bakery Products","Snack Boxes","Customized Food Boxes","High Tea Snacks","Homemade Short Eats","Bulk Short Eats Orders"],
        keywords: [],
      },
      {
        code: "FB004", name: "Desserts, Sweets & Dessert Tables", slug: "mc009-desserts-sweets-and-dessert-tables",
        services: ["Dessert Table Services","Dessert Buffet Services","Customized Dessert Tables","Sweet Tables","Candy Buffets","Ice Cream Services","Ice Cream Carts","Gelato Services","Puddings","Watalappan","Fruit Salads","Fruit Platters","Jelly Desserts","Mousse Desserts","Cheesecake Desserts","Brownies","Cupcakes","Macarons","Chocolate Products","Handmade Chocolates","Chocolate Fountains","Croquembouche","Mini Desserts","Dessert Cups","Dessert Jars","Customized Dessert Boxes","Traditional Sweet Products","Sugar-free Desserts","Vegan Desserts"],
        keywords: [],
      },
      {
        code: "FB005", name: "Beverages, Juice & Coffee Services", slug: "mc009-beverages-juice-and-coffee-services",
        services: ["Welcome Drink Services","Fresh Fruit Juice Services","Juice Bars","Mobile Juice Bars","Smoothie Services","Milkshake Services","Mocktail Services","Non-alcoholic Beverage Services","Tea Stations","Coffee Stations","Coffee Bars","Mobile Coffee Carts","Barista Services","Iced Coffee Services","Hot Chocolate Services","Herbal Drink Services","Traditional Sri Lankan Drinks","King Coconut Services","Coconut Water Services","Soft Drink Supply","Bottled Water Services","Customized Beverage Stations","Milk Fountains","Beverage Dispenser Services"],
        keywords: [],
      },
      {
        code: "FB006", name: "Bar Services & Alcoholic Beverages", slug: "mc009-bar-services-and-alcoholic-beverages",
        services: ["Wedding Bar Services","Event Bar Services","Mobile Bar Services","Cocktail Bar Services","Professional Bartender Services","Mixologist Services","Customized Cocktail Menus","Licensed Alcoholic Beverage Suppliers","Liquor Suppliers","Wine Supply","Champagne Supply","Beer Suppl"],
        keywords: [],
      },
      {
        name: "Specialty Food & Live Food Stations", slug: "mc009-specialty-food-and-live-food-stations",
        services: [],
        keywords: [],
      },
      {
        name: "Food, Beverage & Ingredient Suppliers", slug: "mc009-food-beverage-and-ingredient-suppliers",
        services: [],
        keywords: [],
      },
      {
        name: "Catering Equipment & Serving Services", slug: "mc009-catering-equipment-and-serving-services",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC010", name: "Wedding Cakes, Gifts & Favours", slug: "mc010-wedding-cakes-gifts-and-favours",
    groups: [
      {
        code: "CG001", name: "Wedding & Celebration Cakes", slug: "mc010-wedding-and-celebration-cakes",
        services: ["Wedding Cakes","Traditional Wedding Cakes","Modern Wedding Cakes","Customized Wedding Cakes","Tiered Wedding Cakes","Fondant Wedding Cakes","Buttercream Wedding Cakes","Floral Wedding Cakes","Minimalist Wedding Cakes","Dummy Wedding Cakes","Dummy Cake Rentals","Engagement Cakes","Homecoming Cakes","Marriage Registration Cakes","Bridal Shower Cakes","Bachelor Party Cakes","Anniversary Cakes","Birthday Cakes","Baby Shower Cakes","Gender Reveal Cakes","Corporate Event Cakes","Customized Celebration Cakes","Eggless Cakes","Vegan Cakes","Sugar-free Cakes","Cake Designing & Consultation","Cake Delivery & On-site Setup"],
        keywords: [],
      },
      {
        code: "CG002", name: "Wedding Cake Pieces & Cake Boxes", slug: "mc010-wedding-cake-pieces-and-cake-boxes",
        services: ["Traditional Wedding Cake Pieces","Sri Lankan Rich Cake","Fruit Cake Pieces","Love Cake Pieces","Customized Wedding Cake Pieces","Individually Wrapped Cake Pieces","Wedding Cake Piece Packages","Wedding Cake Cutting & Portioning","Wedding Cake Wrapping Services","Wedding Cake Boxes","Customized Wedding Cake Boxes","Personalized Cake Boxes","Printed Wedding Cake Boxes","Decorative Wedding Cake Boxes","Wedding Cake Pouches","Cake Wrapping Materials","Cake Box Manufacturing","Wholesale Cake Box Supply","Bulk Wedding Cake Piece Orders"],
        keywords: [],
      },
      {
        code: "CG003", name: "Cupcakes, Cookies & Edible Gifts", slug: "mc010-cupcakes-cookies-and-edible-gifts",
        services: ["Wedding Cupcakes","Customized Cupcakes","Mini Cupcakes","Cupcake Bouquets","Cupcake Gift Boxes","Customized Cookies","Personalized Cookies","Printed Cookies","Decorated Cookies","Cookie Gift Boxes","Wedding Chocolates","Handmade Chocolates","Customized Chocolates","Personalized Chocolate Bars","Chocolate Gift Boxes","Macarons","Brownie Gift Boxes","Mini Dessert Gift Boxes","Traditional Sweet Gift Boxes","Edible Wedding Favours","Candy Gift Packs","Honey Gift Jars","Jam Gift Jars","Tea Gift Packs","Coffee Gift Packs","Customized Edible Gift Packages"],
        keywords: [],
      },
      {
        code: "CG004", name: "Wedding Favours & Souvenirs", slug: "mc010-wedding-favours-and-souvenirs",
        services: ["Wedding Favours","Wedding Thank You Gifts","Wedding Guest Gifts","Wedding Return Gifts","Wedding Souvenirs","Wedding Keepsakes","Mini Gift Items","Customized Keychains","Decorative Magnets","Personalized Fridge Magnets","Scented Candles","Mini Candle Gifts","Handmade Soap Gifts","Mini Perfume Bottles","Mini Decorative Jars","Decorative Bottles","Seed Packets","Mini Potted Plants","Succulent Plant Gifts","Handmade Souvenirs","Wooden Souvenirs","Ceramic Souvenirs","Resin Souvenirs","Traditional Sri Lankan Souvenirs","Eco-friendly Wedding Favours","Bridesmaids' Thank You Gifts","Groomsmen Thank You Gifts","Customized Wedding Favour Packages"],
        keywords: [],
      },
      {
        code: "CG005", name: "Gift Shops & Gift Suppliers", slug: "mc010-gift-shops-and-gift-suppliers",
        services: ["General Gift Shops","Wedding Gifts","Engagement Gifts","Homecoming Gifts","Couple Gifts","Bride Gifts","Groom Gifts","Bridesmaids' Gifts","Groomsmen Gifts","Bridal Shower Gifts","Anniversary Gifts","Birthday Gifts","Valentine's Day Gifts","Romantic Gifts","Luxury Gifts","Household Gifts","Home Décor Gifts","Kitchenware Gifts","Photo Frames","Decorative Ornaments","Soft Toys & Teddy Bears","Perfume Gift Sets","Beauty Gift Sets","Fashion Gift Sets","Gift Vouchers","Corporate Gifts","Traditional Gifts","Handmade Gifts","Wholesale Gift Suppliers","Retail Gift Suppliers"],
        keywords: [],
      },
      {
        code: "CG006", name: "Customized & Personalized Gifts", slug: "mc010-customized-and-personalized-gifts",
        services: ["Personalized Wedding Gifts","Customized Couple Gifts","Customized Bride & Groom Gifts","Personalized M"],
        keywords: [],
      },
      {
        name: "Gift Hampers & Gift Arrangements", slug: "mc010-gift-hampers-and-gift-arrangements",
        services: [],
        keywords: [],
      },
      {
        name: "Gift Packaging & Wrapping Services", slug: "mc010-gift-packaging-and-wrapping-services",
        services: [],
        keywords: [],
      },
      {
        name: "Cake Making & Gift Item Suppliers", slug: "mc010-cake-making-and-gift-item-suppliers",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC011", name: "Invitations, Stationery & Printing Services", slug: "mc011-invitations-stationery-and-printing-services",
    groups: [
      {
        code: "IS001", name: "Wedding & Event Invitations", slug: "mc011-wedding-and-event-invitations",
        services: ["Wedding Invitation Cards","Homecoming Invitation Cards","Engagement Invitation Cards","Marriage Registration Invitations","Save the Date Cards","Wedding Announcement Cards","Bridal Shower Invitations","Bachelor Party Invitations","Bridesmaid Proposal Cards","Groomsmen Proposal Cards","Traditional Wedding Invitations","Kandyan Wedding Invitations","Western Wedding Invitations","Hindu Wedding Invitations","Muslim Wedding Invitations","Christian Wedding Invitations","Handmade Invitation Cards","Luxury Invitation Cards","Acrylic Invitations","Wooden Invitations","Scroll Invitations","Laser-cut Invitations","Foil Printed Invitations","Embossed Invitations","Boxed Wedding Invitations","Customized Invitation Cards","RSVP Cards","Location Map Cards","Accommodation Information Cards","Birthday & Anniversary Invitations","Corporate Event Invitations","Invitation Card Packages"],
        keywords: [],
      },
      {
        code: "IS002", name: "Digital Invitations & Wedding Websites", slug: "mc011-digital-invitations-and-wedding-websites",
        services: ["Digital Wedding Invitations","E-invitations","WhatsApp Invitations","Digital Save the Date Cards","Digital Engagement Invitations","Digital Homecoming Invitations","Video Invitations","Animated Invitations","Motion Graphic Invitations","Interactive Invitations","QR Code Invitations","Digital Invitation Links","Personalized Wedding Websites","Wedding Landing Pages","Online RSVP Systems","Digital Guest Registration Forms","Digital Guest Information Cards","Digital Location Maps","Digital Wedding Programs","Digital Seating Plans","Digital Thank You Cards","Digital Wedding Announcements","Customized Digital Event Invitations"],
        keywords: [],
      },
      {
        code: "IS003", name: "Wedding Planning & General Stationery", slug: "mc011-wedding-planning-and-general-stationery",
        services: ["Wedding Planner Books","Wedding Planning Diaries","Wedding Budget Books","Wedding Checklists","Wedding Organizers","Wedding Guest List Books","Wedding Vendor Record Books","Wedding Appointment Diaries","Wedding Expense Trackers","Wedding Schedule Planners","Wedding Timeline Planners","Wedding Planning Templates","Personalized Notebooks","Diaries & Journals","Calendars","Notepads","Memo Pads","Pens & Pencils","Files & Folders","Document Organizers","Document Holders","Receipt Books","Record Books","General Stationery Products","Customized Planning Stationery"],
        keywords: [],
      },
      {
        code: "IS004", name: "Wedding Ceremony & Reception Stationery", slug: "mc011-wedding-ceremony-and-reception-stationery",
        services: ["Wedding Ceremony Programs","Order of Service Booklets","Religious Ceremony Booklets","Wedding Vow Books","Wedding Vow Cards","Printed Ceremony Hand Fans","Wedding Schedule Cards","Wedding Itinerary Cards","Wedding Menu Cards","Reception Menu Cards","Bar Menu Cards","Beverage Menu Cards","Buffet Food Labels","Table Number Cards","Table Name Cards","Guest Place Cards","Escort Cards","Reserved Seating Cards","Guest Name Cards","Guest Registration Sheets","Wedding Activity Cards","Wedding Game Cards","Wedding Advice Cards","Wedding Speech Cards","Wedding Certificate Holders","Wedding Certificate Folders","Customized Reception Stationery","Complete Wedding Stationery Packages"],
        keywords: [],
      },
      {
        code: "IS005", name: "Signboards, Welcome Boards & Displays", slug: "mc011-signboards-welcome-boards-and-displays",
        services: ["Wedding Welcome Boards","Engagement Welcome Boards","Homecoming Welcome Boards","Bridal Shower Welcome Boards","Customized Welcome Signs","Wedding Direction Boards","Parking Signs","Guest Registration Signs","Seating Plan Boards"],
        keywords: [],
      },
      {
        name: "Guest Books, Memory Books & Thank You Cards", slug: "mc011-guest-books-memory-books-and-thank-you-cards",
        services: [],
        keywords: [],
      },
      {
        name: "Graphic Designing, Calligraphy & Printing Services", slug: "mc011-graphic-designing-calligraphy-and-printing-services",
        services: [],
        keywords: [],
      },
      {
        name: "Tags, Labels, Stickers & Printed Packaging", slug: "mc011-tags-labels-stickers-and-printed-packaging",
        services: [],
        keywords: [],
      },
      {
        name: "Stationery Shops, Paper & Material Suppliers", slug: "mc011-stationery-shops-paper-and-material-suppliers",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC012", name: "Dance, Music & Entertainment", slug: "mc012-dance-music-and-entertainment",
    groups: [
      {
        code: "DM001", name: "Dance Training & Choreography", slug: "mc012-dance-training-and-choreography",
        services: ["Wedding Dance Training","Wedding Dance Choreography","Couple Dance Training","First Dance Choreography","Wedding Entrance Dance Choreography","Surprise Dance Choreography","Bridal Dance Training","Groom Dance Training","Bridesmaids' Dance Training","Groomsmen Dance Training","Bridal Party Group Dance Training","Family Dance Choreography","Homecoming Dance Choreography","Engagement Dance Choreography","Pre-wedding Dance Choreography","Sangeet Dance Choreography","Traditional Dance Training","Kandyan Dance Training","Low Country Dance Training","Indian Dance Training","Bollywood Dance Training","Bharatanatyam Dance Training","Western Dance Training","Ballroom Dance Training","Latin Dance Training","Modern Dance Training","Contemporary Dance Training","Hip Hop Dance Training","Fusion Dance Choreography","Freestyle Dance Training","Children's Dance Classes","Private Dance Classes","Group Dance Classes","Online Dance Classes","Dance Academies & Schools","Dance Rehearsal Studio Rental","Customized Dance Training Packages","Dance Performance Music Coordination"],
        keywords: [],
      },
      {
        code: "DM002", name: "Dance Teams & Cultural Performances", slug: "mc012-dance-teams-and-cultural-performances",
        services: ["Wedding Dance Teams","Wedding Entrance Dance Teams","Reception Dance Performances","Homecoming Dance Teams","Engagement Dance Performances","Traditional Dance Teams","Kandyan Dance Teams","Low Country Dance Teams","Sabaragamuwa Dance Teams","Sri Lankan Cultural Dance Performances","Ves Dance Performances","Traditional Welcome Dance Performances","Traditional Drumming Groups","Kandyan Drummers","Geta Bera Performances","Yak Bera Performances","Dawul Performances","Thammattam Performances","Jayamangala Gatha Groups","Ashtaka Performances","Indian Dance Teams","Tamil Cultural Dance Teams","Bharatanatyam Performances","Bollywood Dance Teams","Dhol Drumming Groups","Western Dance Teams","Modern Dance Teams","Contemporary Dance Performances","Ballroom Dance Performances","Latin Dance Performances","Hip Hop Dance Teams","Fusion Dance Teams","Solo Dance Performers","Couple Dance Performers","Group Dance Performances","Surprise Dance Performances","Flash Mob Performances","Customized Cultural Performances","Traditional Welcome Performance Packages","Full Wedding Dance Performance Packages"],
        keywords: [],
      },
      {
        code: "DM003", name: "Live Bands, Singers & Musicians", slug: "mc012-live-bands-singers-and-musicians",
        services: ["Wedding Live Bands","Reception Live Bands","Homecoming Live Bands","Engagement Live Bands","Acoustic Bands","Classical Music Groups","Traditional Music Groups","Western Music Bands","Sinhala Music Bands","Tamil Music Bands","English Music Bands","Hindi Music Bands","Baila Music Bands","Jazz Bands","Pop Music Bands","Rock Music Bands","Fusion Music Bands","Solo Singers","Duet Singers","Vocal Groups","Choir Groups","A Cappella Groups","Wedding Ceremony Singers","Church Wedding Choirs","Instrumental Music Groups","Violinists","Saxophonists","Guitarists","Pianists","Keyboard Players","Flute Players","Harpists","Trumpet Players","Tabla Players","Percussionists","String Duos","String Trios","String Quartets","Live Background Music","Ambient Live Music","Romantic Live Music","Customized Wedding Song Performances","Live Music Entertainment Packages"],
        keywords: [],
      },
      {
        code: "DM004", name: "DJ & Recorded Music Services", slug: "mc012-dj-and-recorded-music-services",
        services: ["Wedding DJ Services","Reception DJ Services","Homecoming DJ Services","Engagement DJ Services","Bridal Shower DJ Services","Bachelor Party"],
        keywords: [],
      },
      {
        name: "Comperes, MCs & Event Hosts", slug: "mc012-comperes-mcs-and-event-hosts",
        services: [],
        keywords: [],
      },
      {
        name: "Special Entertainment & Performers", slug: "mc012-special-entertainment-and-performers",
        services: [],
        keywords: [],
      },
      {
        name: "Fireworks & Special Effects", slug: "mc012-fireworks-and-special-effects",
        services: [],
        keywords: [],
      },
      {
        name: "Sound, Lighting & Entertainment Equipment", slug: "mc012-sound-lighting-and-entertainment-equipment",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC013", name: "Transport, Travel & Vehicle Hire", slug: "mc013-transport-travel-and-vehicle-hire",
    groups: [
      {
        code: "TT001", name: "Wedding Cars & Bridal Transport", slug: "mc013-wedding-cars-and-bridal-transport",
        services: ["Wedding Car Hire","Bridal Car Hire","Groom Car Hire","Bride & Groom Transport","Luxury Wedding Cars","Premium Wedding Cars","Classic Wedding Cars","Vintage Wedding Cars","Limousine Hire","Convertible Wedding Cars","Sports Wedding Cars","Luxury SUV Wedding Transport","Wedding Jeep Hire","Traditional Wedding Vehicles","Homecoming Car Hire","Engagement Car Hire","Marriage Registration Transport","Wedding Entrance Vehicles","Wedding Going-away Cars","Bridal Party Car Hire","Wedding Car Convoys","Decorated Wedding Cars","Chauffeur-driven Wedding Cars","Wedding Day Transport Packages","Wedding & Homecoming Transport Packages","Customized Wedding Vehicle Packages"],
        keywords: [],
      },
      {
        code: "TT002", name: "Car Rental & Vehicle Hire", slug: "mc013-car-rental-and-vehicle-hire",
        services: ["Rent a Car Services","Self-drive Car Rental","Chauffeur-driven Car Rental","Economy Car Rental","Budget Car Rental","Compact Car Rental","Sedan Car Rental","Hatchback Car Rental","Luxury Car Rental","Premium Car Rental","Sports Car Rental","Convertible Car Rental","SUV Rental","Jeep Rental","Four-wheel Drive Vehicle Rental","Hybrid Car Rental","Electric Car Rental","Automatic Car Rental","Manual Car Rental","Motorcycle Rental","Scooter Rental","Self-drive Tuk Tuk Rental","Hourly Vehicle Hire","Daily Vehicle Rental","Weekly Vehicle Rental","Monthly Vehicle Rental","Long-term Vehicle Rental","Corporate Vehicle Rental","Customized Vehicle Hire Packages"],
        keywords: [],
      },
      {
        code: "TT003", name: "Vans, Buses & Group Transport", slug: "mc013-vans-buses-and-group-transport",
        services: ["Wedding Guest Transport","Wedding Family Transport","Bridal Party Transport","Bridesmaids' Transport","Groomsmen Transport","Wedding Crew Transport","Photography Crew Transport","Entertainment Crew Transport","Passenger Van Hire","Luxury Van Hire","Mini Van Hire","Mini Bus Hire","Passenger Bus Hire","Luxury Bus Hire","Luxury Coach Hire","Air-conditioned Bus Hire","Non-air-conditioned Bus Hire","Group Airport Transfers","Family Group Transport","Tourist Group Transport","Corporate Group Transport","Staff Transport Services","Wedding Shuttle Services","Hotel Shuttle Services","Inter-district Group Transport","Islandwide Group Transport","Customized Group Transport Packages"],
        keywords: [],
      },
      {
        code: "TT004", name: "Taxi, Airport Transfers & Chauffeur Services", slug: "mc013-taxi-airport-transfers-and-chauffeur-services",
        services: ["Taxi Services","Cab Services","Tuk Tuk Services","Private Taxi Services","Luxury Taxi Services","Local Taxi Services","Long-distance Taxi Services","Inter-district Taxi Services","Airport Taxi Services","Airport Pickup Services","Airport Drop-off Services","Airport Transfer Services","Hotel Transfer Services","Railway Station Transfer Services","VIP Transfer Services","Private Driver Services","Professional Chauffeur Services","Personal Driver Hire","Driver-only Services","Wedding Driver Services","Tourist Driver Services","Driver Guide Services","Hourly Driver Hire","Daily Driver Hire","One-way Transport Services","Round-trip Transport Services","Scheduled Pickup Services","On-demand Transport Services","Customized Passenger Transport Services"],
        keywords: [],
      },
      {
        code: "TT005", name: "Photoshoot & Specialty Vehicle Hire", slug: "mc013-photoshoot-and-specialty-vehicle-hire",
        services: ["Pre-wedding Photoshoot Vehicle Hire","Post-wedding Photoshoot Vehicle Hire","Wedding Photoshoot Car Hire","Concept Photoshoot Vehicles","Vintage Car Hire","Classic Car Hire","Luxury Photoshoot Car Hire","Sports Car Hire","Convertible Car Hire","Classic Motorcycle Hire","Vinta"],
        keywords: [],
      },
      {
        name: "Honeymoon Packages & Tour Services", slug: "mc013-honeymoon-packages-and-tour-services",
        services: [],
        keywords: [],
      },
      {
        name: "Travel Agents, Air Ticketing & Visa Assistance", slug: "mc013-travel-agents-air-ticketing-and-visa-assistance",
        services: [],
        keywords: [],
      },
      {
        name: "Goods Transport, Delivery & Logistics", slug: "mc013-goods-transport-delivery-and-logistics",
        services: [],
        keywords: [],
      },
      {
        name: "Parking, Valet & Vehicle Support Services", slug: "mc013-parking-valet-and-vehicle-support-services",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC014", name: "Wedding Planning & Coordination", slug: "mc014-wedding-planning-and-coordination",
    groups: [
      {
        code: "WP001", name: "Full Wedding Planning", slug: "mc014-full-wedding-planning",
        services: ["Full Wedding Planning Services","Complete Wedding Management","Wedding Planning Packages","All-inclusive Wedding Packages","Wedding Budget Planning","Wedding Venue Selection","Wedding Vendor Selection","Wedding Vendor Management","Wedding Quotation Management","Wedding Booking Coordination","Wedding Schedule Planning","Wedding Timeline Preparation","Wedding Ceremony Planning","Wedding Reception Planning","Wedding Entertainment Planning","Wedding Decoration Planning","Wedding Catering Coordination","Wedding Transport Planning","Wedding Accommodation Planning","Wedding Shopping Coordination","Wedding Rehearsal Planning","Wedding & Homecoming Planning","Multi-day Wedding Planning","Customized Wedding Planning","Luxury Wedding Planning","Budget Wedding Planning","Traditional Wedding Planning","Modern Wedding Planning","Small & Intimate Wedding Planning","Large-scale Wedding Planning","Complete Wedding Project Management"],
        keywords: [],
      },
      {
        code: "WP002", name: "Wedding Advice & Consultation", slug: "mc014-wedding-advice-and-consultation",
        services: ["Wedding Advisory Services","Wedding Consultation","Self-Wedding Planning Guidance","DIY Wedding Planning","Partial Wedding Planning","Wedding Preparation Guidance","Wedding Budget Consultation","Wedding Cost Estimation","Wedding Expense Planning","Wedding Budget Allocation","Wedding Venue Selection Assistance","Wedding Vendor Recommendations","Vendor Selection Assistance","Vendor Quotation Comparison","Vendor Package Comparison","Vendor Booking Guidance","Wedding Shopping Guidance","Wedding Checklist Preparation","Wedding Timeline Guidance","Wedding Schedule Preparation","Wedding Ceremony Guidance","Wedding Reception Guidance","Wedding Etiquette Consultation","Wedding Package Consultation","Wedding Planning Templates","Digital Wedding Planning Tools","Wedding Planning Applications","Wedding Planning Software","Cloud-based Wedding Planning Tools","Digital Wedding Budget Trackers","Digital Wedding Checklists","Online Wedding Planning Platforms","Online Wedding Consultation","Physical Wedding Consultation","Free Wedding Consultation","Paid Wedding Consultation","Customized Wedding Advisory Packages"],
        keywords: [],
      },
      {
        code: "WP003", name: "Wedding Day Coordination", slug: "mc014-wedding-day-coordination",
        services: ["Wedding Day Coordination","On-the-day Wedding Management","Wedding Day Timeline Management","Wedding Day Schedule Coordination","Wedding Vendor Coordination","Wedding Venue Coordination","Bridal Party Coordination","Groom Party Coordination","Wedding Family Coordination","Bridal Dressing Schedule Coordination","Groom Dressing Schedule Coordination","Wedding Photography Coordination","Wedding Videography Coordination","Wedding Ceremony Coordination","Poruwa Ceremony Coordination","Religious Ceremony Coordination","Marriage Registration Coordination","Wedding Reception Coordination","Wedding Entrance Coordination","Wedding Entertainment Coordination","First Dance Coordination","Cake Cutting Coordination","Wedding Catering Coordination","Wedding Decoration Coordination","Wedding Transport Coordination","Wedding Guest Arrival Coordination","Wedding Guest Departure Coordination","Wedding Going-away Coordination","Wedding Rehearsal Coordination","Wedding Setup Coordination","Wedding Dismantling Coordination","Wedding Day Emergency Coordination","Multi-day Wedding Coordination","On-site Wedding Management"],
        keywords: [],
      },
      {
        code: "WP004", name: "Wedding Concept & Theme Planning", slug: "mc014-wedding-concept-and-theme-planning",
        services: ["Wedding Concept Development","Wedding Theme Planning","Wedding Designs"],
        keywords: [],
      },
      {
        name: "Guest & Hospitality Management", slug: "mc014-guest-and-hospitality-management",
        services: [],
        keywords: [],
      },
      {
        name: "Destination & Overseas Wedding Planning", slug: "mc014-destination-and-overseas-wedding-planning",
        services: [],
        keywords: [],
      },
      {
        name: "Event Planning & Coordination", slug: "mc014-event-planning-and-coordination",
        services: [],
        keywords: [],
      },
      {
        name: "Wedding Assistants & Personal Support", slug: "mc014-wedding-assistants-and-personal-support",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC015", name: "Traditional, Religious & Legal Services", slug: "mc015-traditional-religious-and-legal-services",
    groups: [
      {
        code: "TR001", name: "Nekath & Astrology Services", slug: "mc015-nekath-and-astrology-services",
        services: ["Wedding Nekath Services","Nekath Preparation","Wedding Date Selection","Wedding Time Selection","Horoscope Reading","Horoscope Matching","Horoscope Preparation","Porondam Matching","Marriage Compatibility Consultation","Birth Chart Reading","Birth Chart Preparation","Engagement Nekath","Marriage Registration Nekath","Bridal Dressing Nekath","Groom Dressing Nekath","Wedding Departure Nekath","Wedding Arrival Nekath","Poruwa Nekath","Wedding Ceremony Nekath","Oil Lamp Lighting Nekath","Wedding Meal Nekath","Going-away Nekath","Homecoming Nekath","House Entry Nekath","Traditional Astrological Consultation","Vedic Astrology","Sinhala Astrology","Tamil Astrology","Indian Astrology","Numerology Consultation","Online Astrology Consultation","Physical Astrology Consultation","Complete Wedding Nekath Packages"],
        keywords: [],
      },
      {
        code: "TR002", name: "Poruwa & Traditional Ceremonies", slug: "mc015-poruwa-and-traditional-ceremonies",
        services: ["Poruwa Ceremony Services","Poruwa Ceremony Officiants","Ashtaka Services","Ashtaka Recitation","Poruwa Ritual Guidance","Traditional Wedding Ceremony Services","Sinhala Traditional Wedding Ceremonies","Kandyan Wedding Ceremonies","Low Country Wedding Ceremonies","Sabaragamuwa Traditional Ceremonies","Tamil Traditional Wedding Ceremonies","Indian Traditional Wedding Ceremonies","Traditional Engagement Ceremonies","Traditional Homecoming Ceremonies","Oil Lamp Lighting Ceremonies","Coconut Breaking Rituals","Traditional Gift Exchange Rituals","Traditional Family Blessing Ceremonies","Traditional Bride Welcome Ceremonies","Traditional Groom Welcome Ceremonies","Wedding Ritual Consultation","Wedding Ritual Preparation","Wedding Ceremony Rehearsals","Traditional Ceremony Coordination","Customized Traditional Wedding Ceremonies","Complete Traditional Ceremony Packages"],
        keywords: [],
      },
      {
        code: "TR003", name: "Religious Ceremony Services", slug: "mc015-religious-ceremony-services",
        services: ["Buddhist Wedding Blessings","Buddhist Religious Ceremony Services","Buddhist Chanting Services","Pirith Chanting","Buddhist Blessing Ceremonies","Bodhi Puja Services","Hindu Wedding Ceremonies","Hindu Priest Services","Hindu Puja Services","Hindu Marriage Rituals","Tamil Hindu Wedding Ceremonies","Hindu Mandap Ceremony Services","Thali Ceremony Services","Christian Wedding Ceremonies","Catholic Wedding Ceremonies","Church Wedding Services","Wedding Mass Services","Christian Wedding Blessings","Priest-led Wedding Ceremonies","Pastor-led Wedding Ceremonies","Christian Marriage Preparation","Muslim Wedding Ceremonies","Nikah Ceremony Services","Imam-led Wedding Services","Islamic Marriage Guidance","Islamic Wedding Blessings","Religious Engagement Ceremonies","Religious Homecoming Ceremonies","Religious Blessing Services","Interfaith Ceremony Guidance","Multicultural Wedding Ceremonies","Religious Ceremony Consultation","Religious Ceremony Coordination"],
        keywords: [],
      },
      {
        code: "TR004", name: "Traditional Performers & Ritual Groups", slug: "mc015-traditional-performers-and-ritual-groups",
        services: ["Jayamangala Gatha Services","Jayamangala Gatha Groups","Traditional Wedding Chanting Groups","Ashtaka Performers","Magul Bera Services","Traditional Drumming Groups","Kandyan Drummers","Geta Bera Performers","Yak Bera Performers","Dawul Performers","Thammattam Performers","Traditional Hewisi Groups","Traditional Horanewa Performers","Kandyan Dance Groups","Ves Dance Groups","Low Country Dance Groups","Sabaragamuwa Dance Groups","Traditional Wedding Welcome Groups","Traditional Wedding Processions","Traditional Bridal E"],
        keywords: [],
      },
      {
        name: "Marriage Registration & Legal Services", slug: "mc015-marriage-registration-and-legal-services",
        services: [],
        keywords: [],
      },
      {
        name: "Traditional & Religious Supplies", slug: "mc015-traditional-and-religious-supplies",
        services: [],
        keywords: [],
      },
      {
        name: "Translation & Document Services", slug: "mc015-translation-and-document-services",
        services: [],
        keywords: [],
      },
      {
        name: "Marriage Counselling & Guidance", slug: "mc015-marriage-counselling-and-guidance",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC016", name: "Equipment & Event Support", slug: "mc016-equipment-and-event-support",
    groups: [
      {
        code: "EQ001", name: "Tents & Temporary Structures", slug: "mc016-tents-and-temporary-structures",
        services: ["Wedding Tent Rentals","Event Tent Rentals","Marquee Rentals","Canopy Rentals","Gazebo Rentals","Temporary Wedding Halls","Temporary Event Halls","Traditional Wedding Maduwa Services","Outdoor Event Shelters","Waterproof Tents","Transparent Tents","Clear Roof Tents","Luxury Wedding Tents","Garden Wedding Tents","Beach Wedding Tents","Pagoda Tents","Stretch Tents","Frame Tents","Large-capacity Event Tents","Temporary Changing Rooms","Temporary Dressing Rooms","Temporary Catering Shelters","Temporary Storage Structures","Tent Sidewalls & Covers","Rain Protection Structures","Sun Protection Structures","Tent Flooring","Tent Manufacturing","Tent Sales","Tent Installation & Removal","Customized Temporary Structures"],
        keywords: [],
      },
      {
        code: "EQ002", name: "Furniture & Equipment Hire", slug: "mc016-furniture-and-equipment-hire",
        services: ["Wedding Furniture Rentals","Event Furniture Rentals","Wedding Chair Rentals","Plastic Chair Rentals","Banquet Chair Rentals","Tiffany Chair Rentals","Chiavari Chair Rentals","Folding Chair Rentals","Wooden Chair Rentals","Luxury Chair Rentals","Lounge Chair Rentals","Sofa Rentals","Settee Rentals","Bridal Settee Rentals","Bench Rentals","Stool Rentals","Bean Bag Rentals","Wedding Table Rentals","Round Table Rentals","Rectangular Table Rentals","Banquet Table Rentals","Buffet Table Rentals","Cocktail Table Rentals","Cake Table Rentals","Registration Table Rentals","Dressing Table Rentals","Coffee Table Rentals","Outdoor Furniture Rentals","Garden Furniture Rentals","Furniture Sales","Customized Event Furniture","Furniture Manufacturing","Tablecloth Rentals","Chair Cover Rentals","Table Linen Rentals","Cushion Rentals","Carpet Rentals","Standing Fan Rentals","Industrial Fan Rentals","Mist Fan Rentals","Air Cooler Rentals","Portable Air Conditioner Rentals","Mirror Rentals","Clothes Rack Rentals","Garment Steamer Rentals","Furniture Delivery & Setup"],
        keywords: [],
      },
      {
        code: "EQ003", name: "Stage & Event Structures", slug: "mc016-stage-and-event-structures",
        services: ["Wedding Stage Rentals","Event Stage Rentals","Portable Stage Rentals","Customized Stage Construction","Stage Platform Rentals","Stage Extension Services","Stage Stair Rentals","Dance Floor Rentals","LED Dance Floor Rentals","Wooden Dance Floor Rentals","Temporary Flooring","Outdoor Event Flooring","Carpet Flooring","Red Carpet Rentals","Wedding Aisle Structures","Wedding Walkway Structures","Wedding Entrance Structures","Wedding Arch Structures","Backdrop Frame Rentals","Settee Backdrop Structures","Poruwa Structure Rentals","Mandap Structure Rentals","Truss Structure Rentals","Lighting Truss Rentals","LED Screen Support Structures","Exhibition Structures","Display Stands","Podium Rentals","Lectern Rentals","Riser Platform Rentals","Temporary Barrier Rentals","Event Partition Rentals","Stage Safety Railings","Stage Manufacturing","Stage Installation & Removal","Temporary Structure Installation","Customized Event Structures"],
        keywords: [],
      },
      {
        code: "EQ004", name: "Sound, Lighting & AV Equipment", slug: "mc016-sound-lighting-and-av-equipment",
        services: ["Wedding Sound System Rentals","Event Sound System Rentals","PA System Rentals","Speaker Rentals","Subwoofer Rentals","Amplifier Rentals","Microphone Rentals","Wireless Microphone Rentals","Lapel Microphone Rentals","Audio Mixer Rentals","DJ Equipment Rentals","DJ Console Rentals","DJ Booth Rentals","Karaoke Equipment Rentals","Musical Instrument Rentals","Stage Lighting Rentals","LED Lighting Rentals"],
        keywords: [],
      },
      {
        name: "Power & Electrical Services", slug: "mc016-power-and-electrical-services",
        services: [],
        keywords: [],
      },
      {
        name: "Catering & Serving Equipment", slug: "mc016-catering-and-serving-equipment",
        services: [],
        keywords: [],
      },
      {
        name: "Event Staff & Support Services", slug: "mc016-event-staff-and-support-services",
        services: [],
        keywords: [],
      },
      {
        name: "Security, Safety & Emergency Services", slug: "mc016-security-safety-and-emergency-services",
        services: [],
        keywords: [],
      },
      {
        name: "Cleaning & Sanitation Services", slug: "mc016-cleaning-and-sanitation-services",
        services: [],
        keywords: [],
      },
      {
        name: "Other Wedding Equipment", slug: "mc016-other-wedding-equipment",
        services: [],
        keywords: [],
      },
    ],
  },
  {
    id: "MC017", name: "Other Wedding & Lifestyle Services", slug: "mc017-other-wedding-and-lifestyle-services",
    groups: [
      {
        code: "LS001", name: "Banking & Financial Services", slug: "mc017-banking-and-financial-services",
        services: ["Banks", "Licensed Finance Companies", "Wedding Loans", "Personal Loans", "Housing Loans", "Home Construction Loans", "Home Renovation Loans", "Furniture Financing", "Home Appliance Financing", "Vehicle Financing", "Vehicle Leasing", "Gold Loans", "Pawning Services", "Credit Card Services", "Instalment Payment Facilities", "Savings Accounts", "Joint Bank Accounts", "Fixed Deposits", "Couple Savings Plans", "Newlywed Savings Plans", "Wedding Savings Plans", "Financial Planning Services", "Personal Financial Consultation", "Family Budget Planning", "Wedding Budget Consultation", "Household Budget Planning", "Investment Consultation", "Debt Management Consultation", "Foreign Currency Exchange Services", "International Money Transfer Services", "Online Banking Services", "Digital Financial Services"],
        keywords: ["Personal Loans"],
      },
      {
        code: "LS002", name: "Insurance Services", slug: "mc017-insurance-services",
        services: ["Insurance Companies", "Insurance Agents", "Insurance Brokers", "Wedding Insurance, Where Available", "Event Insurance", "Event Cancellation Insurance", "Event Liability Insurance", "Wedding Equipment Insurance", "Jewellery Insurance", "Personal Accident Insurance", "Life Insurance", "Couple Insurance Plans", "Family Insurance Plans", "Health Insurance", "Medical Insurance", "Travel Insurance", "Honeymoon Travel Insurance", "International Travel Insurance", "Vehicle Insurance", "Home Insurance", "Property Insurance", "Household Contents Insurance", "Insurance Consultation", "Insurance Policy Comparison", "Insurance Application Assistance", "Insurance Claim Assistance", "Customized Insurance Packages"],
        keywords: [],
      },
      {
        code: "LS003", name: "Health, Fitness & Wellness", slug: "mc017-health-fitness-and-wellness",
        services: ["Gyms", "Fitness Centres", "Fitness Studios", "Personal Trainers", "Online Personal Trainers", "Bridal Fitness Programmes", "Groom Fitness Programmes", "Couple Fitness Programmes", "Pre-wedding Fitness Programmes", "Weight Management Programmes", "Strength Training", "Cardio Training", "Aerobics Classes", "Yoga Classes", "Pilates Classes", "Zumba Classes", "Group Fitness Classes", "Home Fitness Training", "Online Fitness Training", "Nutrition Consultation", "Dietitian Services", "Healthy Meal Planning", "Personalized Nutrition Programmes", "Wellness Consultation", "Wellness Centres", "Meditation Classes", "Stress Management Services", "Relaxation Programmes", "Ayurvedic Wellness Services", "Wellness Retreats", "Dental Clinics", "Dental Consultation", "Teeth Cleaning", "Teeth Whitening", "Cosmetic Dentistry", "Orthodontic Consultation", "Dental Alignment Services", "Dermatology Consultation", "Skin Health Consultation", "Hair & Scalp Health Consultation", "Medical Aesthetic Consultation", "Pre-marital Health Consultation", "Pre-marital Health Screening", "General Health Screening", "Medical Laboratory Services", "Mental Health Consultation", "Psychological Support Services", "Couple Wellness Packages", "Pre-wedding Wellness Packages"],
        keywords: [],
      },
      {
        code: "LS004", name: "Home Furniture & Furnishings", slug: "mc017-home-furniture-and-furnishings",
        services: ["Furniture Shops", "Furniture Showrooms", "Furniture Manufacturers", "Furniture Suppliers", "Customized Furniture", "Ready-made Furniture"],
        keywords: [],
      },
      { name: "Home Appliances & Household Items", slug: "mc017-home-appliances-and-household-items", services: [], keywords: [] },
      { name: "Housing & Property Services", slug: "mc017-housing-and-property-services", services: [], keywords: [] },
      { name: "Home & Personal Support Services", slug: "mc017-home-and-personal-support-services", services: [], keywords: [] },
      { name: "Marriage & Family Support", slug: "mc017-marriage-and-family-support", services: [], keywords: [] },
      { name: "Other Wedding & Lifestyle Services", slug: "mc017-other-wedding-and-lifestyle-services-general", services: [], keywords: [] },
      { name: "Dowry & Newlywed Essentials", slug: "mc017-dowry-and-newlywed-essentials", services: [], keywords: [] },
    ],
  },
];
