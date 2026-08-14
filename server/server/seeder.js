const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Entrepreneur = require('./models/Entrepreneur');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');
const ServiceRequest = require('./models/ServiceRequest');
const Review = require('./models/Review');
const Notification = require('./models/Notification');
const { resolveCityCoordinates } = require('./utils/cityCoordinates');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    console.log(`MongoDB Connected for Seeder: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  await connectDB();

  try {
    await User.deleteMany();
    await Entrepreneur.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    await ServiceRequest.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Old data cleared.');

    // NOTE: Do NOT pre-hash this password. User.create() triggers the
    // Mongoose pre('save') hook on the User model, which hashes the
    // password itself. Passing an already-hashed value here would cause
    // it to be hashed a second time, corrupting it and locking every
    // seeded account out.
    const demoPassword = 'HunarHub@123';

    // 1. Create Admin
    await User.create({
      fullName: 'Vikramaditya Rao (Admin)',
      email: 'admin@hunarhub.com',
      phone: '9876543210',
      password: demoPassword,
      role: 'Admin',
      isApproved: true
    });

    // 2. Create 12 Categories
    const categoryData = [
      { name: 'Leather', description: 'Handcrafted leather shoes, Kolhapuri sandals, wallets & belts' },
      { name: 'Pottery', description: 'Terracotta diyas, glazed stoneware, planters & clay tableware' },
      { name: 'Tailoring', description: 'Custom bridal stitching, ethnic alterations, Chikankari & suits' },
      { name: 'Handicrafts', description: 'Folk art artifacts, traditional home decor, wall hanging crafts' },
      { name: 'Furniture', description: 'Carved wooden jhula, bespoke dining chairs & teak cabinets' },
      { name: 'Painting', description: 'Madhubani, Warli, Pichwai canvas scrolls & custom oil portraits' },
      { name: 'Jewellery', description: 'Oxidized silver tribal earrings, Meenakari chokers & bangles' },
      { name: 'Bamboo', description: 'Eco-friendly bamboo lamps, woven baskets, mats & utility stands' },
      { name: 'Handloom', description: 'Kanjeevaram silk sarees, Banarasi brocades & handspun dupattas' },
      { name: 'Clay', description: 'Clay idols, artistic sculptures, decorative wind chimes & bells' },
      { name: 'Wood', description: 'Intricate wood carvings, wooden spice boxes & folk toys' },
      { name: 'Textiles', description: 'Hand-block printed bedsheets, Ikat fabrics & organic weaves' }
    ];

    const createdCategories = await Category.insertMany(categoryData);
    const catMap = {};
    createdCategories.forEach(c => { catMap[c.name] = c._id; });

    // 3. Create 24 Indian Entrepreneurs (Diverse genders, ages 20-60, distinct faces, regions, accents)
    const entrepreneursList = [
      {
        name: 'Ramesh Kumar', gender: 'male', profession: 'Cobbler', business: 'Ramesh Traditional Leather & Footwear',
        cat: 'Leather', cityState: 'Agra, UP', exp: '18 Years', age: 48, rating: 4.9, reviews: 64, startPrice: 199, accent: 'amber',
        img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
        skills: ['Leather Repair', 'Shoe Stitching', 'Sole Resoling', 'Custom Chappals'],
        bio: 'Generational master cobbler in Agra creating bespoke leather shoes and durable repairs with authentic craftsmanship.',
        langs: ['Hindi', 'English', 'Braj'], response: 'Within 1 hour', areas: ['Agra Cantt', 'Sanjay Place', 'Civil Lines']
      },
      {
        name: 'Priya Sharma', gender: 'female', profession: 'Tailor', business: 'Priya Bespoke Bridal Studio',
        cat: 'Tailoring', cityState: 'Jaipur, Rajasthan', exp: '14 Years', age: 35, rating: 4.9, reviews: 88, startPrice: 350, accent: 'rose',
        img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=80',
        skills: ['Custom Tailoring', 'Embroidery', 'Zardosi Work', 'Blouse Alteration'],
        bio: 'Award-winning Rajasthani fashion designer specializing in bridal wear, intricate embroidery, and perfect custom fittings.',
        langs: ['Hindi', 'English', 'Marwari'], response: 'Within 30 mins', areas: ['Malviya Nagar', 'Vaishali Nagar', 'C-Scheme']
      },
      {
        name: 'Mohan Prajapati', gender: 'male', profession: 'Potter', business: 'Prajapati Khurja Ceramics & Terracotta',
        cat: 'Pottery', cityState: 'Khurja, UP', exp: '25 Years', age: 54, rating: 4.8, reviews: 112, startPrice: 149, accent: 'emerald',
        img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
        skills: ['Clay Pottery', 'Wheel Throwing', 'Glaze Firing', 'Terracotta Diyas'],
        bio: 'Master ceramic artist from the pottery town of Khurja crafting heat-resistant cookware and glazed planters.',
        langs: ['Hindi'], response: 'Within 2 hours', areas: ['Khurja City', 'Bulandshahr', 'Aligarh']
      },
      {
        name: 'Sunita Devi', gender: 'female', profession: 'Handicraft Artisan', business: 'Kutch Kutumb Handicrafts & Mirror Work',
        cat: 'Handicrafts', cityState: 'Kutch, Gujarat', exp: '20 Years', age: 45, rating: 5.0, reviews: 95, startPrice: 299, accent: 'indigo',
        img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=500&auto=format&fit=crop&q=80',
        skills: ['Lippan Art', 'Mirror Embroidery', 'Wall Hangings', 'Patchwork'],
        bio: 'Preserving vibrant Kutchi folk traditions through exquisite handmade mirror tapestries and clay relief decor.',
        langs: ['Gujarati', 'Hindi', 'Kutchi'], response: 'Within 1 hour', areas: ['Bhuj', 'Anjar', 'Mandvi']
      },
      {
        name: 'Vikram Singh', gender: 'male', profession: 'Carpenter', business: 'Saharanpur Royal Wood Carvers',
        cat: 'Furniture', cityState: 'Saharanpur, UP', exp: '22 Years', age: 50, rating: 4.8, reviews: 76, startPrice: 799, accent: 'teal',
        img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=500&auto=format&fit=crop&q=80',
        skills: ['Wood Carving', 'Furniture Repair', 'Teak Polish', 'Jharokha Frames'],
        bio: 'Senior wood sculptor designing ornamental rosewood doors, swings, and restoring vintage teak furniture.',
        langs: ['Hindi', 'Punjabi'], response: 'Within 2 hours', areas: ['Saharanpur City', 'Dehradun', 'Roorkee']
      },
      {
        name: 'Lata Verma', gender: 'female', profession: 'Basket Weaver', business: 'Varanasi Holy Ganga Cane Craft',
        cat: 'Bamboo', cityState: 'Varanasi, UP', exp: '16 Years', age: 39, rating: 4.7, reviews: 52, startPrice: 120, accent: 'amber',
        img: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=500&auto=format&fit=crop&q=80',
        skills: ['Basket Weaving', 'Bamboo Craft', 'Cane Utility', 'Eco Packaging'],
        bio: 'Creating sustainable, organic cane laundry baskets, fruit trays, and lampshades along the ghats of Varanasi.',
        langs: ['Hindi', 'Bhojpuri'], response: 'Within 1 hour', areas: ['Lanka', 'Assi Ghat', 'Godowlia']
      },
      {
        name: 'Anita Joshi', gender: 'female', profession: 'Jewellery Maker', business: 'Nizami Pearl & Oxidized Jewels',
        cat: 'Jewellery', cityState: 'Hyderabad, Telangana', exp: '11 Years', age: 31, rating: 4.9, reviews: 83, startPrice: 249, accent: 'violet',
        img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
        skills: ['Jewellery Design', 'Bead Work', 'Oxidized Silver', 'Pearl Stranding'],
        bio: 'Artisanal jewelry studio blending royal Hyderabadi pearl aesthetics with modern oxidized silver tribal bangles.',
        langs: ['Telugu', 'Hindi', 'English'], response: 'Within 30 mins', areas: ['Banjara Hills', 'Jubilee Hills', 'Gachibowli']
      },
      {
        name: 'Rahul Patel', gender: 'male', profession: 'Painter', business: 'Ahmedabad Heritage Canvas Studio',
        cat: 'Painting', cityState: 'Ahmedabad, Gujarat', exp: '12 Years', age: 33, rating: 4.8, reviews: 49, startPrice: 499, accent: 'blue',
        img: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=500&auto=format&fit=crop&q=80',
        skills: ['Painting', 'Pichwai Art', 'Wall Murals', 'Oil Portraits'],
        bio: 'Contemporary folk painter creating bespoke Pichwai lotus backdrops and custom family portrait canvas scrolls.',
        langs: ['Gujarati', 'Hindi', 'English'], response: 'Within 1 hour', areas: ['Satellite', 'Navrangpura', 'Vastrapur']
      },
      {
        name: 'Suresh Naik', gender: 'male', profession: 'Bamboo Artisan', business: 'Assam Green Bamboo Innovations',
        cat: 'Bamboo', cityState: 'Guwahati, Assam', exp: '19 Years', age: 46, rating: 4.9, reviews: 67, startPrice: 180, accent: 'emerald',
        img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&auto=format&fit=crop&q=80',
        skills: ['Bamboo Craft', 'Woven Stools', 'Lamp Shades', 'Cane Furniture'],
        bio: 'Harvesting premium Assam bamboo to craft lightweight, eco-friendly chairs, blinds, and kitchen utility stands.',
        langs: ['Assamese', 'Hindi', 'Bengali'], response: 'Within 2 hours', areas: ['Dispur', 'Paltan Bazaar', 'Fancy Bazaar']
      },
      {
        name: 'Kavita Rao', gender: 'female', profession: 'Embroidery Artist', business: 'Awadh Chikankari & Zardosi House',
        cat: 'Tailoring', cityState: 'Lucknow, UP', exp: '15 Years', age: 37, rating: 5.0, reviews: 104, startPrice: 399, accent: 'rose',
        img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
        skills: ['Embroidery', 'Chikankari', 'Hand Stitching', 'Mukesh Work'],
        bio: 'Keeping the centuries-old royal Lakhnavi shadow needlework alive on pure muslin, organza, and silk kurtas.',
        langs: ['Hindi', 'Urdu'], response: 'Within 30 mins', areas: ['Hazratganj', 'Gomti Nagar', 'Aliganj']
      },
      {
        name: 'Imran Khan', gender: 'male', profession: 'Leather Craftsman', business: 'Kanpur Premier Leather Studio',
        cat: 'Leather', cityState: 'Kanpur, UP', exp: '17 Years', age: 42, rating: 4.7, reviews: 58, startPrice: 299, accent: 'amber',
        img: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=500&auto=format&fit=crop&q=80',
        skills: ['Leather Repair', 'Handmade Wallets', 'Briefcases', 'Leather Dyeing'],
        bio: 'Kanpur leather craftsman specialized in hand-stitched buffalo leather duffel bags, belts, and bespoke jackets.',
        langs: ['Hindi', 'Urdu', 'English'], response: 'Within 1 hour', areas: ['Civil Lines', 'Swaroop Nagar', 'Kakadeo']
      },
      {
        name: 'Lakshmi Iyer', gender: 'female', profession: 'Handloom Weaver', business: 'Kanchi Pure Silk Weavers Guild',
        cat: 'Handloom', cityState: 'Kanchipuram, TN', exp: '28 Years', age: 56, rating: 5.0, reviews: 142, startPrice: 1499, accent: 'indigo',
        img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=500&auto=format&fit=crop&q=80',
        skills: ['Handloom Weaving', 'Zari Brocade', 'Silk Sarees', 'Warp Dyeing'],
        bio: 'Master weaver weaving pure mulberry silk sarees with authentic pure gold and silver zari border motifs.',
        langs: ['Tamil', 'English'], response: 'Within 2 hours', areas: ['Kanchipuram Town', 'Chennai South']
      },
      {
        name: 'Deepak Das', gender: 'male', profession: 'Terracotta Artist', business: 'Bengal Terracotta & Sculptures',
        cat: 'Pottery', cityState: 'Kolkata, WB', exp: '14 Years', age: 38, rating: 4.8, reviews: 71, startPrice: 199, accent: 'teal',
        img: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=500&auto=format&fit=crop&q=80',
        skills: ['Terracotta', 'Clay Pottery', 'Bankura Horses', 'Idol Sculpting'],
        bio: 'Famous Kumartuli clay sculptor crafting iconic Bankura horses, terracotta wall relief tiles, and garden urns.',
        langs: ['Bengali', 'Hindi', 'English'], response: 'Within 1 hour', areas: ['Salt Lake', 'New Town', 'Ballygunge']
      },
      {
        name: 'Neha Bansal', gender: 'female', profession: 'Ceramic Artist', business: 'Delhi Glazed Studio & Workshops',
        cat: 'Clay', cityState: 'New Delhi', exp: '9 Years', age: 28, rating: 4.9, reviews: 63, startPrice: 349, accent: 'violet',
        img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
        skills: ['Clay Pottery', 'Glazed Tableware', 'Ceramic Mug Design', 'Pottery Classes'],
        bio: 'Modern ceramic designer crafting pastel stoneware dinner sets, matcha bowls, and hosting weekend clay workshops.',
        langs: ['Hindi', 'English'], response: 'Within 30 mins', areas: ['Hauz Khas', 'Saket', 'Vasant Kunj']
      },
      {
        name: 'Arjun Mehta', gender: 'male', profession: 'Wood Sculptor', business: 'Mewar Heritage Woodcrafts',
        cat: 'Wood', cityState: 'Udaipur, Rajasthan', exp: '21 Years', age: 49, rating: 4.9, reviews: 89, startPrice: 650, accent: 'amber',
        img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=500&auto=format&fit=crop&q=80',
        skills: ['Wood Carving', 'Furniture Repair', 'Palace Panels', 'Hand Carved Boxes'],
        bio: 'Artisan carving intricate royal peacock panels, spice boxes, and restoring antique Haveli wooden doors.',
        langs: ['Hindi', 'Mewari', 'English'], response: 'Within 1 hour', areas: ['Fatehsagar', 'City Palace Road', 'Sukhadia Circle']
      },
      {
        name: 'Savitri Bai', gender: 'female', profession: 'Clay Idol Maker', business: 'Peshwai Terracotta & Idol Art',
        cat: 'Clay', cityState: 'Pune, Maharashtra', exp: '24 Years', age: 53, rating: 4.8, reviews: 78, startPrice: 250, accent: 'rose',
        img: 'https://images.unsplash.com/photo-1548142813-c348350df52b?w=500&auto=format&fit=crop&q=80',
        skills: ['Clay Pottery', 'Eco Ganesha Idols', 'Terracotta Bells', 'Hand Moulding'],
        bio: 'Pioneering eco-friendly shadu clay idols, temple wind chimes, and traditional Marathi folk sculpture.',
        langs: ['Marathi', 'Hindi'], response: 'Within 2 hours', areas: ['Kothrud', 'Deccan', 'Shivajinagar']
      },
      {
        name: 'Manoj Yadav', gender: 'male', profession: 'Metal Artisan', business: 'Moradabad Peetal Brass Artworks',
        cat: 'Handicrafts', cityState: 'Moradabad, UP', exp: '20 Years', age: 45, rating: 4.9, reviews: 92, startPrice: 399, accent: 'emerald',
        img: '/images/entrepreneurs/ent-17.jpg',
        skills: ['Metal Craft', 'Brass Casting', 'Etching', 'Antique Polishing'],
        bio: 'Master brasssmith from India Brass City creating engraved trays, hanging lamps, and golden temple bells.',
        langs: ['Hindi', 'Urdu'], response: 'Within 1 hour', areas: ['Civil Lines Moradabad', 'Rampur Road']
      },
      {
        name: 'Rekha Kumari', gender: 'female', profession: 'Textile Weaver', business: 'Bhagalpur Tussar Silk Handlooms',
        cat: 'Textiles', cityState: 'Bhagalpur, Bihar', exp: '13 Years', age: 34, rating: 4.7, reviews: 45, startPrice: 599, accent: 'indigo',
        img: '/images/entrepreneurs/ent-18.jpg',
        skills: ['Handloom Weaving', 'Tussar Silk', 'Block Printing', 'Natural Dyeing'],
        bio: 'Weaving raw Ahimsa Tussar silk sarees and organic linen stoles using natural indigo and madder root dyes.',
        langs: ['Hindi', 'Angika'], response: 'Within 1 hour', areas: ['Nathnagar', 'Khachariyawas', 'Barari']
      },
      {
        name: 'Hari Prasad', gender: 'male', profession: 'Brass Artisan', business: 'Aligarh Heritage Metal & Hardware Works',
        cat: 'Handicrafts', cityState: 'Aligarh, UP', exp: '26 Years', age: 58, rating: 4.8, reviews: 81, startPrice: 299, accent: 'blue',
        img: '/images/entrepreneurs/ent-19.jpg',
        skills: ['Metal Craft', 'Antique Locks', 'Brass Carving', 'Restoration'],
        bio: 'Makers of famous handcrafted heavy brass padlocks, door handles, and intricate mythological figurines.',
        langs: ['Hindi'], response: 'Within 2 hours', areas: ['Railway Road', 'Ramghat Road']
      },
      {
        name: 'Farzana Begum', gender: 'female', profession: 'Handmade Bags Specialist', business: 'Kashmir Aari & Crewel Craft Studio',
        cat: 'Textiles', cityState: 'Srinagar, J&K', exp: '16 Years', age: 40, rating: 5.0, reviews: 118, startPrice: 450, accent: 'rose',
        img: '/images/entrepreneurs/ent-20.jpg',
        skills: ['Embroidery', 'Chain Stitching', 'Handmade Bags', 'Wool Shawl Work'],
        bio: 'Exquisite Kashmiri Aari needlework embroidered onto velvet tote bags, clutch purses, and Pashmina wraps.',
        langs: ['Kashmiri', 'Urdu', 'Hindi'], response: 'Within 1 hour', areas: ['Lal Chowk', 'Rajbagh', 'Dal Lake']
      },
      {
        name: 'Ajay Chauhan', gender: 'male', profession: 'Bamboo Furniture Maker', business: 'North East Cane & Bamboo Emporium',
        cat: 'Bamboo', cityState: 'Guwahati, Assam', exp: '15 Years', age: 39, rating: 4.9, reviews: 74, startPrice: 899, accent: 'teal',
        img: '/images/entrepreneurs/ent-21.jpg',
        skills: ['Bamboo Craft', 'Furniture Repair', 'Cane Weaving', 'Gazebo Construction'],
        bio: 'Designing ergonomic, weather-resistant bamboo sofa sets, dining tables, and garden swing chairs.',
        langs: ['Assamese', 'Hindi', 'English'], response: 'Within 1 hour', areas: ['GS Road', 'Zoo Road', 'Six Mile']
      },
      {
        name: 'Meera Nair', gender: 'female', profession: 'Coconut Shell Artisan', business: 'Malabar Organic Coconut Shell Artifacts',
        cat: 'Wood', cityState: 'Kochi, Kerala', exp: '10 Years', age: 32, rating: 4.8, reviews: 59, startPrice: 160, accent: 'amber',
        img: '/images/entrepreneurs/ent-22.jpg',
        skills: ['Wood Carving', 'Coconut Shell Carving', 'Eco Bowls', 'Handmade Cutlery'],
        bio: 'Upcycling natural coconut shells into polished smoothie bowls, spoons, tea cups, and aromatic soy candle holders.',
        langs: ['Malayalam', 'English', 'Hindi'], response: 'Within 30 mins', areas: ['Fort Kochi', 'Edappally', 'Kakkanad']
      },
      {
        name: 'Ravi Choudhary', gender: 'male', profession: 'Stone Sculptor', business: 'Pink City Marble & Sandstone Carving',
        cat: 'Handicrafts', cityState: 'Jaipur, Rajasthan', exp: '23 Years', age: 51, rating: 5.0, reviews: 135, startPrice: 999, accent: 'emerald',
        img: '/images/entrepreneurs/ent-23.jpg',
        skills: ['Stone Carving', 'Marble Sculpting', 'Jali Work', 'Garden Fountains'],
        bio: 'Sculpting Makrana white marble deity idols, red sandstone garden fountains, and geometric architectural jali lattices.',
        langs: ['Hindi', 'Rajasthani'], response: 'Within 2 hours', areas: ['Khajane Walon Ka Rasta', 'Johari Bazaar']
      },
      {
        name: 'Pooja Patil', gender: 'female', profession: 'Wooden Toy Maker', business: 'Kolhapur Traditional Wooden Toys',
        cat: 'Wood', cityState: 'Kolhapur, Maharashtra', exp: '8 Years', age: 27, rating: 4.9, reviews: 68, startPrice: 199, accent: 'violet',
        img: '/images/entrepreneurs/ent-24.jpg',
        skills: ['Wood Carving', 'Natural Lacquer Painting', 'Eco Toys', 'Educational Crafts'],
        bio: 'Creating non-toxic, lead-free wooden spinning tops, puzzles, and traditional Indian pull-along toys for children.',
        langs: ['Marathi', 'Hindi', 'English'], response: 'Within 30 mins', areas: ['Rajarampuri', 'Shahupuri']
      }
    ];

    const createdEntrepreneurs = [];
    const entrepreneurProfiles = [];

    // Maps the 24 seeded entrepreneur personas to their real, individually
    // commissioned portrait files (client/public/images/entrepreneurs/).
    // Every other/future entrepreneur falls back to the generic
    // ent-N.jpg placeholder pool.
    const realPortraitByName = {
      'Pooja Patil': 'pooja-patil', 'Ravi Choudhary': 'ravi-choudhary', 'Meera Nair': 'meera-nair',
      'Ajay Chauhan': 'ajay-chauhan', 'Farzana Begum': 'farzana-begum', 'Hari Prasad': 'hari-prasad',
      'Rekha Kumari': 'rekha-kumari', 'Manoj Yadav': 'manoj-yadav', 'Savitri Bai': 'savitri-bai',
      'Arjun Mehta': 'arjun-mehta', 'Neha Bansal': 'neha-bansal', 'Deepak Das': 'deepak-das',
      'Lakshmi Iyer': 'lakshmi-iyer', 'Imran Khan': 'imran-khan', 'Kavita Rao': 'kavita-rao',
      'Suresh Naik': 'suresh-naik', 'Rahul Patel': 'rahul-patel', 'Anita Joshi': 'anita-joshi',
      'Lata Verma': 'lata-verma', 'Vikram Singh': 'vikram-singh', 'Sunita Devi': 'sunita-devi',
      'Mohan Prajapati': 'mohan-prajapati', 'Priya Sharma': 'priya-sharma', 'Ramesh Kumar': 'ramesh-kumar'
    };

    for (let i = 0; i < entrepreneursList.length; i++) {
      const item = entrepreneursList[i];
      const u = await User.create({
        fullName: item.name,
        email: `artisan${i + 1}@hunarhub.com`,
        phone: `98221100${(i < 10 ? '0' + i : i)}`,
        password: demoPassword,
        role: 'Entrepreneur',
        isApproved: true
      });
      createdEntrepreneurs.push(u);

      const [lat, lng] = resolveCityCoordinates(item.cityState);
      const realPhotoSlug = realPortraitByName[item.name];
      const primaryPhoto = realPhotoSlug
        ? `/images/entrepreneurs/${realPhotoSlug}.jpg`
        : `/images/entrepreneurs/ent-${i + 1}.jpg`;
      const ep = await Entrepreneur.create({
        user: u._id,
        businessName: item.business,
        profession: item.profession,
        description: item.bio,
        experience: item.exp,
        skills: item.skills,
        location: item.cityState,
        cityState: item.cityState,
        geo: { type: 'Point', coordinates: [lng, lat] },
        availability: 'Mon-Sat: 9:00 AM - 7:30 PM',
        profilePhoto: primaryPhoto,
        portfolioImages: [
          primaryPhoto,
          `/images/entrepreneurs/ent-${((i + 24) % 217) + 1}.jpg`,
          `/images/entrepreneurs/ent-${((i + 48) % 217) + 1}.jpg`
        ],
        rating: item.rating,
        reviewsCount: item.reviews,
        startingPrice: item.startPrice,
        completedOrders: item.reviews + 25,
        languagesSpoken: item.langs,
        responseTime: item.response,
        serviceAreas: item.areas,
        accentColor: item.accent,
        servicesOffered: [
          { title: `${item.profession} Consultation & Diagnostic`, price: item.startPrice, description: `Home visit or video call consultation with ${item.name} to assess repair or custom design needs.` },
          { title: `Bespoke Custom Craft / Stitching`, price: item.startPrice * 2.5, description: `Complete handcrafted item made strictly according to your custom measurements and preference.` },
          { title: `Maintenance & Restoration Package`, price: item.startPrice * 1.5, description: `Deep restoration, polishing, sole repair, or alteration using premium traditional tools.` }
        ],
        experienceTimeline: [
          { year: '2010 - Present', title: 'Master Craftsperson & Founder', description: `Established ${item.business} serving clients across ${item.cityState}.` },
          { year: '2005 - 2010', title: 'Apprenticeship & Guild Training', description: 'Trained under generational family masters perfecting traditional craft secrets.' }
        ]
      });
      entrepreneurProfiles.push(ep);
    }

    // 4. Create 30 Indian Customers
    const createdCustomers = [];
    for (let i = 0; i < 30; i++) {
      const c = await User.create({
        fullName: `Customer User ${i + 1}`,
        email: `buyer${i + 1}@hunarhub.com`,
        phone: `99887766${(i < 10 ? '0' + i : i)}`,
        password: demoPassword,
        role: 'Customer'
      });
      createdCustomers.push(c);
    }

    // 5. Create 60 Handmade Products across the 12 categories (5 products per category)
    const productTemplates = [
      // Category 0: Leather (Cobbler / Leather Craftsman)
      [
        { name: 'Authentic Kolhapuri Brown Leather Chappals', price: 39.99, orig: 49.99, disc: 20, entIdx: 0, img: 'https://images.unsplash.com/photo-1590845947376-2638caa89309?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handcrafted Buffalo Leather Travel Duffel Bag', price: 89.99, orig: 119.99, disc: 25, entIdx: 10, img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=80' },
        { name: 'Pure Full-Grain Leather Bi-Fold Wallet', price: 24.50, orig: 29.99, disc: 18, entIdx: 10, img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=80' },
        { name: 'Formal Hand-Stitched Oxford Dress Shoes', price: 74.00, orig: 95.00, disc: 22, entIdx: 0, img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&auto=format&fit=crop&q=80' },
        { name: 'Hand Embossed Vintage Leather Journal Diary', price: 18.99, orig: 24.00, disc: 20, entIdx: 10, img: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 1: Pottery (Potter / Terracotta)
      [
        { name: 'Terracotta Hand Thrown Matka Water Dispenser', price: 22.00, orig: 28.00, disc: 21, entIdx: 2, img: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500&auto=format&fit=crop&q=80' },
        { name: 'Glazed Stoneware Chai Kulhad Cups (Set of 6)', price: 16.50, orig: 20.00, disc: 17, entIdx: 13, img: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=500&auto=format&fit=crop&q=80' },
        { name: 'Hand Painted Ceramic Succulent Garden Planters', price: 19.99, orig: 25.00, disc: 20, entIdx: 13, img: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop&q=80' },
        { name: 'Bankura Terracotta Ornamental Horse Showpiece', price: 34.00, orig: 42.00, disc: 19, entIdx: 12, img: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=500&auto=format&fit=crop&q=80' },
        { name: 'Traditional Clay Earthen Dahi Curd Setting Pot', price: 12.00, orig: 15.00, disc: 20, entIdx: 2, img: 'https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 2: Tailoring (Tailor / Embroidery)
      [
        { name: 'Royal Lakhnavi Hand-Embroidered Chikankari Kurti', price: 45.00, orig: 55.00, disc: 18, entIdx: 9, img: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&auto=format&fit=crop&q=80' },
        { name: 'Custom Stitched Pure Silk Bridal Lehenga Choli', price: 199.00, orig: 249.00, disc: 20, entIdx: 1, img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&auto=format&fit=crop&q=80' },
        { name: 'Bespoke Men Hand-Stitched Sherwani Jacket', price: 120.00, orig: 150.00, disc: 20, entIdx: 1, img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=80' },
        { name: 'Intricate Zardosi Embroidered Designer Blouse', price: 59.99, orig: 75.00, disc: 20, entIdx: 9, img: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handcrafted Festive Cotton Anarkali Suit Set', price: 64.50, orig: 80.00, disc: 19, entIdx: 1, img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 3: Handicrafts (Handicrafts / Stone / Metal)
      [
        { name: 'Kutchi Hand Embroidered Mirror Work Wall Tapestry', price: 38.00, orig: 48.00, disc: 20, entIdx: 3, img: 'https://images.unsplash.com/photo-1582582621959-48d27397dc69?w=500&auto=format&fit=crop&q=80' },
        { name: 'Makrana White Marble Carved Ganesha Statue', price: 85.00, orig: 110.00, disc: 22, entIdx: 22, img: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=500&auto=format&fit=crop&q=80' },
        { name: 'Moradabad Engraved Antique Brass Puja Thali Set', price: 42.00, orig: 55.00, disc: 23, entIdx: 16, img: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handcrafted Aligarh Heavy Heritage Brass Lock', price: 35.00, orig: 45.00, disc: 22, entIdx: 18, img: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=500&auto=format&fit=crop&q=80' },
        { name: 'Tribal Dhokra Lost-Wax Casting Brass Artifact', price: 49.99, orig: 65.00, disc: 23, entIdx: 16, img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 4: Furniture (Carpenter / Bamboo Furniture)
      [
        { name: 'Hand Carved Teak Wood Jharokha Wall Frame', price: 95.00, orig: 120.00, disc: 20, entIdx: 4, img: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=500&auto=format&fit=crop&q=80' },
        { name: 'Assam Ergonomic Cane & Bamboo Garden Rocking Chair', price: 115.00, orig: 145.00, disc: 20, entIdx: 20, img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=80' },
        { name: 'Ornamental Sankheda Carved Wooden Coffee Table', price: 135.00, orig: 170.00, disc: 20, entIdx: 4, img: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=500&auto=format&fit=crop&q=80' },
        { name: 'Bespoke Rosewood Spice Console Storage Cabinet', price: 160.00, orig: 200.00, disc: 20, entIdx: 14, img: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handwoven Bamboo Folding Room Divider Screen', price: 79.99, orig: 99.99, disc: 20, entIdx: 20, img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 5: Painting (Painter)
      [
        { name: 'Traditional Madhubani Peacock Motif Framed Canvas', price: 65.00, orig: 85.00, disc: 23, entIdx: 7, img: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=500&auto=format&fit=crop&q=80' },
        { name: 'Sacred Pichwai Lotus Cows Painting on Cotton Cloth', price: 95.00, orig: 125.00, disc: 24, entIdx: 7, img: 'https://images.unsplash.com/photo-1580136579312-94651dfd596d?w=500&auto=format&fit=crop&q=80' },
        { name: 'Tribal Warli Harvest Celebration Village Scene Canvas', price: 48.00, orig: 60.00, disc: 20, entIdx: 7, img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&auto=format&fit=crop&q=80' },
        { name: 'Hand Painted Rajasthani Miniature Royal Court Art', price: 75.00, orig: 95.00, disc: 21, entIdx: 7, img: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=500&auto=format&fit=crop&q=80' },
        { name: 'Abstract Indian Folk Geometric Acrylic Wall Art', price: 55.00, orig: 70.00, disc: 21, entIdx: 7, img: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 6: Jewellery (Jewellery Maker)
      [
        { name: 'Oxidized Silver Tribal Jhumka Chandbali Earrings', price: 24.99, orig: 32.00, disc: 21, entIdx: 6, img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&auto=format&fit=crop&q=80' },
        { name: 'Royal Hyderabadi Pearl & Kundan Bridal Choker', price: 89.00, orig: 115.00, disc: 22, entIdx: 6, img: 'https://images.unsplash.com/photo-1611591471483-ed104a06541f?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handcrafted Terracotta Hand-Painted Pendant Set', price: 18.50, orig: 24.00, disc: 22, entIdx: 6, img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&auto=format&fit=crop&q=80' },
        { name: 'Meenakari Enamel Floral Design Bangles (Set of 4)', price: 34.00, orig: 44.00, disc: 22, entIdx: 6, img: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=500&auto=format&fit=crop&q=80' },
        { name: 'Antique Brass Nose Ring & Temple Jewelry Set', price: 29.00, orig: 38.00, disc: 23, entIdx: 6, img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 7: Bamboo (Basket Weaver / Bamboo Artisan)
      [
        { name: 'Handwoven Natural Bamboo Pendant Lamp Shade', price: 32.00, orig: 40.00, disc: 20, entIdx: 8, img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80' },
        { name: 'Assam Woven Cane Laundry Hamper with Lid', price: 38.50, orig: 48.00, disc: 19, entIdx: 5, img: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=500&auto=format&fit=crop&q=80' },
        { name: 'Eco-Friendly Bamboo Kitchen Fruit Basket Set', price: 21.00, orig: 26.00, disc: 19, entIdx: 5, img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80' },
        { name: 'Artisanal Cane Picnic Basket with Dual Handles', price: 28.00, orig: 35.00, disc: 20, entIdx: 5, img: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&auto=format&fit=crop&q=80' },
        { name: 'Woven Bamboo Table Mat & Coaster Dining Set', price: 16.00, orig: 20.00, disc: 20, entIdx: 8, img: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 8: Handloom (Handloom Weaver)
      [
        { name: 'Authentic Kanjeevaram Pure Gold Zari Silk Saree', price: 185.00, orig: 230.00, disc: 19, entIdx: 11, img: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=500&auto=format&fit=crop&q=80' },
        { name: 'Banarasi Brocade Silk Dupatta with Tassels', price: 54.00, orig: 68.00, disc: 20, entIdx: 11, img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handspun Khadi Cotton Organic Shawl Wrap', price: 36.00, orig: 45.00, disc: 20, entIdx: 11, img: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=500&auto=format&fit=crop&q=80' },
        { name: 'Traditional Handwoven Chanderi Silk Cotton Saree', price: 92.00, orig: 115.00, disc: 20, entIdx: 11, img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&auto=format&fit=crop&q=80' },
        { name: 'Ikat Pattern Handloom Table Runner & Napkins', price: 29.99, orig: 38.00, disc: 21, entIdx: 11, img: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 9: Clay (Clay Idol Maker / Ceramic Artist)
      [
        { name: 'Eco-Friendly Shadu Clay Ganesha Deity Idol', price: 29.99, orig: 38.00, disc: 21, entIdx: 15, img: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=500&auto=format&fit=crop&q=80' },
        { name: 'Handcrafted Terracotta Hanging Temple Wind Chime', price: 18.00, orig: 23.00, disc: 21, entIdx: 15, img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80' },
        { name: 'Artisanal Ceramic Matcha Tea Bowl & Whisk Stand', price: 26.50, orig: 34.00, disc: 22, entIdx: 13, img: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500&auto=format&fit=crop&q=80' },
        { name: 'Clay Incense Stick Holder & Loban Burner Box', price: 14.50, orig: 18.00, disc: 19, entIdx: 15, img: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=500&auto=format&fit=crop&q=80' },
        { name: 'Minimalist Matte Ceramic Flower Vase Showpiece', price: 31.00, orig: 39.00, disc: 20, entIdx: 13, img: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 10: Wood (Wood Sculptor / Toy Maker / Coconut)
      [
        { name: 'Hand Carved Sheesham Wood Masala Dabba Spice Box', price: 34.00, orig: 42.00, disc: 19, entIdx: 14, img: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=500&auto=format&fit=crop&q=80' },
        { name: 'Kolhapur Non-Toxic Wooden Spinning Top & Pull Toy', price: 16.99, orig: 21.00, disc: 19, entIdx: 23, img: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=500&auto=format&fit=crop&q=80' },
        { name: 'Upcycled Natural Coconut Shell Smoothie Bowl Set', price: 19.50, orig: 25.00, disc: 22, entIdx: 21, img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80' },
        { name: 'Intricate Wooden Elephant Sculpture Figurine', price: 44.00, orig: 55.00, disc: 20, entIdx: 14, img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=500&auto=format&fit=crop&q=80' },
        { name: 'Hand Carved Teak Wood Bookends Pair', price: 29.00, orig: 36.00, disc: 19, entIdx: 14, img: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=500&auto=format&fit=crop&q=80' }
      ],
      // Category 11: Textiles (Textile Weaver / Bags Specialist)
      [
        { name: 'Kashmiri Aari Embroidered Velvet Tote Handbag', price: 46.00, orig: 58.00, disc: 20, entIdx: 19, img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&auto=format&fit=crop&q=80' },
        { name: 'Bhagalpur Ahimsa Tussar Raw Silk Saree', price: 115.00, orig: 145.00, disc: 20, entIdx: 17, img: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=500&auto=format&fit=crop&q=80' },
        { name: 'Hand Block Printed Bagru Organic Cotton Bedspread', price: 59.00, orig: 75.00, disc: 21, entIdx: 17, img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500&auto=format&fit=crop&q=80' },
        { name: 'Kashmiri Crewel Work Embroidered Cushion Covers', price: 26.00, orig: 33.00, disc: 21, entIdx: 19, img: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500&auto=format&fit=crop&q=80' },
        { name: 'Natural Indigo Dyed Linen Scarf & Wrap', price: 22.00, orig: 28.00, disc: 21, entIdx: 17, img: 'https://images.unsplash.com/photo-1520367288098-2794e86c3586?w=500&auto=format&fit=crop&q=80' }
      ]
    ];

    const createdProducts = [];
    for (let cIdx = 0; cIdx < productTemplates.length; cIdx++) {
      const catProducts = productTemplates[cIdx];
      const catObj = createdCategories[cIdx];
      for (const p of catProducts) {
        const entObj = entrepreneurProfiles[p.entIdx];
        const prod = await Product.create({
          entrepreneur: entObj._id,
          name: p.name,
          description: `Authentic handcrafted grade-A item crafted by master ${entObj.profession} (${entrepreneurProfiles[p.entIdx].businessName}) in ${entObj.location}. Made with eco-friendly natural materials.`,
          price: p.price,
          originalPrice: p.orig,
          discount: p.disc,
          stock: 15 + Math.floor(Math.random() * 25),
          category: catObj._id,
          images: [p.img],
          location: entObj.location,
          averageRating: entObj.rating,
          numOfReviews: entObj.reviewsCount
        });
        createdProducts.push(prod);
      }
    }

    // 6. Create 40 Orders & Bookings
    for (let i = 0; i < 40; i++) {
      const cust = createdCustomers[i % createdCustomers.length];
      const prod = createdProducts[i % createdProducts.length];
      await Order.create({
        customer: cust._id,
        orderItems: [{
          product: prod._id,
          name: prod.name,
          quantity: 1,
          price: prod.price,
          image: prod.images[0]
        }],
        shippingAddress: { address: 'M.G. Road', city: 'Delhi', postalCode: '110001', country: 'India' },
        paymentMethod: 'CashOnDelivery',
        totalPrice: prod.price,
        status: i % 2 === 0 ? 'Delivered' : 'Processing',
        isPaid: i % 2 === 0,
        isDelivered: i % 2 === 0
      });
    }

    for (let i = 0; i < 30; i++) {
      const cust = createdCustomers[i % createdCustomers.length];
      const ent = entrepreneurProfiles[i % entrepreneurProfiles.length];
      await ServiceRequest.create({
        customer: cust._id,
        entrepreneur: ent._id,
        details: `Bespoke consultation and diagnostic requested for ${ent.profession} services at residence.`,
        preferredDate: new Date(Date.now() + 86400000 * (i + 1)),
        status: i % 3 === 0 ? 'Completed' : 'Accepted'
      });
    }

    console.log(`Successfully seeded ${createdEntrepreneurs.length} unique Indian entrepreneurs and ${createdProducts.length} authentic products!`);
    process.exit();
  } catch (error) {
    console.error(`Seeder Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
