import { Journey, Location, LiveUpdate, Route, TransportMode, TransportOperator, VehicleDetails } from '../types';

// Metro-specific cities (only these cities have metro services)
export const metroAvailableCities: Location[] = [
  { id: 'metro-1', name: 'Kolkata', coordinates: [88.3639, 22.5726], type: 'station' },
  { id: 'metro-2', name: 'Delhi', coordinates: [77.2090, 28.6139], type: 'station' },
  { id: 'metro-3', name: 'Chennai', coordinates: [80.2707, 13.0827], type: 'station' },
  { id: 'metro-4', name: 'Bengaluru', coordinates: [77.5946, 12.9716], type: 'station' },
  { id: 'metro-5', name: 'Hyderabad', coordinates: [78.4867, 17.3850], type: 'station' },
  { id: 'metro-6', name: 'Jaipur', coordinates: [75.7873, 26.9124], type: 'station' },
  { id: 'metro-7', name: 'Gurgaon', coordinates: [77.0688, 28.4595], type: 'station' },
  { id: 'metro-8', name: 'Mumbai', coordinates: [72.8777, 19.0760], type: 'station' },
  { id: 'metro-9', name: 'Kochi', coordinates: [76.2673, 9.9312], type: 'station' },
  { id: 'metro-10', name: 'Lucknow', coordinates: [80.9462, 26.8467], type: 'station' },
];

