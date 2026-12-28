/* English copy for /en/activity and /en/shopping cards.
   Keyed by the Korean data's id. Internal region/category values stay Korean so
   filtering, sorting and the shopping checklist keys match the Korean pages. */
(function (root) {
  const DATA = {
 "activity": {
  "2": {
   "name": "Kavalan Whisky Distillery",
   "hint": "About 20 min by car from Yilan Station (TRA)",
   "review": "Worth the visit, and admission is free — recommended."
  },
  "7": {
   "name": "Gravity Ballet",
   "hint": "About 8 min walk from Ximen Station Exit 4 or Taipei Main Station",
   "review": "Joined an intermediate class without booking and had a great time; the instructor communicated in English."
  },
  "11": {
   "name": "Popo Diving (Xiaoliuqiu)",
   "hint": "Near Baishawei Harbor, Xiaoliuqiu (about 25 min by boat from Donggang Harbor)",
   "review": "Run by Koreans, so it felt reassuring, and visibility on the 1:1 discovery dive was great. Fine even if you can't swim."
  },
  "13": {
   "name": "Angels & Demons Animal Cafe",
   "hint": "Near Qianjin and Central Park MRT stations, Kaohsiung (Zhonghua 3rd Rd)",
   "review": "Spent 2–3 hours feeding capybaras and other animals and coloring an eco bag — a nice plan for departure day."
  },
  "17": {
   "name": "SNAPPP",
   "hint": "About 5 min walk from Shuanglian Station Exit 1 (Chifeng St)",
   "review": "The mahjong-themed sets were cute and the colors came out great."
  },
  "19": {
   "name": "Liuzhixia Shrimp Fishing (Ruyi)",
   "hint": "About 8 min by car from Jiaoxi Station (TRA)",
   "review": "The water was clear so the shrimp bit well, and grilling our catch was fun. Rent fewer rods than people."
  },
  "36": {
   "name": "Jiu Zhen Nan Han Bing Culture Museum",
   "hint": "2 min walk from Kaohsiung MRT Daliao Station (OT1) Exit 1",
   "review": "A pastry-making class run in English — easy to follow the instructions, and they packed up the baked pastries too. Very satisfying."
  },
  "37": {
   "name": "Kuo Yuan Ye Pineapple Cake Workshop",
   "hint": "About 10 min walk from Shilin Station Exit 1 (Shilin branch)",
   "review": "Made pineapple cakes from scratch, starting with the dough, and even tried on traditional costumes — a rewarding time with my child."
  },
  "38": {
   "name": "Ximending Cooking DIY Class",
   "hint": "Near Ximen Station (Zhongshan branch: 5 min walk from Zhongshan Station Exit 6)",
   "review": "Fun making nougat crackers myself while following a video with Korean subtitles."
  },
  "44": {
   "name": "Linny's Mini Garden",
   "hint": "About 5 min walk from Neiwei Arts Center (same address as Neiwei Night Market, No. 1488, Zili 4th Rd, Gushan District)",
   "review": "A terrarium studio where you arrange small plants inside glass jars. Book ahead for DIY classes and custom pieces."
  },
  "48": {
   "name": "Shifen Sky Lantern (Jiarong Mama Sky Lantern)",
   "hint": "Right in front of Shifen Station · Shifen Old Street sky lantern street",
   "review": "Shifen's signature experience: write a wish and release your own sky lantern right in front of Shifen Station."
  },
  "22": {
   "name": "Wulai Full Moon Spa",
   "hint": "Near Wulai Old Street and the bus terminus",
   "review": "Every room has natural hot spring water, and breakfast and dinner are included — great value, clean, and my skin felt silky. I'd go back."
  },
  "23": {
   "name": "Beitou Sweetme Hotspring Resort",
   "hint": "About 3 min walk from Xinbeitou Station (No. 224, Guangming Rd)",
   "review": "Good value, and the sulfur water in the in-room tub was much better than the public bath. Best to avoid Mondays."
  },
  "24": {
   "name": "Forest Bath Hot Spring",
   "hint": "About 7 min walk from Jiaoxi Station (TRA) (Jiaoxi Hot Spring Park)",
   "review": "Took a bus from Taipei (about 1 hour) and entered with a Klook voucher. The outdoor hot spring, set like a forest, was wonderful."
  },
  "25": {
   "name": "Macao Huayicun Hot Spring, Yangmingshan",
   "hint": "Around the Yangmingshan flower clock and Zhuzihu (by bus or car)",
   "review": "The best hot spring I've tried in Taiwan — NT$300 per person for three pools at different temperatures plus a mud pool."
  },
  "26": {
   "name": "Spring City Resort",
   "hint": "About 8 min by car from Xinbeitou Station (on the Youya Rd hillside)",
   "review": "A richly sulfurous hot spring, great for treating your skin, and the outdoor pools look especially lovely at night."
  },
  "27": {
   "name": "Jiaoxi Tangweigou Doctor Fish",
   "hint": "About 7 min walk from Jiaoxi Station (TRA) (Tangweigou Park)",
   "review": "NT$100 for adults with no time limit, and the fish are big — fun and recommended."
  },
  "28": {
   "name": "Wulai Free Riverside Hot Spring (Biyao)",
   "hint": "Past Wulai Old Street by the river (toward the Bus 849 terminus)",
   "review": "Took Bus 849 and enjoyed the free riverside hot spring for an hour — very unique and lovely."
  },
  "29": {
   "name": "Volando Urai Spring Spa & Resort",
   "hint": "About 12 min walk from the Wulai bus stop (Sec. 5, Xinyi Rd)",
   "review": "Booked a private room through KKday for about ₩45,000 and enjoyed 90 relaxed minutes — more satisfying than Beitou."
  },
  "30": {
   "name": "Sichongxi Qingquan Japanese Hot Spring",
   "hint": "About 10 min by car from Checheng, Pingtung (on the way to Kenting)",
   "review": "Stopped on the way to Kenting and relaxed with family in a small, simple Japanese-style hot spring house."
  },
  "31": {
   "name": "Hotel Royal Beitou",
   "hint": "1 min walk across from Xinbeitou Station",
   "review": "Easy to reach right across from Xinbeitou Station, and both the in-room hot spring tub and the 12th-floor public bath were satisfying."
  },
  "32": {
   "name": "Orient Hotel Jiaoxi",
   "hint": "About 15 min walk from Jiaoxi Station (TRA)",
   "review": "The hot spring water is excellent, and breakfast runs until 13:30, so we could enjoy the baths at leisure even after check-out."
  },
  "33": {
   "name": "Yangmingshan Lengshuikeng Hot Spring",
   "hint": "In front of the Lengshuikeng stop, Yangmingshan (Bus 1717)",
   "review": "Took Bus 1717 and enjoyed a quiet, free foot bath and hot spring soak."
  },
  "34": {
   "name": "Huangchi Hot Spring",
   "hint": "About 15–20 min by shuttle or bus from Beitou or Shipai Station",
   "review": "The facilities are dated, but the sulfur water quality is excellent — a good fit if you care most about the water."
  },
  "35": {
   "name": "Grand View Resort Beitou",
   "hint": "About 8 min by car from Xinbeitou Station (No. 30, Youya Rd)",
   "review": "On weekdays the public bath is NT$1,600 per person for 4 hours. The sulfur smell is strong, and the ondol rooms and snacks are well done."
  },
  "45": {
   "name": "Jiaoxi Four Seasons Hot Spring",
   "hint": "About 11 min walk from Jiaoxi Station (Ln. 1, Chongxiao Rd)",
   "review": "A walk-in day-use hot spring in Jiaoxi with spacious private tubs for two (50 min), a public bath with no time limit, and free parking."
  },
  "6": {
   "name": "988 Massage",
   "hint": "2 min walk from Ximen Station Exit 1",
   "review": "Foot bath plus neck and shoulders, 40 min for NT$600. Firm pressure felt great — I'll be back."
  },
  "15": {
   "name": "Oriental Foot Massage",
   "hint": "About 7 min walk from Ximen Station Exit 6 (Sec. 2, Hankou St)",
   "review": "Saw therapist No. 23 five days in a row, and even my knees felt better. 50 min for NT$700."
  },
  "20": {
   "name": "GENKI Massage",
   "hint": "About 6 min walk from Ximen Station Exit 6 (No. 109, Emei St)",
   "review": "Clean, with comfortable recliner chairs, and the feet-and-back course ended with a warm towel — truly relaxing."
  },
  "39": {
   "name": "Kimura SPA",
   "hint": "About 4 min walk from Shuanglian Station Exit 2",
   "review": "A refreshing massage, and the friendly owner let me pay with EasyCard (5% surcharge)."
  },
  "40": {
   "name": "Jichuan Wellness Center",
   "hint": "Behind Taipei Main Station · about 8 min walk from Zhongshan Station",
   "review": "Got a 90-min full-body massage for NT$1,500 behind Main Station, paid with EasyCard, and shook off all my travel fatigue."
  },
  "41": {
   "name": "Liangzu Wellness Center",
   "hint": "About 5 min walk from Ximen Station Exit 4 (No. 109, Yanping S Rd)",
   "review": "Had a 60-min feet, neck and shoulder massage in Ximen — the most refreshing I've ever had, and they understood Korean well."
  },
  "46": {
   "name": "Tianxi Hair Salon",
   "hint": "About 6 min walk from Taipei Main Station (Exit Z4) (4F, No. 43, Sec. 1, Chongqing S Rd)",
   "review": "A Taiwanese sit-down shampoo salon popular with Korean travelers, known for shoulder and scalp massages and fun foam hair styling."
  },
  "47": {
   "name": "Zhonghua Wellness Center",
   "hint": "About 6 min walk from Longshan Temple Station Exit 1 (No. 24-2, Huaxi St, Wanhua District)",
   "review": "A foot massage wellness center on the Huaxi Street tourist night market lane, open daily 12:00–23:30, with booking via official LINE."
  },
  "12": {
   "name": "Yehliu, Shifen & Jiufen Bus Tour (Klook)",
   "hint": "Bus tour meeting and departing from Taipei Main Station",
   "review": "Loved the Shifen sky lantern and the chicken-wing fried rice. Satisfying, but once is enough. Bring motion-sickness medicine."
  },
  "16": {
   "name": "Leofoo Village Theme Park",
   "hint": "About 1 hour by bus or car from Taipei (Guanxi, Hsinchu)",
   "review": "No lines even on a Sunday, and the kids had a blast on the Running Man roller coaster and at the safari."
  },
  "49": {
   "name": "Yoshan Tea Bubble Tea DIY",
   "hint": "About 5 min walk from Dongmen Station Exit 5 (No. 5, Ln. 7, Lishui St, near Yongkang Street)",
   "review": "Taste Taiwanese teas and blend your own bubble tea to suit your taste — a fun way to enjoy tea culture and drink-making together."
  },
  "50": {
   "name": "Lykke Handcrafts Studio Candle Making",
   "hint": "About 10 min walk from Beimen Station (4F, Yongle Market on Dihua Street)",
   "review": "A studio where you make candles shaped like bubble tea or xiaolongbao — turn Taiwanese snacks into keepsake souvenirs."
  },
  "51": {
   "name": "Wooderful Life Huashan Music Box DIY",
   "hint": "About 5–8 min walk from Zhongxiao Xinsheng Station (Huashan 1914 Creative Park)",
   "review": "Choose wooden decorations and a melody to assemble your own music box — a nice souvenir to make with kids."
  },
  "52": {
   "name": "Xinwang Jici Pottery Workshop",
   "hint": "About 10–15 min walk from Yingge Station (TRA) (No. 81, Jianshanpu Rd, Yingge Ceramics Old Street)",
   "review": "Choose between hand-building clay or throwing a mug on the wheel, and there are ceramic painting sessions too."
  },
  "53": {
   "name": "Maokong Hongmuwu Tea Sealing",
   "hint": "About 6–8 min walk from Maokong Station on the Maokong Gondola (No. 31, Ln. 38, Sec. 3, Zhinan Rd)",
   "review": "Pack Maokong tieguanyin tea leaves together with a letter you write yourself — easy to combine with the gondola ride and a teahouse visit."
  },
  "54": {
   "name": "Tako Handmade Leather Craft",
   "hint": "About 7 min walk from Beimen Station (2F, No. 22, Ln. 14, Sec. 1, Dihua St)",
   "review": "Make leather goods such as key rings or card holders yourself, and take your finished piece home the same day."
  },
  "55": {
   "name": "Ermao Silver Ring Workshop",
   "hint": "About 4 min walk from Xinpu Station Exit 3 (No. 10, Aly. 8, Ln. 226, Sec. 2, Minsheng Rd)",
   "review": "Stamp patterns into silver clay and pick gemstones to make your own ring; classes run even for a single person."
  },
  "56": {
   "name": "LFP Fragrance & Perfume Lab",
   "hint": "About 6 min walk from Taipei City Hall Station (No. 12, Ln. 553, Sec. 4, Zhongxiao E Rd, near Songshan Cultural Park)",
   "review": "Smell a range of scents and blend a perfume to match your taste — naming your finished fragrance is part of the fun."
  },
  "57": {
   "name": "LIKEDO Wool Felt Handmade Soap",
   "hint": "About 14 min walk from Guting Station Exit 9 (No. 370, Sec. 1, Tingzhou Rd, Zhongzheng District)",
   "review": "A workshop where you wrap handmade soap in wool felt — a practical souvenir you make yourself."
  },
  "58": {
   "name": "Cong Baobao Experience Farm",
   "hint": "Bus 1794C from Luodong Transfer Station to Shanggui stop, then about 10 min walk (No. 79, Sec. 3, Dade Rd, Sanxing)",
   "review": "Pull and wash Sanxing scallions and make scallion pancakes on the farm; you can also join just the pancake-making part."
  },
  "59": {
   "name": "Chun Shui Tang Dadun Bubble Tea DIY",
   "hint": "At the start of Jingming 1st Street (about 15 min walk from Taichung MRT City Hall Station, No. 9, Dadun 19th St)",
   "review": "Make your own bubble tea at Chun Shui Tang, the inventor of pearl milk tea; the workshop must be booked separately from a regular meal visit."
  },
  "60": {
   "name": "Taiwan Tea Company Yongkang Street Tea Tasting",
   "hint": "About 2 min walk from Dongmen Station Exit 5 (2F, No. 186, Sec. 2, Xinyi Rd)",
   "review": "Taste Taiwanese teas and learn to brew them yourself — easy to pair with a Yongkang Street food walk."
  },
  "61": {
   "name": "Water House Hot Spring",
   "hint": "About 8–10 min walk from Xinbeitou Station (No. 248, Guangming Rd)",
   "review": "Choose between public baths and private tubs — a good option when you want a hot spring visit without staying overnight."
  },
  "62": {
   "name": "Beitou Radium Kagaya Hot Spring",
   "hint": "About 5–10 min walk from Xinbeitou Station (No. 236, Guangming Rd)",
   "review": "Private hot spring rooms with a Japanese-style relaxation area; packages that include a meal are available for a leisurely break."
  },
  "63": {
   "name": "Sun Moon Lake SUP Experience",
   "hint": "Meet at the lakeside on Sun Moon Lake (about 1 hr 30 min by bus or car from Taichung Station or HSR Taichung Station)",
   "review": "Paddleboard on Sun Moon Lake with a professional coach — easy to enjoy even for beginners."
  },
  "64": {
   "name": "Today Chi Pao Experience",
   "hint": "About 3 min walk from Bopiliao Historic Block (about 5 min walk from Longshan Temple Station Exit 3, No. 265, Kunming St)",
   "review": "Pick a qipao, dress up and take photos — enjoy it together with the old-street atmosphere of nearby Bopiliao."
  }
 },
 "shopping": {
  "1": {
   "name": "Kuang Nan Wholesale Xuchang Branch",
   "hint": "About 3 min walk from Taipei Main Station (Exit Z4) (No. 36, Xuchang St)",
   "review": "A huge stationery selection. Cards aren't accepted — EasyCard or cash only.",
   "tip": "Stationery",
   "item_tip": "Stationery",
   "location_hint": "About 3 min walk from Taipei Main Station (Exit Z4) (No. 36, Xuchang St)"
  },
  "2": {
   "name": "LaLaport Nangang",
   "hint": "About 5 min walk from Nangang Exhibition Center or Nangang Software Park MRT stations",
   "review": "Hardly any Korean visitors, and the LEGO Store is well stocked, so it's good with kids. Costco and LOPIA are nearby too.",
   "tip": "LEGO Store and more",
   "item_tip": "LEGO Store and more",
   "location_hint": "About 5 min walk from Nangang Exhibition Center or Nangang Software Park MRT stations"
  },
  "3": {
   "name": "POP MART Vending Machine (in front of Chun Shui Tang Xinban)",
   "hint": "In front of Chun Shui Tang Xinban branch, Banqiao Station (Xinban Special District)",
   "review": "Got a Teletubbies figure for about ₩19,000–20,000, and it's genuine, so I recommend buying from the machine.",
   "tip": "Teletubbies figures",
   "item_tip": "Teletubbies figures",
   "location_hint": "In front of Chun Shui Tang Xinban branch, Banqiao Station (Xinban Special District)"
  },
  "4": {
   "name": "Wooderful Life Huashan 1914",
   "hint": "Inside Huashan 1914 · about 5 min walk from Zhongxiao Xinsheng Station Exit 1",
   "review": "Bought a mini figure at Huashan 1914 and assembled it in the shop — the staff kindly helped with everything.",
   "tip": "Mini figures · music boxes",
   "item_tip": "Mini figures · music boxes",
   "location_hint": "Inside Huashan 1914 · about 5 min walk from Zhongxiao Xinsheng Station Exit 1"
  },
  "5": {
   "name": "Jiu Da Da Liquor",
   "hint": "Liquor specialist in central Taipei (check the branch before visiting)",
   "review": "With a 2.5% YouTube subscriber discount plus tax refund, I bought four bottles of whisky for NT$12,900 — a great deal.",
   "tip": "Johnnie Walker Blue · Royal Salute · Glenfiddich",
   "item_tip": "Johnnie Walker Blue · Royal Salute · Glenfiddich",
   "location_hint": "Liquor specialist in central Taipei (check the branch before visiting)"
  },
  "6": {
   "name": "LOPIA Miramar Branch",
   "hint": "Basement of Miramar Mall, near Jiannan Rd MRT Station",
   "review": "In the Miramar basement; the Meltykiss were sold out, but I was happy enough to buy two cheesecakes.",
   "tip": "Cheesecake · mochi · wagyu · sushi",
   "item_tip": "Cheesecake · mochi · wagyu · sushi",
   "location_hint": "Basement of Miramar Mall, near Jiannan Rd MRT Station"
  },
  "7": {
   "name": "Jue Lin Nuts Dihua Main Store",
   "hint": "Central Dihua Street (No. 89, Sec. 1, Dihua St) · about 10 min walk from Beimen Station",
   "review": "The nut brittle isn't soggy or too sweet, so I came back again this year and only regretted buying just two packs.",
   "tip": "Peanut, cashew and almond brittle",
   "item_tip": "Peanut, cashew and almond brittle",
   "location_hint": "Central Dihua Street (No. 89, Sec. 1, Dihua St) · about 10 min walk from Beimen Station"
  },
  "8": {
   "name": "Swiidom Yongkang Street",
   "hint": "Yongkang Street area · about 4 min walk from Dongmen Station Exit 5",
   "review": "Waited 30 minutes, but the chewy nougat with sweet-salty crackers was delicious, and the coffee flavor was the best.",
   "tip": "Original and coffee nougat crackers",
   "item_tip": "Original and coffee nougat crackers",
   "location_hint": "Yongkang Street area · about 4 min walk from Dongmen Station Exit 5"
  },
  "9": {
   "name": "La Petite Perle",
   "hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5",
   "review": "Bought right away with no wait — chewy yet fluffy texture. Recommended.",
   "tip": "Original and scallion nougat crackers",
   "item_tip": "Original and scallion nougat crackers",
   "location_hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5"
  },
  "10": {
   "name": "Jia Pin Liquor Yongkang Street",
   "hint": "Yongkang Street area · about 4 min walk from Dongmen Station Exit 5",
   "review": "Waited 30–40 minutes, but bought three bottles including Yamazaki 12 at a good price, with tax refund and an extra 2% cash discount.",
   "tip": "Yamazaki 12 · Hibiki · Kavalan Solist",
   "item_tip": "Yamazaki 12 · Hibiki · Kavalan Solist",
   "location_hint": "Yongkang Street area · about 4 min walk from Dongmen Station Exit 5"
  },
  "11": {
   "name": "Jia Vin Bakery",
   "hint": "Ximending area · about 6 min walk from Ximen Station Exit 6",
   "review": "A subtle coffee aroma, and the line was short, so I could buy quickly at the Ximending branch.",
   "tip": "Coffee nougat crackers",
   "item_tip": "Coffee nougat crackers",
   "location_hint": "Ximending area · about 6 min walk from Ximen Station Exit 6"
  },
  "12": {
   "name": "St. Peter Yongkang Street",
   "hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5",
   "review": "Went early in the morning when it was quiet, tasted several flavors, and picked a nougat cracker with a gentle coffee aroma.",
   "tip": "Coffee nougat crackers",
   "item_tip": "Coffee nougat crackers",
   "location_hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5"
  },
  "13": {
   "name": "L'Atelier Lotus",
   "hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5",
   "review": "Waited 10–15 minutes, but the fluffy texture straight from the fridge was excellent.",
   "tip": "Scallion nougat crackers",
   "item_tip": "Scallion nougat crackers",
   "location_hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5"
  },
  "14": {
   "name": "Misty Jiufen",
   "hint": "Near the entrance to Jiufen Old Street",
   "review": "Individually wrapped, so easy to share, and the nougat was the chewiest of everything I bought.",
   "tip": "Individually wrapped scallion nougat crackers",
   "item_tip": "Individually wrapped scallion nougat crackers",
   "location_hint": "Near the entrance to Jiufen Old Street"
  },
  "15": {
   "name": "Futian Yifang",
   "hint": "Near Ningxia Night Market · about 10 min walk from Shuanglian Station",
   "review": "You can buy single pieces near Ningxia Night Market, and the filling is generous — I always want to buy more when I'm in Taiwan.",
   "tip": "Single pineapple cakes",
   "item_tip": "Single pineapple cakes",
   "location_hint": "Near Ningxia Night Market · about 10 min walk from Shuanglian Station"
  },
  "16": {
   "name": "Marché Cheese",
   "hint": "Datong District, Taipei (check pickup for pre-orders)",
   "review": "Ordered a week ahead; the cream cheese was so good I regretted not buying the mochi too.",
   "tip": "Canelés · cream cheese",
   "item_tip": "Canelés · cream cheese",
   "location_hint": "Datong District, Taipei (check pickup for pre-orders)"
  },
  "17": {
   "name": "Shin Kong Mitsukoshi Xinyi (Chiikawa)",
   "hint": "Xinyi shopping area · about 5 min walk from Taipei 101/World Trade Center Station",
   "review": "Cheaper than in Korea or Japan, so it was great for buying gifts for my nephew.",
   "tip": "Chiikawa goods",
   "item_tip": "Chiikawa goods",
   "location_hint": "Xinyi shopping area · about 5 min walk from Taipei 101/World Trade Center Station"
  },
  "18": {
   "name": "Taipei Leechi",
   "hint": "About 5 min walk from Songjiang Nanjing Station Exit 4 (Chang'an E Rd)",
   "review": "The pineapple cakes have lots of fruit and are less sweet, and the nougat crackers are soft — I bought five boxes.",
   "tip": "100% pineapple cakes · fig pineapple cakes · mooncakes · nougat crackers",
   "item_tip": "100% pineapple cakes · fig pineapple cakes · mooncakes · nougat crackers",
   "location_hint": "About 5 min walk from Songjiang Nanjing Station Exit 4 (Chang'an E Rd)"
  },
  "19": {
   "name": "Maltose Sandwiches (Dihua Street)",
   "hint": "Next to Yongle Market, Dihua Street · about 10 min walk from Beimen Station",
   "review": "The maltose sandwich biscuits from Dihua Street are so addictive that I grabbed a few extra this time.",
   "tip": "Maltose sandwich biscuits",
   "item_tip": "Maltose sandwich biscuits",
   "location_hint": "Next to Yongle Market, Dihua Street · about 10 min walk from Beimen Station"
  },
  "20": {
   "name": "Sinbow Scallion Nougat Crackers",
   "hint": "About 10 min walk from Jiaoxi Station (TRA) (Yilan main store/branches)",
   "review": "Tried the triple-scallion nougat crackers sold in Yilan and brought some home as souvenirs.",
   "tip": "Triple-scallion nougat crackers",
   "item_tip": "Triple-scallion nougat crackers",
   "location_hint": "About 10 min walk from Jiaoxi Station (TRA) (Yilan main store/branches)"
  },
  "21": {
   "name": "Carrefour",
   "hint": "Carrefour stores across Taiwan",
   "review": "Carrefour stores around Taiwan are handy for buying souvenirs and snacks in one go, and each branch gathers its recommended items.",
   "tip": "Lao Jiang nougat crackers · Eclipse lychee · snowflake crisps · egg rolls · 3:15 PM milk tea · bear air freshener · Darlie toothpaste · scallop hondashi · cooling sanitary pads · spinning magnets · limited-scent Snuggle sachets · I-Mei puffs · fried-egg chips · black pearl sheet masks · lemon wafers · strawberry jelly · Dr.Q konjac jelly · Kinmen Kaoliang liquor · I-Mei QQ chocolate balls · Kuai Kuai coconut corn sticks · Lay's durian potato chips · Doritos century egg flavor · Oreo Space Dunk soda flavor · Kotex regular sanitary pads · Ten Ren jasmine green tea · Ten Ren selected high mountain oolong · Kavalan Distillery Select · Taiwan Beer 18 Days fresh beer",
   "item_tip": "Lao Jiang nougat crackers · Eclipse lychee · snowflake crisps · egg rolls · 3:15 PM milk tea · bear air freshener · Darlie toothpaste · scallop hondashi · cooling sanitary pads · spinning magnets · limited-scent Snuggle sachets · I-Mei puffs · fried-egg chips · black pearl sheet masks · lemon wafers · strawberry jelly · Dr.Q konjac jelly · Kinmen Kaoliang liquor · I-Mei QQ chocolate balls · Kuai Kuai coconut corn sticks · Lay's durian potato chips · Doritos century egg flavor · Oreo Space Dunk soda flavor · Kotex regular sanitary pads · Ten Ren jasmine green tea · Ten Ren selected high mountain oolong · Kavalan Distillery Select · Taiwan Beer 18 Days fresh beer",
   "location_hint": "Carrefour stores across Taiwan"
  },
  "22": {
   "name": "Congying Nougat Crackers",
   "hint": "Near Daqiaotou Station · about 8 min walk from the north end of Dihua Street",
   "review": "The mango nougat crackers with real dried mango pieces were delicious, and the original tied with L'Atelier as my top pick.",
   "tip": "Mango and original nougat crackers",
   "item_tip": "Mango and original nougat crackers",
   "location_hint": "Near Daqiaotou Station · about 8 min walk from the north end of Dihua Street"
  },
  "23": {
   "name": "Weixin Foods Nougat (Anping Old Street)",
   "hint": "On Anping Old Street, Tainan (also a branch at Liuhe Night Market)",
   "review": "Handmade snowflake crisps that became my favorite when I first tried them two years ago — I always stop by in Tainan (there's also a branch at Liuhe Night Market in Kaohsiung).",
   "tip": "Handmade snowflake crisps · nougat candy",
   "item_tip": "Handmade snowflake crisps · nougat candy",
   "location_hint": "On Anping Old Street, Tainan (also a branch at Liuhe Night Market)"
  },
  "24": {
   "name": "De Fang Tea",
   "hint": "Near Dihua Street and Dadaocheng (No. 22, Ganzhou St)",
   "review": "Unlike Lin Mao Sen and Lin Hua Tai, you can taste the tea here; the staff were friendly and prices were similar.",
   "tip": "Taiwanese oolong and other tea leaves",
   "item_tip": "Taiwanese oolong and other tea leaves",
   "location_hint": "Near Dihua Street and Dadaocheng (No. 22, Ganzhou St)"
  },
  "25": {
   "name": "Bao Tang Die Mi (Original Bao Ji Tea)",
   "hint": "Near Dihua Street (No. 203, Sec. 2, Yanping N Rd) · about 8 min walk from Daqiaotou Station",
   "review": "You can taste before choosing, the staff are friendly, and prices were reasonable.",
   "tip": "Taiwanese tea leaves",
   "item_tip": "Taiwanese tea leaves",
   "location_hint": "Near Dihua Street (No. 203, Sec. 2, Yanping N Rd) · about 8 min walk from Daqiaotou Station"
  },
  "26": {
   "name": "Shouxinfang Ximending",
   "hint": "About 4 min walk from Ximen Station Exit 6",
   "review": "A convenient place in Ximending to pick up pineapple cake souvenirs.",
   "tip": "Pineapple cakes",
   "item_tip": "Pineapple cakes",
   "location_hint": "About 4 min walk from Ximen Station Exit 6"
  },
  "27": {
   "name": "Taiwan Gift Shop (Ningxia Night Market)",
   "hint": "Inside Ningxia Night Market · about 10 min walk from Shuanglian Station",
   "review": "They carry almost every region in Taiwan, not just Taipei, so I always buy magnets here.",
   "tip": "Taiwan regional magnets · key rings",
   "item_tip": "Taiwan regional magnets · key rings",
   "location_hint": "Inside Ningxia Night Market · about 10 min walk from Shuanglian Station"
  },
  "28": {
   "name": "POP MART Taipei Syntrend",
   "hint": "About 5 min walk from Zhongxiao Xinsheng Station Exit 1 (Syntrend Creative Park)",
   "review": "Much better stock of popular items than the Ximending branch, so it's nice to browse.",
   "tip": "POP MART figures",
   "item_tip": "POP MART figures",
   "location_hint": "About 5 min walk from Zhongxiao Xinsheng Station Exit 1 (Syntrend Creative Park)"
  },
  "29": {
   "name": "PX Mart",
   "hint": "PX Mart stores across Taiwan",
   "review": "PX Mart stores across Taiwan are great for stocking up on unusual-flavored snacks, toothpaste, and milk tea, more so than regular supermarkets.",
   "tip": "Unusual-flavored snacks · salt toothpaste · Darlie toothpaste · 3:15 PM milk tea · Dr.Q konjac jelly · Ja Sheng brown sugar milk tea · Lay's Kyushu seaweed potato chips · My Shine Assam milk tea · Taiwan Beer 18 Days fresh beer",
   "item_tip": "Unusual-flavored snacks · salt toothpaste · Darlie toothpaste · 3:15 PM milk tea · Dr.Q konjac jelly · Ja Sheng brown sugar milk tea · Lay's Kyushu seaweed potato chips · My Shine Assam milk tea · Taiwan Beer 18 Days fresh beer",
   "location_hint": "PX Mart stores across Taiwan"
  },
  "31": {
   "name": "HOLI Yongkang Street",
   "hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5",
   "review": "The most to see of the three Yongkang Street gift shops, with especially nice handmade-style wallets and bags.",
   "tip": "Coin purses · bags · clothing · masking tape",
   "item_tip": "Coin purses · bags · clothing · masking tape",
   "location_hint": "Yongkang Street area · about 5 min walk from Dongmen Station Exit 5"
  },
  "32": {
   "name": "Shin Kong Mitsukoshi Xinyi A8 (5F)",
   "hint": "About 4 min walk from Taipei City Hall Station Exit 3 (Xinyi A8, 5F)",
   "review": "Precure products were only sold on the 5th floor here, and items with sale stickers were actually the cheapest.",
   "tip": "Precure and Pokémon toys/figures",
   "item_tip": "Precure and Pokémon toys/figures",
   "location_hint": "About 4 min walk from Taipei City Hall Station Exit 3 (Xinyi A8, 5F)"
  },
  "33": {
   "name": "Shou Tian Pin (Yongkang Street)",
   "hint": "Yongkang Street area · about 6 min walk from Dongmen Station Exit 5",
   "review": "Rich, scone-like butter flavor — I bought three boxes, and they were far better than duty-free pineapple cakes.",
   "tip": "Oolong, classic and walnut pineapple cakes (singles available)",
   "item_tip": "Oolong, classic and walnut pineapple cakes (singles available)",
   "location_hint": "Yongkang Street area · about 6 min walk from Dongmen Station Exit 5"
  },
  "34": {
   "name": "genkifurkids (Dihua Street)",
   "hint": "In a Dihua Street alley · about 10 min walk from Beimen Station",
   "review": "A dachshund lover's heaven with four dachshunds, and the owners were so kind I stopped by twice.",
   "tip": "Dachshund key rings · small goods",
   "item_tip": "Dachshund key rings · small goods",
   "location_hint": "In a Dihua Street alley · about 10 min walk from Beimen Station"
  },
  "35": {
   "name": "TOOLS to LIVEBY",
   "hint": "About 6 min walk from Liuzhangli MRT Station (Ln. 72, Le Li Rd, Da'an District)",
   "review": "A stylish stationery shop, great for stationery souvenirs like scissors and clips.",
   "tip": "Scissors · clips · bags · retro mechanical pencils",
   "item_tip": "Scissors · clips · bags · retro mechanical pencils",
   "location_hint": "About 6 min walk from Liuzhangli MRT Station (Ln. 72, Le Li Rd, Da'an District)"
  },
  "36": {
   "name": "Kamaro'an (Da'an)",
   "hint": "Da'an District (near Qingtian St) · about 12 min walk from Dongmen or Guting Station",
   "review": "A tasteful space with a real Taiwanese feel, where the bag changes shape depending on how you tie the straps.",
   "tip": "Linen bags with leather handles",
   "item_tip": "Linen bags with leather handles",
   "location_hint": "Da'an District (near Qingtian St) · about 12 min walk from Dongmen or Guting Station"
  },
  "37": {
   "name": "Lai Hao (Yongkang Street)",
   "hint": "Main Yongkang Street · about 4 min walk from Dongmen Station Exit 5",
   "review": "Lots of gift items like Taiwan beer glasses (NT$100 each, NT$498 for six) and cat blind boxes — highly recommended.",
   "tip": "Taiwan beer glasses · cat blind boxes · manuscript-paper socks",
   "item_tip": "Taiwan beer glasses · cat blind boxes · manuscript-paper socks",
   "location_hint": "Main Yongkang Street · about 4 min walk from Dongmen Station Exit 5"
  },
  "38": {
   "name": "U+ Umbrella (Ximending)",
   "hint": "Ximending shopping area · about 5 min walk from Ximen Station Exit 6",
   "review": "A Taiwanese brand with 30 years of history; the staff opened every umbrella to check it carefully, so I bought with confidence.",
   "tip": "Taiwan-made sun and rain umbrellas",
   "item_tip": "Taiwan-made sun and rain umbrellas",
   "location_hint": "Ximending shopping area · about 5 min walk from Ximen Station Exit 6"
  },
  "39": {
   "name": "Mama Umbrella (Yongkang Street)",
   "hint": "Yongkang Street area · about 4 min walk from Dongmen Station Exit 5",
   "review": "A Korean-speaking staff member explained everything while spraying water on the umbrellas, so I bought happily.",
   "tip": "Taiwan-made sun and rain umbrellas",
   "item_tip": "Taiwan-made sun and rain umbrellas",
   "location_hint": "Yongkang Street area · about 4 min walk from Dongmen Station Exit 5"
  },
  "40": {
   "name": "Bottled Fruit Tea Shop (Dihua Street)",
   "hint": "On Dihua Street · about 10 min walk from Beimen Station",
   "review": "The bottles are cute and the taste is nice, so it's good for gifts — try a taste in the shop before choosing.",
   "tip": "Bottled fruit tea",
   "item_tip": "Bottled fruit tea",
   "location_hint": "On Dihua Street · about 10 min walk from Beimen Station"
  },
  "41": {
   "name": "Monkey Mars (Dihua Street)",
   "hint": "On Dihua Street · about 10 min walk from Beimen Station",
   "review": "The chocolate flavor felt premium — personally I liked it even more than L'Atelier nougat crackers.",
   "tip": "Chocolate cookies · nougat crackers",
   "item_tip": "Chocolate cookies · nougat crackers",
   "location_hint": "On Dihua Street · about 10 min walk from Beimen Station"
  },
  "42": {
   "name": "F.SEASONS Official Umbrella Store",
   "hint": "Inside Taipei City Mall · directly connected to Taipei Main Station",
   "review": "Regular shops in Ximending mostly carry older stock, so it's better to buy the new umbrellas (NT$790) at the official store.",
   "tip": "New 23-inch sun and rain umbrellas",
   "item_tip": "New 23-inch sun and rain umbrellas",
   "location_hint": "Inside Taipei City Mall · directly connected to Taipei Main Station"
  },
  "43": {
   "name": "Sunmerry Yongkang Street",
   "hint": "Main Yongkang Street · about 2 min walk from Dongmen Station Exit 5",
   "review": "Bite-sized, perfect for sharing with coworkers, and you can pay with iCash or EasyCard.",
   "tip": "Bite-sized pineapple cakes (6+1)",
   "item_tip": "Bite-sized pineapple cakes (6+1)",
   "location_hint": "Main Yongkang Street · about 2 min walk from Dongmen Station Exit 5"
  },
  "44": {
   "name": "9x9 Stationery",
   "hint": "9x9 stationery branches in central Kaohsiung",
   "review": "Great for retro LED magnets that look like night market signs when lit up.",
   "tip": "Night-market-sign LED magnets",
   "item_tip": "Night-market-sign LED magnets",
   "location_hint": "9x9 stationery branches in central Kaohsiung"
  },
  "45": {
   "name": "Eslite Bookstore Kaohsiung",
   "hint": "Eslite stores in Pier-2 Art Center and major malls, Kaohsiung",
   "review": "Nice for browsing and buying clean Taiwan souvenirs like retro night market LED magnets.",
   "tip": "LED magnets · Taiwanese goods",
   "item_tip": "LED magnets · Taiwanese goods",
   "location_hint": "Eslite stores in Pier-2 Art Center and major malls, Kaohsiung"
  },
  "46": {
   "name": "Dragon and Tiger Pagodas Souvenir Shop",
   "hint": "In front of the Dragon and Tiger Pagodas, Lotus Pond, Kaohsiung (about 10 min by car from Zuoying Station)",
   "review": "Stick the pieces in numbered order and you get a 3D Dragon and Tiger Pagodas magnet — so pretty.",
   "tip": "3D wooden DIY Dragon and Tiger Pagodas magnet",
   "item_tip": "3D wooden DIY Dragon and Tiger Pagodas magnet",
   "location_hint": "In front of the Dragon and Tiger Pagodas, Lotus Pond, Kaohsiung (about 10 min by car from Zuoying Station)"
  },
  "47": {
   "name": "Snoopy Shop, Pier-2 Art Center",
   "hint": "Inside Pier-2 Art Center · about 5 min walk from Yanchengpu Station",
   "review": "Across the bridge, the Snoopy Shop is great for soft Snoopy socks and Taiwan-exclusive goods.",
   "tip": "Taiwan key rings · Olaf plush · Snoopy socks",
   "item_tip": "Taiwan key rings · Olaf plush · Snoopy socks",
   "location_hint": "Inside Pier-2 Art Center · about 5 min walk from Yanchengpu Station"
  },
  "49": {
   "name": "REAL 58 Liquor Store",
   "hint": "No. 6, Neijiang St, Ximending · about 8 min walk from Ximen Station",
   "review": "Bought the Kavalan Year of the Horse edition for NT$3,000 in Ximending and got a cash tax refund, making it cheaper than Carrefour.",
   "tip": "Kavalan Solist Vinho Barrique",
   "item_tip": "Kavalan Solist Vinho Barrique",
   "location_hint": "No. 6, Neijiang St, Ximending · about 8 min walk from Ximen Station"
  },
  "50": {
   "name": "Yi Xin Liquor Zhongshan Branch",
   "hint": "No. 186 & 188, Zhongshan 2nd Rd, Qianzhen District, Kaohsiung · about 9 min walk from Shihjia Station",
   "review": "A local liquor shop worth visiting for whisky shopping on a Kaohsiung trip.",
   "tip": "Whisky",
   "item_tip": "Whisky",
   "location_hint": "No. 186 & 188, Zhongshan 2nd Rd, Qianzhen District, Kaohsiung · about 9 min walk from Shihjia Station"
  },
  "51": {
   "name": "Maokong Tea God",
   "hint": "Aly. 38, Sec. 3, Zhinan Rd, Maokong · near Maokong Station on the Maokong Gondola",
   "review": "A good one-stop shop in Maokong for Taiwanese teas like Muzha Tieguanyin and Jin Xuan, scented teacups, and handmade tea-leaf cookies.",
   "tip": "Muzha Tieguanyin · Tieguanyin black tea · Wenshan Baozhong · Jin Xuan · handmade tea-leaf cookies",
   "item_tip": "Muzha Tieguanyin · Tieguanyin black tea · Wenshan Baozhong · Jin Xuan · handmade tea-leaf cookies",
   "location_hint": "Aly. 38, Sec. 3, Zhinan Rd, Maokong · near Maokong Station on the Maokong Gondola"
  },
  "52": {
   "name": "Hong De Tea",
   "hint": "No. 6, Sec. 2, Yanping N Rd, near Dihua Street",
   "review": "Good for seeing and choosing high-mountain teas like Da Yu Ling and high-mountain Jin Xuan, plus Yixing teapots, near Dihua Street.",
   "tip": "Da Yu Ling · high-mountain Jin Xuan · Yixing teapots",
   "item_tip": "Da Yu Ling · high-mountain Jin Xuan · Yixing teapots",
   "location_hint": "No. 6, Sec. 2, Yanping N Rd, near Dihua Street"
  },
  "53": {
   "name": "Dihua Banri Tea House",
   "hint": "No. 133, Sec. 1, Dihua St · about 10 min walk from Beimen Station",
   "review": "A tea specialist worth stopping at during a Dihua Street stroll to pick up fragrant osmanthus oolong.",
   "tip": "Osmanthus oolong",
   "item_tip": "Osmanthus oolong",
   "location_hint": "No. 133, Sec. 1, Dihua St · about 10 min walk from Beimen Station"
  },
  "54": {
   "name": "Lin Mao Sen Tea",
   "hint": "No. 195-3, Sec. 2, Chongqing N Rd, near Dihua Street · about 6 min walk from Daqiaotou Station",
   "review": "A traditional tea shop near Dihua Street where you can buy Oriental Beauty and Zheng Cong Tieguanyin at reasonable prices.",
   "tip": "Oriental Beauty · Zheng Cong Tieguanyin",
   "item_tip": "Oriental Beauty · Zheng Cong Tieguanyin",
   "location_hint": "No. 195-3, Sec. 2, Chongqing N Rd, near Dihua Street · about 6 min walk from Daqiaotou Station"
  },
  "55": {
   "name": "Feng Pu Tea Shop",
   "hint": "No. 86, Sec. 1, Hankou St, near Taipei Main Station · about 8 min walk from Taipei Main Station",
   "review": "A long-established tea shop near Ximending and Taipei Main Station, good for traditional Taiwanese teas like Oriental Beauty.",
   "tip": "Oriental Beauty",
   "item_tip": "Oriental Beauty",
   "location_hint": "No. 86, Sec. 1, Hankou St, near Taipei Main Station · about 8 min walk from Taipei Main Station"
  },
  "56": {
   "name": "Wang De Chuan",
   "hint": "No. 10-2, Yongkang St · about 5 min walk from Dongmen Station",
   "review": "Good for buying traditional Taiwanese tea in elegant tin cases as gifts on Yongkang Street.",
   "tip": "Taiwanese oolong · gift tea tins",
   "item_tip": "Taiwanese oolong · gift tea tins",
   "location_hint": "No. 10-2, Yongkang St · about 5 min walk from Dongmen Station"
  },
  "57": {
   "name": "Lao Cha Guan",
   "hint": "No. 53-1, Yongkang St · about 4 min walk from Dongmen Station",
   "review": "A tea specialist on Yongkang Street that's easy to visit together with Wang De Chuan on a tea-shopping route.",
   "tip": "Traditional Taiwanese tea",
   "item_tip": "Traditional Taiwanese tea",
   "location_hint": "No. 53-1, Yongkang St · about 4 min walk from Dongmen Station"
  },
  "58": {
   "name": "Hsiao Pan Bakery",
   "hint": "No. 11-1, Aly. 135, Zhongzheng Rd, Banqiao · about 10 min walk from Banqiao Station",
   "review": "Went to the shop instead of using airport pickup — lots of local customers, and the phoenix cakes were delicious.",
   "tip": "Phoenix cakes · pineapple cakes",
   "item_tip": "Phoenix cakes · pineapple cakes",
   "location_hint": "No. 11-1, Aly. 135, Zhongzheng Rd, Banqiao · about 10 min walk from Banqiao Station"
  },
  "59": {
   "name": "Chia Te",
   "hint": "No. 90, Sec. 5, Nanjing E Rd · about 4 min walk from Nanjing Sanmin Station",
   "review": "Taiwan's best-known pineapple cake shop — even after sampling others, I ended up choosing Chia Te.",
   "tip": "Pineapple cakes",
   "item_tip": "Pineapple cakes",
   "location_hint": "No. 90, Sec. 5, Nanjing E Rd · about 4 min walk from Nanjing Sanmin Station"
  },
  "60": {
   "name": "SunnyHills Minsheng Park",
   "hint": "SunnyHills flagship at Minsheng Park, Taipei · about 13 min walk from Songshan Airport Station",
   "review": "Pineapple cakes packed with sweet-tart pineapple filling, in neat gift packaging.",
   "tip": "Tubong pineapple cakes",
   "item_tip": "Tubong pineapple cakes",
   "location_hint": "SunnyHills flagship at Minsheng Park, Taipei · about 13 min walk from Songshan Airport Station"
  },
  "61": {
   "name": "Chimei",
   "hint": "Across from Tainan Airport · No. 1008, Jichang Rd, Rende District",
   "review": "Pineapple cakes bought at a Tainan department store — easy to add when comparing brands.",
   "tip": "Chimei pineapple cakes",
   "item_tip": "Chimei pineapple cakes",
   "location_hint": "Across from Tainan Airport · No. 1008, Jichang Rd, Rende District"
  },
  "62": {
   "name": "Feng Qing Tang",
   "hint": "No. 253, Wenhua Rd, Yingge · about 6 min walk from Yingge Station",
   "review": "A flagship-style store near Yingge Station with light, easy-to-hold gaiwans — recommended for tea ware shopping (pack carefully).",
   "tip": "Gaiwans · tea cups and tea ware",
   "item_tip": "Gaiwans · tea cups and tea ware",
   "location_hint": "No. 253, Wenhua Rd, Yingge · about 6 min walk from Yingge Station"
  },
  "63": {
   "name": "ROBINMAY",
   "hint": "No. 53, Hanzhong St, Ximending · about 5 min walk from Ximen Station",
   "review": "A local Taiwanese bag brand with clean designs and good value — I bought a shoulder bag.",
   "tip": "Shoulder bags · bags",
   "item_tip": "Shoulder bags · bags",
   "location_hint": "No. 53, Hanzhong St, Ximending · about 5 min walk from Ximen Station"
  },
  "64": {
   "name": "NET",
   "hint": "No. 90, Sec. 1, Zhonghua Rd, Ximending · about 4 min walk from Ximen Station",
   "review": "A Taiwanese fashion brand with stores in Ximending, Tamsui, Taipei Main Station and more — cheaper than street shops and good quality.",
   "tip": "Bags · shoes · clothing",
   "item_tip": "Bags · shoes · clothing",
   "location_hint": "No. 90, Sec. 1, Zhonghua Rd, Ximending · about 4 min walk from Ximen Station"
  },
  "65": {
   "name": "Xiaocha Zaitang (Zenique)",
   "hint": "No. 7-1, Yongkang St · about 2 min walk from Dongmen Station Exit 5",
   "review": "A Yongkang Street tea shop where macaron nougat is easy to pick as a gift together with tea.",
   "tip": "Macaron nougat",
   "item_tip": "Macaron nougat",
   "location_hint": "No. 7-1, Yongkang St · about 2 min walk from Dongmen Station Exit 5"
  },
  "66": {
   "name": "Jing Sheng Yu",
   "hint": "No. 11, Lane 8, Yongkang St · about 3 min walk from Dongmen Station Exit 5",
   "review": "A good place to pick an assorted Taiwanese tea bag set as a gift, even if you do not yet know the recipient's tea taste.",
   "tip": "Taiwan tea bag assortment",
   "item_tip": "Taiwan tea bag assortment",
   "location_hint": "No. 11, Lane 8, Yongkang St · about 3 min walk from Dongmen Station Exit 5"
  },
  "67": {
   "name": "Geow Yong Tea Hong",
   "hint": "No. 9, Yongkang St · about 2 min walk from Dongmen Station Exit 5",
   "review": "An old Yongkang Street tea shop where you can smell the tea leaves and choose Alishan Jin Xuan oolong as a gift.",
   "tip": "Alishan Jin Xuan oolong",
   "item_tip": "Alishan Jin Xuan oolong",
   "location_hint": "No. 9, Yongkang St · about 2 min walk from Dongmen Station Exit 5"
  },
  "68": {
   "name": "Cosmed",
   "hint": "Cosmed stores across Taiwan",
   "review": "A drugstore chain across Taiwan where it is easy to browse Darlie toothpaste, sheet masks, and Mentholatum lime tea roll-on together.",
   "tip": "Darlie multi-care toothpaste · My Beauty Diary hyaluronic acid B5 sheet masks · Mentholatum lime tea roll-on",
   "item_tip": "Darlie multi-care toothpaste · My Beauty Diary hyaluronic acid B5 sheet masks · Mentholatum lime tea roll-on",
   "location_hint": "Cosmed stores across Taiwan"
  },
  "69": {
   "name": "Watsons",
   "hint": "Watsons stores across Taiwan",
   "review": "A drugstore chain across Taiwan that is good for choosing local makeup such as 1028 waterproof mascara EX.",
   "tip": "1028 waterproof mascara EX",
   "item_tip": "1028 waterproof mascara EX",
   "location_hint": "Watsons stores across Taiwan"
  }
 }
};
  root.TB_PLACES_EN = {
    items: DATA,
    regions: {
      "전체": "All", "타이베이": "Taipei", "신베이": "New Taipei", "가오슝": "Kaohsiung", "이란": "Yilan",
      "타이난": "Tainan", "핑둥": "Pingtung", "신주": "Hsinchu", "타이중": "Taichung", "난터우": "Nantou", "화롄": "Hualien",
      "타오위안": "Taoyuan", "기타": "Other", "대만 전역": "Taiwan-wide"
    },
    categories: {
      "전체": "All",
      "만들기/체험": "Workshops & Hands-on", "온천/스파": "Hot Springs & Spa", "마사지": "Massage",
      "투어/자연": "Tours & Nature", "전시/테마": "Exhibitions & Themes",
      "누가크래커": "Nougat Crackers", "펑리수": "Pineapple Cakes", "차/주류": "Tea & Liquor", "마트": "Supermarkets",
      "기념품/소품": "Souvenirs & Gifts", "양우산/생활": "Umbrellas & Daily Goods"
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
