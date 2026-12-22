/*
 * Trip catalogue: every trip with its day-by-day plan, what is included and its prices.
 * Prices are in paise (599900 = Rs 5,999). They are indicative: the team confirms the final price.
 *   priceOnRequest: true  hides the prices; visitors ask for them on WhatsApp
 *   startCity             used in "Next batch from Delhi"
 *   sources               where the place facts were checked (not shown on the site)
 */
(() => {
  'use strict';

  // Group offer: 5% off from 8 travellers. The server uses the same rule (backend-node/src/pricing.js).
  window.TRIPPY_BOOKING_POLICY = { minimumPeople: 8, discountPercent: 5, maximumPeople: 30 };

  window.TRIPPY_TRIPS = {
    shangarh: {
      id: 'shangarh',
      title: 'Shangarh',
      region: 'Himachal Pradesh',
      duration: '3 days, 2 nights',
      days: 3,
      nights: 2,
      headline: 'Two nights by the Shangarh meadow',
      description: 'Meet at Aut bus stand, drive up into the Sainj valley and stay two nights in a homestay near the Shangarh meadow. The walking is easy and the evenings are quiet.',
      image: 'assets/img/shangarh-green-meadows.webp',
      imageAlt: 'Green Shangarh meadows beneath forested mountains',
      imageCaption: 'Shangarh meadow (destination photo)',
      places: ['Shangarh meadows', 'Shangchul Mahadev temple', 'Shangarh village', 'Sainj Valley'],
      start: 'Aut bus stand',
      end: 'Aut bus stand',
      transferNote: 'Proposed shared vehicle transfers from Aut and sightseeing along this route. Travel to and from Aut is extra.',
      mealSummary: '2 breakfasts + 2 dinners',
      staySummary: '2 nights in a local homestay',
      activitySummary: 'Meadow walks, village time, a possible bonfire',
      bonfire: 'One proposed bonfire evening at the stay, only if weather, property rules and local permissions allow. No bonfire is guaranteed.',
      accessNote: 'Easy walks can be adapted to the group. Final stops, local access and stay arrangements need confirmation.',
      packages: {
        standard: {
          label: 'Standard',
          pricePaise: 599900,
          stay: 'Shared homestay, twin/triple sharing',
          description: 'A simple local stay and all proposed package inclusions.'
        },
        comfort: {
          label: 'Comfort',
          pricePaise: 849900,
          stay: 'Upgraded homestay, twin sharing',
          description: 'The same route with an upgraded room category.'
        }
      },
      itinerary: [
        {
          title: 'Aut to Shangarh',
          places: 'Aut → Shangarh meadows',
          description: 'Meet the group at Aut bus stand and drive up to Shangarh. Check in at the homestay, say hello to everyone, and walk out to the meadow before it gets dark.',
          meals: 'Dinner',
          stay: 'Shangarh homestay'
        },
        {
          title: 'Shangarh village and the temple',
          places: 'Shangarh village, temple surroundings, Sainj Valley',
          description: 'After breakfast, walk through the village to the Shangchul Mahadev temple. The meadow belongs to the temple, so keep it quiet and carry your litter back. In the afternoon, an easy outing in the Sainj valley. Dinner at the stay, and a bonfire if the weather and the property allow it.',
          meals: 'Breakfast + dinner',
          stay: 'Shangarh homestay'
        },
        {
          title: 'Back to Aut',
          places: 'Shangarh → Aut',
          description: 'Breakfast, one more walk if you want it, then check out and drive back down to Aut for your onward travel.',
          meals: 'Breakfast',
          stay: 'Return journey, no overnight stay'
        }
      ],
      inclusions: [
        '2 nights in the selected stay category',
        '2 breakfasts and 2 dinners',
        'Proposed shared Aut–Shangarh return transfers',
        'Sightseeing transport on the described route',
        'Group coordination during the trip'
      ],
      exclusions: [
        'Travel to and from Aut',
        'Lunches, snacks and drinks',
        'Entry charges or activities not expressly included',
        'Travel insurance and personal expenses',
        'Applicable taxes, if any, to be confirmed in the final quote'
      ],
      sources: ['https://greathimalayannationalpark.org/valleys/sainj-valley/']
    },
    jibhi: {
      id: 'jibhi',
      title: 'Jibhi, Shoja & Tirthan',
      region: 'Himachal Pradesh',
      duration: '5 days, 4 nights',
      days: 5,
      nights: 4,
      priceOnRequest: true,
      startCity: 'Delhi',
      headline: 'Delhi to Delhi, with a day at Jalori Pass',
      description: 'Overnight Volvo from Delhi into the Banjar valley: Jibhi waterfall, a day on the Jalori trail and a riverside afternoon in Tirthan.',
      image: 'assets/img/jibhi-mountain-views.webp',
      imageAlt: 'Snow-covered mountains framed by pine branches, photographed from Jibhi',
      imageCaption: 'Views from Jibhi (destination photo)',
      places: [
        'Jibhi waterfall',
        'Jibhi village',
        'Shoja',
        'Jalori Pass',
        'Serolsar Lake trail',
        'Tirthan Valley'
      ],
      start: 'Delhi (overnight Volvo)',
      end: 'Delhi',
      transferNote: 'Proposed Volvo from Delhi to Aut and back, plus shared local transfers between the listed stops. Pickup point and time to be confirmed with the team.',
      mealSummary: '2 breakfasts + 2 dinners',
      staySummary: '2 nights in Jibhi / Shoja + 2 nights on the Volvo',
      activitySummary: 'Waterfall visit, Jalori trail, Tirthan riverside',
      bonfire: 'One proposed bonfire evening at the stay, only if weather, property rules and local permissions allow. No bonfire is guaranteed.',
      accessNote: 'Late December can bring snow. Jalori Pass and the Serolsar Lake trail depend on weather and road access; a shorter local walk replaces them if needed. Nights in late December go close to or below freezing, so pack thermals, a proper jacket and shoes with grip.',
      packages: {
        standard: { label: 'Standard', pricePaise: null, stay: 'Shared homestay, triple/quad sharing', description: 'Cosy local stays and all proposed package inclusions.' },
        comfort: { label: 'Comfort', pricePaise: null, stay: 'Upgraded rooms, twin/triple sharing', description: 'The same route with an upgraded room category.' }
      },
      itinerary: [
        {
          title: 'Overnight Volvo from Delhi',
          places: 'Delhi → overnight Volvo',
          description: 'Meet the group at the Delhi pickup point in the evening and board the overnight Volvo towards Aut.',
          meals: 'None',
          stay: 'Overnight Volvo'
        },
        {
          title: 'Aut to Jibhi',
          places: 'Aut → Jibhi waterfall → Jibhi',
          description: 'Reach Aut in the morning and transfer to Jibhi. Check in, rest, then take an easy walk to Jibhi waterfall and the village. Dinner together, with a bonfire if conditions allow.',
          meals: 'Dinner',
          stay: 'Jibhi / Shoja homestay'
        },
        {
          title: 'Jalori Pass and Serolsar Lake',
          places: 'Shoja, Jalori Pass, Serolsar Lake trail',
          description: 'After breakfast, drive up through Shoja to Jalori Pass. If the road and trail are open, the group walks through the forest to Serolsar Lake and back. You need to be reasonably fit and wear shoes with grip. If there is too much snow or it isn’t safe, we do a shorter local walk instead.',
          meals: 'Breakfast + dinner',
          stay: 'Jibhi / Shoja homestay'
        },
        {
          title: 'Riverside in Tirthan',
          places: 'Jibhi → Tirthan Valley → Aut',
          description: 'Check out after breakfast and spend the day by the Tirthan river: village lanes, trout streams and time to sit still. In the evening, transfer to Aut for the Volvo back to Delhi.',
          meals: 'Breakfast',
          stay: 'Overnight Volvo'
        },
        {
          title: 'Back in Delhi',
          places: 'Arrive Delhi',
          description: 'Reach Delhi in the morning. Exact arrival time depends on the road; keep onward plans flexible.',
          meals: 'None',
          stay: 'Trip ends'
        }
      ],
      inclusions: [
        'Delhi–Aut–Delhi Volvo seats',
        '2 nights in the selected stay category',
        '2 breakfasts and 2 dinners',
        'Local transfers for the described route',
        'Trip captain and group coordination'
      ],
      exclusions: [
        'Lunches, snacks and drinks',
        'Any entry, permit or specialist guide charges',
        'Snow gear and personal expenses',
        'Travel insurance',
        'Applicable taxes, if any, to be confirmed in the final quote'
      ],
      sources: ['https://himachaltourism.gov.in/destination/kullu-2/']
    },
    manali: {
      id: 'manali',
      title: 'Manali & Sissu',
      region: 'Himachal Pradesh',
      duration: '5 days, 4 nights',
      days: 5,
      nights: 4,
      priceOnRequest: true,
      startCity: 'Delhi',
      headline: 'Delhi to Delhi, with a snow day in Sissu',
      description: 'Overnight Volvo from Delhi to Manali, a snow day in Sissu through the Atal Tunnel and an easy day around Solang and Old Manali.',
      image: 'assets/img/manali-sissu-snow.webp',
      imageAlt: 'Snow-covered mountains and pine trees around the road at Sissu, Lahaul',
      imageCaption: 'Sissu in winter (destination photo)',
      places: ['Old Manali', 'Hadimba Temple', 'Atal Tunnel', 'Sissu', 'Solang Valley', 'Vashisht'],
      start: 'Delhi (overnight Volvo)',
      end: 'Delhi',
      transferNote: 'Proposed Volvo from Delhi to Manali and back, plus shared local sightseeing transport. Pickup point and time to be confirmed with the team.',
      mealSummary: '2 breakfasts + 2 dinners',
      staySummary: '2 nights in Manali + 2 nights on the Volvo',
      activitySummary: 'Old Manali, Sissu snow day, Solang Valley',
      bonfire: 'One proposed bonfire evening at the stay, only if weather, property rules and local permissions allow. No bonfire is guaranteed.',
      accessNote: 'The Atal Tunnel road to Sissu can close in heavy snow, and local rules may require union taxis beyond certain points (extra). If Sissu is closed, the day moves to Solang or nearby snow points. December nights in Manali can drop below freezing, and Sissu is colder, so pack thermals, gloves and a proper jacket.',
      packages: {
        standard: { label: 'Standard', pricePaise: null, stay: 'Hotel, triple/quad sharing', description: 'A comfortable stay and all proposed package inclusions.' },
        comfort: { label: 'Comfort', pricePaise: null, stay: 'Upgraded hotel, twin/triple sharing', description: 'The same route with an upgraded room category.' }
      },
      itinerary: [
        {
          title: 'Overnight Volvo from Delhi',
          places: 'Delhi → overnight Volvo',
          description: 'Meet the group at the Delhi pickup point in the evening and board the overnight Volvo towards Manali.',
          meals: 'None',
          stay: 'Overnight Volvo'
        },
        {
          title: 'Hadimba Temple and Old Manali',
          places: 'Manali, Hadimba Temple, Old Manali, Mall Road',
          description: 'Reach Manali in the morning, check in and rest. In the afternoon, visit Hadimba Temple and wander Old Manali’s cafés and Mall Road. Dinner together.',
          meals: 'Dinner',
          stay: 'Manali hotel'
        },
        {
          title: 'Snow day in Sissu',
          places: 'Manali → Atal Tunnel → Sissu → Manali',
          description: 'An early start through the Atal Tunnel to Sissu on the Lahaul side. In winter the Sissu waterfall is usually frozen and there is snow to play in. Back to Manali in the evening, with a bonfire if conditions allow.',
          meals: 'Breakfast + dinner',
          stay: 'Manali hotel'
        },
        {
          title: 'Solang Valley and the Volvo back',
          places: 'Solang Valley, Vashisht → Volvo',
          description: 'Check out after breakfast and head to Solang Valley (activities extra), then the Vashisht hot springs on the way back. Board the evening Volvo to Delhi.',
          meals: 'Breakfast',
          stay: 'Overnight Volvo'
        },
        {
          title: 'Back in Delhi',
          places: 'Arrive Delhi',
          description: 'Reach Delhi in the morning. Exact arrival time depends on the road; keep onward plans flexible.',
          meals: 'None',
          stay: 'Trip ends'
        }
      ],
      inclusions: [
        'Delhi–Manali–Delhi Volvo seats',
        '2 nights in the selected stay category',
        '2 breakfasts and 2 dinners',
        'Shared sightseeing transport for the described route',
        'Trip captain and group coordination'
      ],
      exclusions: [
        'Lunches, snacks and drinks',
        'Union taxis where local rules require them',
        'Snow gear, Solang activities and entry tickets',
        'Travel insurance and personal expenses',
        'Applicable taxes, if any, to be confirmed in the final quote'
      ],
      sources: ['https://himachaltourism.gov.in/destination/manali/']
    },
    kashmir: {
      id: 'kashmir',
      title: 'Kashmir',
      region: 'Srinagar, Gulmarg, Pahalgam',
      duration: '6 days, 5 nights',
      days: 6,
      nights: 5,
      headline: 'Srinagar, Gulmarg and Pahalgam in six days',
      description: 'Three nights in Srinagar with a day trip to Gulmarg, then two nights in Pahalgam on the Lidder river. Flights to and from Srinagar are not included.',
      image: 'assets/img/kashmir-gadsar-lake.webp',
      imageAlt: 'Turquoise Gadsar Lake beneath rocky peaks in Kashmir',
      imageCaption: 'Gadsar Lake, which is not on this route',
      places: ['Dal Lake', 'Srinagar gardens', 'Gulmarg', 'Pahalgam', 'Lidder riverside'],
      start: 'Srinagar airport',
      end: 'Srinagar airport',
      transferNote: 'Proposed shared airport and route transfers. Flights, Gondola tickets and local union-taxi excursions are extra.',
      mealSummary: '5 breakfasts + 5 dinners',
      staySummary: '3 nights Srinagar + 2 nights Pahalgam',
      activitySummary: 'Dal Lake, Mughal gardens, Gulmarg, Pahalgam',
      bonfire: 'An optional bonfire can be requested at the Pahalgam stay. Availability, permission and any extra charge must be confirmed; it is not included in this price.',
      accessNote: 'Route access and activities depend on season and local conditions. Gondola rides and extra valley excursions are optional and subject to separate tickets and availability.',
      packages: {
        standard: {
          label: 'Standard',
          pricePaise: 1899900,
          stay: 'Local hotels, twin/triple sharing',
          description: 'Comfortable local stays and all proposed package inclusions.'
        },
        comfort: {
          label: 'Comfort',
          pricePaise: 2699900,
          stay: 'Upgraded hotels, twin sharing',
          description: 'The same route with upgraded room categories.'
        }
      },
      itinerary: [
        {
          title: 'Arrive in Srinagar',
          places: 'Srinagar airport → Dal Lake',
          description: 'Land at Srinagar airport and transfer to the hotel. The evening is free around Dal Lake, and a short shared shikara ride is planned if local conditions allow.',
          meals: 'Dinner',
          stay: 'Srinagar hotel'
        },
        {
          title: 'Srinagar gardens and the lake',
          places: 'Srinagar, Mughal garden stops',
          description: 'A few of the Mughal gardens in Srinagar, then free time by the lake or in the old lanes. Which gardens you visit, and their entry fees, are confirmed before the trip.',
          meals: 'Breakfast + dinner',
          stay: 'Srinagar hotel'
        },
        {
          title: 'A day in Gulmarg',
          places: 'Srinagar → Gulmarg → Srinagar',
          description: 'Day trip to Gulmarg and back to Srinagar for the night. The Gondola is optional and paid separately, and it depends on tickets, the weather and whether it is running that day.',
          meals: 'Breakfast + dinner',
          stay: 'Srinagar hotel'
        },
        {
          title: 'Srinagar to Pahalgam',
          places: 'Srinagar → Pahalgam',
          description: 'Drive to Pahalgam and check in. In the afternoon, an easy walk along the Lidder river. The rest of the day is yours.',
          meals: 'Breakfast + dinner',
          stay: 'Pahalgam hotel'
        },
        {
          title: 'A free day in Pahalgam',
          places: 'Pahalgam, Lidder riverside',
          description: 'A slow day around Pahalgam. You can ask for a side trip to Aru or Betaab Valley; local transport and entry fees are extra. The hotel may set up a bonfire for a charge, so ask them.',
          meals: 'Breakfast + dinner',
          stay: 'Pahalgam hotel'
        },
        {
          title: 'Back to Srinagar airport',
          places: 'Pahalgam → Srinagar airport',
          description: 'Breakfast, check out and drive back to Srinagar airport. Check a sensible flight time with us before you book your tickets.',
          meals: 'Breakfast',
          stay: 'Departure day, no overnight stay'
        }
      ],
      inclusions: [
        '5 nights in the selected hotel category',
        '5 breakfasts and 5 dinners',
        'Proposed shared Srinagar airport transfers',
        'Shared transport for the described main route',
        'One proposed short shared shikara ride, subject to conditions'
      ],
      exclusions: [
        'Flights or travel to and from Srinagar',
        'Lunches, snacks and drinks',
        'Gondola, garden entry and activity tickets',
        'Local union taxis, optional valley tours and bonfire charges',
        'Insurance, personal expenses and applicable taxes, if any'
      ],
      sources: [
        'https://divcomkashmir.jk.gov.in/tourist-place/dal-lake/',
        'https://www.jktdc.co.in/info.aspx?id=7',
        'https://jktdc.co.in/info.aspx?id=10'
      ]
    }
  };
})();