// Metro stations and places within each metro city
export const metroStationsAndPlaces: Location[] = [
  // Delhi Metro Stations and Places
  { id: 'delhi-metro-1', name: 'Rajiv Chowk Metro Station', coordinates: [77.2090, 28.6328], type: 'station' },
  { id: 'delhi-metro-2', name: 'Connaught Place Metro', coordinates: [77.2167, 28.6315], type: 'station' },
  { id: 'delhi-metro-3', name: 'Karol Bagh Metro Station', coordinates: [77.1909, 28.6519], type: 'station' },
  { id: 'delhi-metro-4', name: 'Chandni Chowk Metro', coordinates: [77.2300, 28.6506], type: 'station' },
  { id: 'delhi-metro-5', name: 'India Gate Metro', coordinates: [77.2295, 28.6129], type: 'station' },
  { id: 'delhi-metro-6', name: 'Khan Market Metro', coordinates: [77.2319, 28.6003], type: 'station' },
  { id: 'delhi-metro-7', name: 'Lajpat Nagar Metro', coordinates: [77.2431, 28.5677], type: 'station' },
  { id: 'delhi-metro-8', name: 'Sarojini Nagar Metro', coordinates: [77.2006, 28.5753], type: 'station' },

  // Mumbai Metro Stations and Places
  { id: 'mumbai-metro-1', name: 'Andheri Metro Station', coordinates: [72.8473, 19.1197], type: 'station' },
  { id: 'mumbai-metro-2', name: 'Ghatkopar Metro Station', coordinates: [72.9081, 19.0896], type: 'station' },
  { id: 'mumbai-metro-3', name: 'Versova Metro Station', coordinates: [72.8118, 19.1317], type: 'station' },
  { id: 'mumbai-metro-4', name: 'Bandra Kurla Complex Metro', coordinates: [72.8697, 19.0596], type: 'station' },
  { id: 'mumbai-metro-5', name: 'Powai Metro Station', coordinates: [72.9050, 19.1197], type: 'station' },
  { id: 'mumbai-metro-6', name: 'Colaba Metro Station', coordinates: [72.8310, 18.9067], type: 'station' },
  { id: 'mumbai-metro-7', name: 'Marine Drive Metro', coordinates: [72.8239, 18.9434], type: 'station' },
  { id: 'mumbai-metro-8', name: 'Gateway of India Metro', coordinates: [72.8347, 18.9220], type: 'station' },

  // Bangalore Metro Stations and Places
  { id: 'bengaluru-metro-1', name: 'MG Road Metro Station', coordinates: [77.6033, 12.9716], type: 'station' },
  { id: 'bengaluru-metro-2', name: 'Brigade Road Metro', coordinates: [77.6122, 12.9716], type: 'station' },
  { id: 'bengaluru-metro-3', name: 'Koramangala Metro Station', coordinates: [77.6309, 12.9279], type: 'station' },
  { id: 'bengaluru-metro-4', name: 'Indiranagar Metro Station', coordinates: [77.6408, 12.9719], type: 'station' },
  { id: 'bengaluru-metro-5', name: 'Electronic City Metro', coordinates: [77.6648, 12.8456], type: 'station' },
  { id: 'bengaluru-metro-6', name: 'Whitefield Metro Station', coordinates: [77.7500, 12.9698], type: 'station' },
  { id: 'bengaluru-metro-7', name: 'Cubbon Park Metro', coordinates: [77.5946, 12.9762], type: 'station' },
  { id: 'bengaluru-metro-8', name: 'Commercial Street Metro', coordinates: [77.6122, 12.9816], type: 'station' },

  // Chennai Metro Stations and Places
  { id: 'chennai-metro-1', name: 'Chennai Central Metro', coordinates: [80.2707, 13.0827], type: 'station' },
  { id: 'chennai-metro-2', name: 'T. Nagar Metro Station', coordinates: [80.2335, 13.0418], type: 'station' },
  { id: 'chennai-metro-3', name: 'Anna Nagar Metro', coordinates: [80.2093, 13.0850], type: 'station' },
  { id: 'chennai-metro-4', name: 'Velachery Metro Station', coordinates: [80.2201, 12.9759], type: 'station' },
  { id: 'chennai-metro-5', name: 'OMR Metro Station', coordinates: [80.2472, 12.8406], type: 'station' },
  { id: 'chennai-metro-6', name: 'Mylapore Metro Station', coordinates: [80.2669, 13.0339], type: 'station' },
  { id: 'chennai-metro-7', name: 'Marina Beach Metro', coordinates: [80.2785, 13.0475], type: 'station' },
  { id: 'chennai-metro-8', name: 'Express Avenue Metro', coordinates: [80.2472, 13.0406], type: 'station' },

  // Hyderabad Metro Stations and Places
  { id: 'hyderabad-metro-1', name: 'HITEC City Metro', coordinates: [78.3808, 17.4399], type: 'station' },
  { id: 'hyderabad-metro-2', name: 'Gachibowli Metro Station', coordinates: [78.3428, 17.4399], type: 'station' },
  { id: 'hyderabad-metro-3', name: 'Banjara Hills Metro', coordinates: [78.4482, 17.4126], type: 'station' },
  { id: 'hyderabad-metro-4', name: 'Jubilee Hills Metro', coordinates: [78.4089, 17.4239], type: 'station' },
  { id: 'hyderabad-metro-5', name: 'Charminar Metro Station', coordinates: [78.4747, 17.3616], type: 'station' },
  { id: 'hyderabad-metro-6', name: 'Secunderabad Metro', coordinates: [78.5014, 17.4399], type: 'station' },
  { id: 'hyderabad-metro-7', name: 'Hussain Sagar Metro', coordinates: [78.4744, 17.4239], type: 'station' },
  { id: 'hyderabad-metro-8', name: 'Begumpet Metro Station', coordinates: [78.4298, 17.2403], type: 'station' },

  // Kolkata Metro Stations and Places
  { id: 'kolkata-metro-1', name: 'Howrah Metro Station', coordinates: [88.3639, 22.5726], type: 'station' },
  { id: 'kolkata-metro-2', name: 'Sealdah Metro Station', coordinates: [88.3697, 22.5697], type: 'station' },
  { id: 'kolkata-metro-3', name: 'Park Street Metro', coordinates: [88.3639, 22.5526], type: 'station' },
  { id: 'kolkata-metro-4', name: 'Esplanade Metro Station', coordinates: [88.3639, 22.5626], type: 'station' },
  { id: 'kolkata-metro-5', name: 'Maidan Metro Station', coordinates: [88.3439, 22.5526], type: 'station' },
  { id: 'kolkata-metro-6', name: 'Victoria Memorial Metro', coordinates: [88.3426, 22.5448], type: 'station' },
  { id: 'kolkata-metro-7', name: 'New Market Metro', coordinates: [88.3539, 22.5626], type: 'station' },
  { id: 'kolkata-metro-8', name: 'Netaji Subhash Metro', coordinates: [88.3739, 22.5726], type: 'station' },

  // Jaipur Metro Stations and Places
  { id: 'jaipur-metro-1', name: 'Jaipur Railway Metro', coordinates: [75.7873, 26.9124], type: 'station' },
  { id: 'jaipur-metro-2', name: 'Hawa Mahal Metro', coordinates: [75.8267, 26.9239], type: 'station' },
  { id: 'jaipur-metro-3', name: 'City Palace Metro', coordinates: [75.8235, 26.9255], type: 'station' },
  { id: 'jaipur-metro-4', name: 'Amber Fort Metro', coordinates: [75.8513, 26.9855], type: 'station' },
  { id: 'jaipur-metro-5', name: 'Jantar Mantar Metro', coordinates: [75.8245, 26.9245], type: 'station' },
  { id: 'jaipur-metro-6', name: 'Jaipur Airport Metro', coordinates: [75.8122, 26.8242], type: 'station' },

  // Gurgaon Metro Stations and Places
  { id: 'gurgaon-metro-1', name: 'Cyber City Metro', coordinates: [77.0688, 28.4595], type: 'station' },
  { id: 'gurgaon-metro-2', name: 'DLF Phase 1 Metro', coordinates: [77.0988, 28.4695], type: 'station' },
  { id: 'gurgaon-metro-3', name: 'MG Road Gurgaon Metro', coordinates: [77.0588, 28.4495], type: 'station' },
  { id: 'gurgaon-metro-4', name: 'Huda City Centre Metro', coordinates: [77.0388, 28.4395], type: 'station' },
  { id: 'gurgaon-metro-5', name: 'Sikanderpur Metro', coordinates: [77.0788, 28.4795], type: 'station' },
  { id: 'gurgaon-metro-6', name: 'Golf Course Road Metro', coordinates: [77.0888, 28.4895], type: 'station' },

  // Kochi Metro Stations and Places
  { id: 'kochi-metro-1', name: 'Ernakulam Metro Station', coordinates: [76.2673, 9.9312], type: 'station' },
  { id: 'kochi-metro-2', name: 'Marine Drive Metro', coordinates: [76.2573, 9.9412], type: 'station' },
  { id: 'kochi-metro-3', name: 'Cochin Airport Metro', coordinates: [76.4012, 10.1520], type: 'station' },
  { id: 'kochi-metro-4', name: 'Fort Kochi Metro', coordinates: [76.2373, 9.9612], type: 'station' },
  { id: 'kochi-metro-5', name: 'Mattancherry Metro', coordinates: [76.2273, 9.9512], type: 'station' },
  { id: 'kochi-metro-6', name: 'Kaloor Metro Station', coordinates: [76.2773, 9.9212], type: 'station' },

  // Lucknow Metro Stations and Places
  { id: 'lucknow-metro-1', name: 'Lucknow Railway Metro', coordinates: [80.9462, 26.8467], type: 'station' },
  { id: 'lucknow-metro-2', name: 'Hazratganj Metro', coordinates: [80.9362, 26.8567], type: 'station' },
  { id: 'lucknow-metro-3', name: 'Gomti Nagar Metro', coordinates: [80.9562, 26.8367], type: 'station' },
  { id: 'lucknow-metro-4', name: 'Lucknow Airport Metro', coordinates: [80.8862, 26.7607], type: 'station' },
  { id: 'lucknow-metro-5', name: 'Aminabad Metro Station', coordinates: [80.9262, 26.8667], type: 'station' },
  { id: 'lucknow-metro-6', name: 'Charbagh Metro Station', coordinates: [80.9162, 26.8767], type: 'station' },
];

// City/Town/Village locations for bus and train
export const cityLocations: Location[] = [
  // Andhra Pradesh Cities/Towns/Villages
  { id: '83', name: 'Tenali', coordinates: [80.6480, 16.2428], type: 'station' },
  { id: '84', name: 'Ponnuru', coordinates: [80.5480, 16.0628], type: 'station' },
  { id: '85', name: 'Mangalagiri', coordinates: [80.5682, 16.4308], type: 'station' },
  { id: '86', name: 'Guntur', coordinates: [80.4365, 16.3067], type: 'station' },
  { id: '87', name: 'Vijayawada', coordinates: [80.6480, 16.5062], type: 'station' },
  { id: '88', name: 'Amaravati', coordinates: [80.3480, 16.5162], type: 'station' },
  { id: '89', name: 'Machilipatnam', coordinates: [81.1380, 16.1872], type: 'station' },
  { id: '90', name: 'Ongole', coordinates: [80.0480, 15.5062], type: 'station' },
  { id: '91', name: 'Nellore', coordinates: [79.9864, 14.4426], type: 'station' },
  { id: '92', name: 'Tirupati', coordinates: [79.4192, 13.6288], type: 'station' },
  { id: '93', name: 'Chittoor', coordinates: [79.1003, 13.2172], type: 'station' },
  { id: '94', name: 'Kadapa', coordinates: [78.8242, 14.4673], type: 'station' },
  { id: '95', name: 'Kurnool', coordinates: [78.0322, 15.8281], type: 'station' },
  { id: '96', name: 'Anantapur', coordinates: [77.6006, 14.6819], type: 'station' },
  { id: '97', name: 'Visakhapatnam', coordinates: [83.2185, 17.6868], type: 'station' },
  { id: '98', name: 'Kakinada', coordinates: [82.2275, 16.9891], type: 'station' },
  { id: '99', name: 'Rajahmundry', coordinates: [81.7880, 17.0005], type: 'station' },
  { id: '100', name: 'Eluru', coordinates: [81.0955, 16.7107], type: 'station' },

  // Major Indian Cities (including metro cities for bus/train)
  { id: '1', name: 'Delhi', coordinates: [77.2090, 28.6139], type: 'station' },
  { id: '2', name: 'Mumbai', coordinates: [72.8777, 19.0760], type: 'station' },
  { id: '3', name: 'Bangalore', coordinates: [77.5946, 12.9716], type: 'station' },
  { id: '4', name: 'Chennai', coordinates: [80.2707, 13.0827], type: 'station' },
  { id: '5', name: 'Hyderabad', coordinates: [78.4867, 17.3850], type: 'station' },
  { id: '6', name: 'Kolkata', coordinates: [88.3639, 22.5726], type: 'station' },
  { id: '7', name: 'Pune', coordinates: [73.8567, 18.5204], type: 'station' },
  { id: '8', name: 'Ahmedabad', coordinates: [72.5714, 23.0225], type: 'station' },
  { id: '9', name: 'Jaipur', coordinates: [75.7873, 26.9124], type: 'station' },
  { id: '10', name: 'Kochi', coordinates: [76.2673, 9.9312], type: 'station' },
  { id: '11', name: 'Lucknow', coordinates: [80.9462, 26.8467], type: 'station' },
  { id: '12', name: 'Kanpur', coordinates: [80.3319, 26.4499], type: 'station' },
  { id: '13', name: 'Nagpur', coordinates: [79.0882, 21.1458], type: 'station' },
  { id: '14', name: 'Indore', coordinates: [75.8577, 22.7196], type: 'station' },
  { id: '15', name: 'Bhopal', coordinates: [77.4126, 23.2599], type: 'station' },
  { id: '16', name: 'Patna', coordinates: [85.1376, 25.5941], type: 'station' },
  { id: '17', name: 'Vadodara', coordinates: [73.2081, 22.3072], type: 'station' },
  { id: '18', name: 'Ludhiana', coordinates: [75.8573, 30.9010], type: 'station' },
  { id: '19', name: 'Agra', coordinates: [78.0081, 27.1767], type: 'station' },
  { id: '20', name: 'Nashik', coordinates: [73.7898, 19.9975], type: 'station' },

  // Telangana Cities/Towns
  { id: '21', name: 'Warangal', coordinates: [79.5941, 17.9689], type: 'station' },
  { id: '22', name: 'Nizamabad', coordinates: [78.0937, 18.6725], type: 'station' },
  { id: '23', name: 'Khammam', coordinates: [80.1514, 17.2473], type: 'station' },
  { id: '24', name: 'Karimnagar', coordinates: [79.1288, 18.4386], type: 'station' },

  // Tamil Nadu Cities/Towns
  { id: '25', name: 'Coimbatore', coordinates: [76.9558, 11.0168], type: 'station' },
  { id: '26', name: 'Madurai', coordinates: [78.1198, 9.9252], type: 'station' },
  { id: '27', name: 'Salem', coordinates: [78.1460, 11.6643], type: 'station' },
  { id: '28', name: 'Tiruchirappalli', coordinates: [78.7047, 10.7905], type: 'station' },

  // Karnataka Cities/Towns
  { id: '29', name: 'Mysore', coordinates: [76.6394, 12.2958], type: 'station' },
  { id: '30', name: 'Hubli', coordinates: [75.1240, 15.3647], type: 'station' },
  { id: '31', name: 'Mangalore', coordinates: [74.8560, 12.9141], type: 'station' },
  { id: '32', name: 'Belgaum', coordinates: [74.4977, 15.8497], type: 'station' },

  // Kerala Cities/Towns
  { id: '33', name: 'Thiruvananthapuram', coordinates: [76.9366, 8.5241], type: 'station' },
  { id: '34', name: 'Kozhikode', coordinates: [75.7804, 11.2588], type: 'station' },
  { id: '35', name: 'Thrissur', coordinates: [76.2144, 10.5276], type: 'station' },
  { id: '36', name: 'Kollam', coordinates: [76.6011, 8.8932], type: 'station' },
];

// Local places within cities for auto, bike, taxi
export const localPlaces: Location[] = [
  // Tenali Local Places
  { id: 'tenali-1', name: 'Tenali Bus Stand', coordinates: [80.6450, 16.2400], type: 'stop' },
  { id: 'tenali-2', name: 'Tenali Railway Station', coordinates: [80.6480, 16.2428], type: 'station' },
  { id: 'tenali-3', name: 'Tenali Market Junction', coordinates: [80.6460, 16.2410], type: 'stop' },
  { id: 'tenali-4', name: 'Tenali Government Hospital', coordinates: [80.6470, 16.2420], type: 'stop' },
  { id: 'tenali-5', name: 'Tenali Police Station', coordinates: [80.6440, 16.2390], type: 'stop' },
  { id: 'tenali-6', name: 'Tenali Post Office', coordinates: [80.6455, 16.2405], type: 'stop' },
  { id: 'tenali-7', name: 'Tenali College Road', coordinates: [80.6465, 16.2415], type: 'stop' },
  { id: 'tenali-8', name: 'Tenali Temple Street', coordinates: [80.6475, 16.2425], type: 'stop' },

  // Guntur Local Places
  { id: 'guntur-1', name: 'Guntur Bus Station', coordinates: [80.4335, 16.3037], type: 'stop' },
  { id: 'guntur-2', name: 'Guntur Railway Station', coordinates: [80.4365, 16.3067], type: 'station' },
  { id: 'guntur-3', name: 'Guntur Medical College', coordinates: [80.4385, 16.3087], type: 'stop' },
  { id: 'guntur-4', name: 'Guntur Collectorate', coordinates: [80.4355, 16.3057], type: 'stop' },
  { id: 'guntur-5', name: 'Guntur Market Yard', coordinates: [80.4345, 16.3047], type: 'stop' },
  { id: 'guntur-6', name: 'Guntur Airport Road', coordinates: [80.4375, 16.3077], type: 'stop' },
  { id: 'guntur-7', name: 'Guntur City Center', coordinates: [80.4365, 16.3067], type: 'stop' },
  { id: 'guntur-8', name: 'Guntur Shopping Mall', coordinates: [80.4395, 16.3097], type: 'stop' },

  // Vijayawada Local Places
  { id: 'vijayawada-1', name: 'Vijayawada Railway Station', coordinates: [80.6480, 16.5062], type: 'station' },
  { id: 'vijayawada-2', name: 'Vijayawada Airport', coordinates: [80.7943, 16.5304], type: 'station' },
  { id: 'vijayawada-3', name: 'Prakasam Barrage', coordinates: [80.6211, 16.5062], type: 'stop' },
  { id: 'vijayawada-4', name: 'Benz Circle', coordinates: [80.6380, 16.5162], type: 'stop' },
  { id: 'vijayawada-5', name: 'Governorpet', coordinates: [80.6580, 16.5262], type: 'stop' },
  { id: 'vijayawada-6', name: 'One Town', coordinates: [80.6680, 16.5362], type: 'stop' },
  { id: 'vijayawada-7', name: 'Patamata', coordinates: [80.6780, 16.5462], type: 'stop' },
  { id: 'vijayawada-8', name: 'Labbipet', coordinates: [80.6280, 16.4962], type: 'stop' },
  { id: 'vijayawada-9', name: 'MG Road Vijayawada', coordinates: [80.6380, 16.5062], type: 'stop' },
  { id: 'vijayawada-10', name: 'Vijayawada Bus Stand', coordinates: [80.6450, 16.5032], type: 'stop' },

  // Delhi Local Places
  { id: 'delhi-1', name: 'Connaught Place', coordinates: [77.2167, 28.6315], type: 'stop' },
  { id: 'delhi-2', name: 'India Gate', coordinates: [77.2295, 28.6129], type: 'stop' },
  { id: 'delhi-3', name: 'Red Fort', coordinates: [77.2410, 28.6562], type: 'stop' },
  { id: 'delhi-4', name: 'Karol Bagh Market', coordinates: [77.1909, 28.6519], type: 'stop' },
  { id: 'delhi-5', name: 'Chandni Chowk', coordinates: [77.2300, 28.6506], type: 'stop' },
  { id: 'delhi-6', name: 'Rajiv Chowk Metro Station', coordinates: [77.2090, 28.6328], type: 'station' },
  { id: 'delhi-7', name: 'Khan Market', coordinates: [77.2319, 28.6003], type: 'stop' },
  { id: 'delhi-8', name: 'Lajpat Nagar Market', coordinates: [77.2431, 28.5677], type: 'stop' },
  { id: 'delhi-9', name: 'Sarojini Nagar Market', coordinates: [77.2006, 28.5753], type: 'stop' },
  { id: 'delhi-10', name: 'Dilli Haat', coordinates: [77.2067, 28.5753], type: 'stop' },

  // Mumbai Local Places
  { id: 'mumbai-1', name: 'Gateway of India', coordinates: [72.8347, 18.9220], type: 'stop' },
  { id: 'mumbai-2', name: 'Marine Drive', coordinates: [72.8239, 18.9434], type: 'stop' },
  { id: 'mumbai-3', name: 'Colaba Causeway', coordinates: [72.8310, 18.9067], type: 'stop' },
  { id: 'mumbai-4', name: 'Linking Road Bandra', coordinates: [72.8310, 19.0544], type: 'stop' },
  { id: 'mumbai-5', name: 'Juhu Beach', coordinates: [72.8265, 19.0990], type: 'stop' },
  { id: 'mumbai-6', name: 'Bandra Kurla Complex', coordinates: [72.8697, 19.0596], type: 'stop' },
  { id: 'mumbai-7', name: 'Powai Lake', coordinates: [72.9050, 19.1197], type: 'stop' },
  { id: 'mumbai-8', name: 'Andheri Station', coordinates: [72.8473, 19.1197], type: 'station' },

  // Bangalore Local Places
  { id: 'bangalore-1', name: 'MG Road Metro Station', coordinates: [77.6033, 12.9716], type: 'station' },
  { id: 'bangalore-2', name: 'Brigade Road', coordinates: [77.6122, 12.9716], type: 'stop' },
  { id: 'bangalore-3', name: 'Commercial Street', coordinates: [77.6122, 12.9816], type: 'stop' },
  { id: 'bangalore-4', name: 'Koramangala', coordinates: [77.6309, 12.9279], type: 'stop' },
  { id: 'bangalore-5', name: 'Indiranagar', coordinates: [77.6408, 12.9719], type: 'stop' },
  { id: 'bangalore-6', name: 'Electronic City', coordinates: [77.6648, 12.8456], type: 'stop' },
  { id: 'bangalore-7', name: 'Whitefield Tech Park', coordinates: [77.7500, 12.9698], type: 'stop' },
  { id: 'bangalore-8', name: 'Cubbon Park', coordinates: [77.5946, 12.9762], type: 'stop' },

  // Chennai Local Places
  { id: 'chennai-1', name: 'Marina Beach', coordinates: [80.2785, 13.0475], type: 'stop' },
  { id: 'chennai-2', name: 'T. Nagar', coordinates: [80.2335, 13.0418], type: 'stop' },
  { id: 'chennai-3', name: 'Anna Nagar', coordinates: [80.2093, 13.0850], type: 'stop' },
  { id: 'chennai-4', name: 'Velachery', coordinates: [80.2201, 12.9759], type: 'stop' },
  { id: 'chennai-5', name: 'OMR IT Corridor', coordinates: [80.2472, 12.8406], type: 'stop' },
  { id: 'chennai-6', name: 'Mylapore', coordinates: [80.2669, 13.0339], type: 'stop' },
  { id: 'chennai-7', name: 'Chennai Central Railway Station', coordinates: [80.2707, 13.0827], type: 'station' },
  { id: 'chennai-8', name: 'Express Avenue Mall', coordinates: [80.2472, 13.0406], type: 'stop' },

  // Hyderabad Local Places
  { id: 'hyderabad-1', name: 'HITEC City', coordinates: [78.3808, 17.4399], type: 'stop' },
  { id: 'hyderabad-2', name: 'Charminar', coordinates: [78.4747, 17.3616], type: 'stop' },
  { id: 'hyderabad-3', name: 'Banjara Hills', coordinates: [78.4482, 17.4126], type: 'stop' },
  { id: 'hyderabad-4', name: 'Jubilee Hills', coordinates: [78.4089, 17.4239], type: 'stop' },
  { id: 'hyderabad-5', name: 'Gachibowli', coordinates: [78.3428, 17.4399], type: 'stop' },
  { id: 'hyderabad-6', name: 'Hussain Sagar Lake', coordinates: [78.4744, 17.4239], type: 'stop' },
  { id: 'hyderabad-7', name: 'Secunderabad Railway Station', coordinates: [78.5014, 17.4399], type: 'station' },
  { id: 'hyderabad-8', name: 'Begumpet Airport', coordinates: [78.4298, 17.2403], type: 'station' },
];

// Combined locations for backward compatibility
export const mockLocations: Location[] = [...metroAvailableCities, ...cityLocations, ...localPlaces, ...metroStationsAndPlaces];

const transportModeColors: Record<TransportMode, string> = {
  metro: '#1e40af',
  bus: '#dc2626',
  train: '#059669',
  auto: '#fbbf24',
  bike: '#ea580c',
  walk: '#6b7280',
  taxi: '#10b981',
  scooter: '#06b6d4',
};

export const transportOperators: TransportOperator[] = [
  // Delhi NCR Operators
  {
    id: 'metro-delhi',
    name: 'Metro Rail Corporation',
    mode: 'metro',
    color: '#1e40af',
    logo: '🚇',
    contact: '+91-11-2341-2345',
    website: 'www.metrorail.com',
    coverage: ['Central City', 'South District', 'North Zone', 'Gurgaon', 'Noida'],
    fleet: [
      {
        vehicleId: 'MR-001',
        capacity: 300,
        currentOccupancy: 180,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'USB', 'Audio', 'CCTV'],
        nextMaintenance: '2024-02-15',
      },
      {
        vehicleId: 'MR-002',
        capacity: 300,
        currentOccupancy: 220,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'USB', 'Audio', 'CCTV'],
        nextMaintenance: '2024-02-20',
      },
    ],
  },
  {
    id: 'bus-delhi',
    name: 'State Transport Corporation',
    mode: 'bus',
    color: '#dc2626',
    logo: '🚌',
    contact: '+91-11-2386-2386',
    website: 'www.statetransport.com',
    coverage: ['All City Areas', 'Inter-state Routes', 'Express Services'],
    fleet: [
      {
        vehicleId: 'STC-101',
        capacity: 50,
        currentOccupancy: 32,
        accessibility: true,
        amenities: ['AC', 'Low Floor', 'GPS', 'CCTV', 'Display'],
        nextMaintenance: '2024-02-10',
      },
      {
        vehicleId: 'STC-102',
        capacity: 50,
        currentOccupancy: 28,
        accessibility: true,
        amenities: ['AC', 'Low Floor', 'GPS', 'CCTV', 'USB'],
        nextMaintenance: '2024-02-12',
      },
    ],
  },

  // Mumbai Operators
  {
    id: 'metro-mumbai',
    name: 'Mumbai Metro Rail Corp',
    mode: 'metro',
    color: '#1e40af',
    logo: '🚇',
    contact: '+91-22-2694-2694',
    website: 'www.mumbaimtero.com',
    coverage: ['Andheri', 'Ghatkopar', 'Versova', 'Colaba', 'Bandra'],
    fleet: [
      {
        vehicleId: 'MM-201',
        capacity: 280,
        currentOccupancy: 150,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'USB', 'Audio', 'CCTV'],
        nextMaintenance: '2024-02-16',
      },
    ],
  },
  {
    id: 'bus-mumbai',
    name: 'BEST (Brihanmumbai Electric Supply)',
    mode: 'bus',
    color: '#dc2626',
    logo: '🚌',
    contact: '+91-22-2414-2414',
    website: 'www.bestundertaking.com',
    coverage: ['South Mumbai', 'Central Mumbai', 'Western Suburbs', 'Eastern Suburbs'],
    fleet: [
      {
        vehicleId: 'BEST-301',
        capacity: 45,
        currentOccupancy: 30,
        accessibility: true,
        amenities: ['AC', 'Low Floor', 'GPS', 'CCTV'],
        nextMaintenance: '2024-02-11',
      },
    ],
  },

  // Bangalore Operators
  {
    id: 'metro-bangalore',
    name: 'Bangalore Metro Rail Corp',
    mode: 'metro',
    color: '#1e40af',
    logo: '🚇',
    contact: '+91-80-2294-2294',
    website: 'www.bmrcl.com',
    coverage: ['MG Road', 'Whitefield', 'Electronic City', 'Airport Line'],
    fleet: [
      {
        vehicleId: 'BM-401',
        capacity: 250,
        currentOccupancy: 120,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'USB', 'Audio'],
        nextMaintenance: '2024-02-17',
      },
    ],
  },
  {
    id: 'bus-bangalore',
    name: 'BMTC (Bangalore Metropolitan Transport)',
    mode: 'bus',
    color: '#dc2626',
    logo: '🚌',
    contact: '+91-80-2287-2287',
    website: 'www.mybmtc.com',
    coverage: ['Tech Parks', 'Airport', 'City Center', 'Outer Ring Road'],
    fleet: [
      {
        vehicleId: 'BMTC-501',
        capacity: 40,
        currentOccupancy: 25,
        accessibility: true,
        amenities: ['AC', 'GPS', 'USB', 'WiFi'],
        nextMaintenance: '2024-02-13',
      },
    ],
  },

  // Chennai Operators
  {
    id: 'metro-chennai',
    name: 'Chennai Metro Rail Ltd',
    mode: 'metro',
    color: '#1e40af',
    logo: '🚇',
    contact: '+91-44-2854-2854',
    website: 'www.chennaimetrorail.org',
    coverage: ['Airport', 'Central', 'Beach', 'IT Corridor'],
    fleet: [
      {
        vehicleId: 'CM-601',
        capacity: 270,
        currentOccupancy: 140,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'USB', 'Audio'],
        nextMaintenance: '2024-02-18',
      },
    ],
  },
  {
    id: 'bus-chennai',
    name: 'MTC (Metropolitan Transport Corporation)',
    mode: 'bus',
    color: '#dc2626',
    logo: '🚌',
    contact: '+91-44-2561-2561',
    website: 'www.mtcbus.org',
    coverage: ['T.Nagar', 'Anna Nagar', 'OMR', 'GST Road'],
    fleet: [
      {
        vehicleId: 'MTC-701',
        capacity: 50,
        currentOccupancy: 35,
        accessibility: true,
        amenities: ['AC', 'GPS', 'Low Floor'],
        nextMaintenance: '2024-02-14',
      },
    ],
  },

  // Hyderabad Operators
  {
    id: 'metro-hyderabad',
    name: 'Hyderabad Metro Rail',
    mode: 'metro',
    color: '#1e40af',
    logo: '🚇',
    contact: '+91-40-2020-2020',
    website: 'www.ltmetro.com',
    coverage: ['HITEC City', 'Gachibowli', 'Secunderabad', 'Airport'],
    fleet: [
      {
        vehicleId: 'HM-801',
        capacity: 290,
        currentOccupancy: 160,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'USB', 'Audio'],
        nextMaintenance: '2024-02-19',
      },
    ],
  },
  {
    id: 'bus-hyderabad',
    name: 'TSRTC (Telangana State Road Transport)',
    mode: 'bus',
    color: '#dc2626',
    logo: '🚌',
    contact: '+91-40-2461-2461',
    website: 'www.tsrtc.telangana.gov.in',
    coverage: ['IT Corridor', 'Old City', 'Jubilee Hills', 'Banjara Hills'],
    fleet: [
      {
        vehicleId: 'TSRTC-901',
        capacity: 45,
        currentOccupancy: 28,
        accessibility: true,
        amenities: ['AC', 'GPS', 'USB'],
        nextMaintenance: '2024-02-15',
      },
    ],
  },

  // Andhra Pradesh Operators
  {
    id: 'train-ap',
    name: 'South Central Railway',
    mode: 'train',
    color: '#059669',
    logo: '🚄',
    contact: '+91-866-2574-2574',
    website: 'www.scr.indianrailways.gov.in',
    coverage: ['Tenali', 'Guntur', 'Vijayawada', 'Hyderabad', 'Chennai'],
    fleet: [
      {
        vehicleId: 'SCR-1001',
        capacity: 400,
        currentOccupancy: 280,
        accessibility: true,
        amenities: ['WiFi', 'AC', 'Food', 'Power', 'Bedding'],
        nextMaintenance: '2024-03-01',
      },
      {
        vehicleId: 'SCR-1002',
        capacity: 350,
        currentOccupancy: 200,
        accessibility: true,
        amenities: ['AC', 'Food', 'Power'],
        nextMaintenance: '2024-03-05',
      },
    ],
  },
  {
    id: 'bus-ap',
    name: 'APSRTC (Andhra Pradesh State Road Transport)',
    mode: 'bus',
    color: '#dc2626',
    logo: '🚌',
    contact: '+91-866-2430-2430',
    website: 'www.apsrtc.gov.in',
    coverage: ['Tenali', 'Guntur', 'Vijayawada', 'Hyderabad', 'Chennai'],
    fleet: [
      {
        vehicleId: 'APSRTC-1101',
        capacity: 50,
        currentOccupancy: 32,
        accessibility: true,
        amenities: ['AC', 'GPS', 'Reclining Seats', 'Entertainment'],
        nextMaintenance: '2024-02-12',
      },
      {
        vehicleId: 'APSRTC-1102',
        capacity: 45,
        currentOccupancy: 28,
        accessibility: true,
        amenities: ['AC', 'GPS', 'USB'],
        nextMaintenance: '2024-02-14',
      },
    ],
  },

  // Universal Operators (Available in all cities)
  {
    id: 'auto-universal',
    name: 'Auto Rickshaw Services',
    mode: 'auto',
    color: '#fbbf24',
    logo: '🛺',
    contact: '+91-80-4718-4718',
    website: 'www.autorickshaw.com',
    coverage: ['Local Areas', 'Short Distance', 'Last Mile Connectivity'],
    fleet: [
      {
        vehicleId: 'AR-2001',
        capacity: 3,
        currentOccupancy: 0,
        accessibility: false,
        amenities: ['Meter', 'Digital Pay', 'GPS'],
      },
      {
        vehicleId: 'AR-2002',
        capacity: 3,
        currentOccupancy: 2,
        accessibility: false,
        amenities: ['Meter', 'Digital Pay', 'GPS'],
      },
    ],
  },
  {
    id: 'bike-universal',
    name: 'Bike Share Network',
    mode: 'bike',
    color: '#ea580c',
    logo: '🚲',
    contact: '+91-80-4718-4718',
    website: 'www.bikeshare.com',
    coverage: ['Metro Stations', 'Commercial Areas', 'Universities', 'Parks'],
    fleet: [
      {
        vehicleId: 'BS-3001',
        capacity: 1,
        currentOccupancy: 0,
        accessibility: false,
        amenities: ['GPS', 'Mobile App', 'QR Unlock', 'Basket'],
      },
      {
        vehicleId: 'BS-3002',
        capacity: 1,
        currentOccupancy: 0,
        accessibility: false,
        amenities: ['GPS', 'Mobile App', 'QR Unlock'],
      },
    ],
  },
  {
    id: 'taxi-universal',
    name: 'Premium Cab Services',
    mode: 'taxi',
    color: '#10b981',
    logo: '🚗',
    contact: '+91-80-4718-1111',
    website: 'www.premiumcabs.com',
    coverage: ['City Wide', 'Airport Transfers', '24/7 Service', 'Outstation'],
    fleet: [
      {
        vehicleId: 'PC-4001',
        capacity: 4,
        currentOccupancy: 0,
        accessibility: true,
        amenities: ['AC', 'Digital Pay', 'GPS', 'Music', 'Water'],
      },
      {
        vehicleId: 'PC-4002',
        capacity: 4,
        currentOccupancy: 2,
        accessibility: true,
        amenities: ['AC', 'Digital Pay', 'GPS', 'Phone Charger'],
      },
    ],
  },
];

const createMockRoute = (
  mode: TransportMode,
  operator: string,
  origin: Location,
  destination: Location,
  departureTime: string,
  arrivalTime: string,
  fare: number,
  duration: number
): Route => {
  const operatorData = transportOperators.find(op => op.name === operator);
  const vehicleDetails = operatorData?.fleet[Math.floor(Math.random() * operatorData.fleet.length)] || {
    vehicleId: 'UNKNOWN',
    capacity: 50,
    currentOccupancy: 25,
    accessibility: true,
    amenities: ['Basic Service'],
  };

  return {
    id: `route-${mode}-${origin.id}-${destination.id}-${Date.now()}`,
    mode,
    operator,
    departure: {
      location: origin,
      time: departureTime,
      platform: mode === 'metro' || mode === 'train' ? `Platform ${Math.floor(Math.random() * 10) + 1}` : undefined,
    },
    arrival: {
      location: destination,
      time: arrivalTime,
      platform: mode === 'metro' || mode === 'train' ? `Platform ${Math.floor(Math.random() * 10) + 1}` : undefined,
    },
    fare,
    duration,
    stops: [],
    color: transportModeColors[mode],
    vehicleDetails,
  };
};

// Generate comprehensive journey data across all Indian states
export const mockJourneys: Journey[] = [
  // Metro routes (only between metro-available cities)
  {
    id: 'journey-metro-delhi-mumbai',
    origin: metroAvailableCities.find(loc => loc.name === 'Delhi')!,
    destination: metroAvailableCities.find(loc => loc.name === 'Mumbai')!,
    date: '',
    time: '',
    totalFare: 25.00,
    totalDuration: 45,
    transfers: 0,
    routes: [
      createMockRoute('metro', 'Metro Rail Corporation', metroAvailableCities.find(loc => loc.name === 'Delhi')!, metroAvailableCities.find(loc => loc.name === 'Mumbai')!, '09:00', '09:45', 25.00, 45),
    ],
  },
  {
    id: 'journey-metro-bangalore-chennai',
    origin: metroAvailableCities.find(loc => loc.name === 'Bengaluru')!,
    destination: metroAvailableCities.find(loc => loc.name === 'Chennai')!,
    date: '',
    time: '',
    totalFare: 22.00,
    totalDuration: 35,
    transfers: 0,
    routes: [
      createMockRoute('metro', 'Bangalore Metro Rail Corp', metroAvailableCities.find(loc => loc.name === 'Bengaluru')!, metroAvailableCities.find(loc => loc.name === 'Chennai')!, '09:00', '09:35', 22.00, 35),
    ],
  },

  // Bus routes (all cities)
  {
    id: 'journey-bus-delhi-bangalore',
    origin: cityLocations.find(loc => loc.name === 'Delhi')!,
    destination: cityLocations.find(loc => loc.name === 'Bangalore')!,
    date: '',
    time: '',
    totalFare: 18.75,
    totalDuration: 55,
    transfers: 0,
    routes: [
      createMockRoute('bus', 'State Transport Corporation', cityLocations.find(loc => loc.name === 'Delhi')!, cityLocations.find(loc => loc.name === 'Bangalore')!, '09:10', '10:05', 18.75, 55),
    ],
  },

  // Andhra Pradesh Routes (Tenali-Guntur-Vijayawada)
  {
    id: 'journey-ap-train-1',
    origin: cityLocations.find(loc => loc.name === 'Tenali')!,
    destination: cityLocations.find(loc => loc.name === 'Guntur')!,
    date: '',
    time: '',
    totalFare: 15.00,
    totalDuration: 25,
    transfers: 0,
    routes: [
      createMockRoute('train', 'South Central Railway', cityLocations.find(loc => loc.name === 'Tenali')!, cityLocations.find(loc => loc.name === 'Guntur')!, '09:00', '09:25', 15.00, 25),
    ],
  },
  {
    id: 'journey-ap-train-2',
    origin: cityLocations.find(loc => loc.name === 'Guntur')!,
    destination: cityLocations.find(loc => loc.name === 'Vijayawada')!,
    date: '',
    time: '',
    totalFare: 18.00,
    totalDuration: 30,
    transfers: 0,
    routes: [
      createMockRoute('train', 'South Central Railway', cityLocations.find(loc => loc.name === 'Guntur')!, cityLocations.find(loc => loc.name === 'Vijayawada')!, '09:30', '10:00', 18.00, 30),
    ],
  },
  {
    id: 'journey-ap-bus-1',
    origin: cityLocations.find(loc => loc.name === 'Tenali')!,
    destination: cityLocations.find(loc => loc.name === 'Guntur')!,
    date: '',
    time: '',
    totalFare: 12.00,
    totalDuration: 35,
    transfers: 0,
    routes: [
      createMockRoute('bus', 'APSRTC (Andhra Pradesh State Road Transport)', cityLocations.find(loc => loc.name === 'Tenali')!, cityLocations.find(loc => loc.name === 'Guntur')!, '09:15', '09:50', 12.00, 35),
    ],
  },
  {
    id: 'journey-ap-bus-2',
    origin: cityLocations.find(loc => loc.name === 'Guntur')!,
    destination: cityLocations.find(loc => loc.name === 'Vijayawada')!,
    date: '',
    time: '',
    totalFare: 14.00,
    totalDuration: 40,
    transfers: 0,
    routes: [
      createMockRoute('bus', 'APSRTC (Andhra Pradesh State Road Transport)', cityLocations.find(loc => loc.name === 'Guntur')!, cityLocations.find(loc => loc.name === 'Vijayawada')!, '10:00', '10:40', 14.00, 40),
    ],
  },

  // Universal Auto/Taxi/Bike routes (available in all cities)
  {
    id: 'journey-auto-universal-1',
    origin: localPlaces.find(loc => loc.id === 'delhi-1')!,
    destination: localPlaces.find(loc => loc.id === 'delhi-7')!,
    date: '',
    time: '',
    totalFare: 25.00,
    totalDuration: 12,
    transfers: 0,
    routes: [
      createMockRoute('auto', 'Auto Rickshaw Services', localPlaces.find(loc => loc.id === 'delhi-1')!, localPlaces.find(loc => loc.id === 'delhi-7')!, '09:00', '09:12', 25.00, 12),
    ],
  },
  {
    id: 'journey-bike-universal-1',
    origin: localPlaces.find(loc => loc.id === 'bangalore-1')!,
    destination: localPlaces.find(loc => loc.id === 'bangalore-4')!,
    date: '',
    time: '',
    totalFare: 8.00,
    totalDuration: 15,
    transfers: 0,
    routes: [
      createMockRoute('bike', 'Bike Share Network', localPlaces.find(loc => loc.id === 'bangalore-1')!, localPlaces.find(loc => loc.id === 'bangalore-4')!, '09:00', '09:15', 8.00, 15),
    ],
  },
  {
    id: 'journey-taxi-universal-1',
    origin: localPlaces.find(loc => loc.id === 'mumbai-8')!,
    destination: localPlaces.find(loc => loc.id === 'mumbai-1')!,
    date: '',
    time: '',
    totalFare: 45.00,
    totalDuration: 35,
    transfers: 0,
    routes: [
      createMockRoute('taxi', 'Premium Cab Services', localPlaces.find(loc => loc.id === 'mumbai-8')!, localPlaces.find(loc => loc.id === 'mumbai-1')!, '09:00', '09:35', 45.00, 35),
    ],
  },

  // Inter-state long distance routes
  {
    id: 'journey-interstate-train-1',
    origin: cityLocations.find(loc => loc.name === 'Delhi')!,
    destination: cityLocations.find(loc => loc.name === 'Mumbai')!,
    date: '',
    time: '',
    totalFare: 450.00,
    totalDuration: 960, // 16 hours
    transfers: 0,
    routes: [
      createMockRoute('train', 'Indian Railways Express', cityLocations.find(loc => loc.name === 'Delhi')!, cityLocations.find(loc => loc.name === 'Mumbai')!, '20:00', '12:00', 450.00, 960),
    ],
  },
  {
    id: 'journey-interstate-bus-1',
    origin: cityLocations.find(loc => loc.name === 'Bangalore')!,
    destination: cityLocations.find(loc => loc.name === 'Chennai')!,
    date: '',
    time: '',
    totalFare: 180.00,
    totalDuration: 360, // 6 hours
    transfers: 0,
    routes: [
      createMockRoute('bus', 'Karnataka State Road Transport', cityLocations.find(loc => loc.name === 'Bangalore')!, cityLocations.find(loc => loc.name === 'Chennai')!, '22:00', '04:00', 180.00, 360),
    ],
  },
];

export const mockLiveUpdates: LiveUpdate[] = [
  {
    routeId: 'route-metro-1-2',
    type: 'delay',
    message: 'Service delayed by 5 minutes due to signal maintenance',
    severity: 'medium',
    timestamp: new Date().toISOString(),
  },
  {
    routeId: 'route-bus-2-3',
    type: 'service_disruption',
    message: 'Route modified due to road construction on Ring Road',
    severity: 'low',
    timestamp: new Date().toISOString(),
  },
  {
    routeId: 'route-train-1-3',
    type: 'platform_change',
    message: 'Departure moved from Platform 3 to Platform 5',
    severity: 'medium',
    timestamp: new Date().toISOString(),
  },
  {
    routeId: 'route-ap-train-1',
    type: 'delay',
    message: 'Tenali-Guntur express delayed by 10 minutes due to track maintenance',
    severity: 'medium',
    timestamp: new Date().toISOString(),
  },
  {
    routeId: 'route-mumbai-metro-1',
    type: 'service_disruption',
    message: 'Limited service on Line 1 due to technical issues',
    severity: 'high',
    timestamp: new Date().toISOString(),
  },
];