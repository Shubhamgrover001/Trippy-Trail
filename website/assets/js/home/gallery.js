/*
 * Gallery (#gallery): photo grid, filters and the full-screen viewer.
 * To add a photo, put the full size and a "-800" copy in assets/img/trips/ and add an entry to "photos" below.
 */
(() => {
  'use strict';
  const { $, $$, element, plural, clickedOutside, closeOtherDialogs } = window.Trippy;
  const places = {
    ours: 'From our trips',
    shangarh: 'Shangarh',
    jibhi: 'Jibhi, Shoja & Tirthan',
    kashmir: 'Kashmir'
  };

  // Photos with an author come from Unsplash. Their licence asks for the credit, so keep it.
  const photos = [
    {
      id: 'trip-01', trip: 'ours',
      caption: 'All of us, ready to go',
      src: 'assets/img/trips/trip-01.jpg',
      alt: 'A Trippy Trail group standing together outside a wooden house among green trees',
      width: 1280, height: 720
    },
    {
      id: 'trip-02', trip: 'ours',
      caption: 'Cheering on the meadow',
      src: 'assets/img/trips/trip-02.jpg',
      alt: 'Travellers cheering and posing on a green hillside meadow',
      width: 720, height: 1280
    },
    {
      id: 'trip-03', trip: 'ours',
      caption: 'A break at the top',
      src: 'assets/img/trips/trip-03.jpg',
      alt: 'Friends sitting on a stone wall with mountains and blue sky behind them',
      width: 960, height: 1280
    },
    {
      id: 'trip-04', trip: 'ours',
      caption: 'Group photo at the waterfall',
      src: 'assets/img/trips/trip-04.jpg',
      alt: 'A large group of travellers posing on rocks in front of a waterfall',
      width: 1280, height: 960
    },
    {
      id: 'trip-05', trip: 'ours',
      caption: 'A rainbow at the falls',
      src: 'assets/img/trips/trip-05.jpg',
      alt: 'Travellers standing on rocks below a waterfall with a small rainbow in the spray',
      width: 960, height: 1280
    },
    {
      id: 'trip-06', trip: 'ours',
      caption: 'Winter jackets on',
      src: 'assets/img/trips/trip-06.jpg',
      alt: 'A group in winter jackets standing in front of a tall waterfall',
      width: 1280, height: 720
    },
    {
      id: 'trip-07', trip: 'ours',
      caption: 'At the gate',
      src: 'assets/img/trips/trip-07.jpg',
      alt: 'Travellers standing in front of a stone gateway',
      width: 1280, height: 720
    },
    {
      id: 'trip-08', trip: 'ours',
      caption: 'Made it up',
      src: 'assets/img/trips/trip-08.jpg',
      alt: 'Travellers at a high point under a clear blue sky, one holding a yellow sign',
      width: 720, height: 1280
    },
    {
      id: 'trip-09', trip: 'ours',
      caption: 'Ready for the walk',
      src: 'assets/img/trips/trip-09.jpg',
      alt: 'A group of travellers standing on a mountain road below terraced hillsides',
      width: 960, height: 1280
    },
    {
      id: 'trip-10', trip: 'ours',
      caption: 'Group selfie',
      src: 'assets/img/trips/trip-10.jpg',
      alt: 'A close-up group selfie of smiling travellers among pine trees',
      width: 900, height: 1600
    },
    {
      id: 'trip-11', trip: 'ours',
      caption: 'Evenings together',
      src: 'assets/img/trips/trip-11.jpg',
      alt: 'Friends hugging and laughing at a dinner table indoors',
      width: 1280, height: 960
    },
    {
      id: 'trip-12', trip: 'ours',
      caption: 'Standing at the falls',
      src: 'assets/img/trips/trip-12.jpg',
      alt: 'A traveller standing on rocks beside a waterfall with a rainbow',
      width: 960, height: 1280
    },
    {
      id: 'trip-13', trip: 'ours',
      caption: 'Waterfall in the forest',
      src: 'assets/img/trips/trip-13.jpg',
      alt: 'A thin waterfall falling through green forest onto rocks',
      width: 720, height: 1280
    },
    {
      id: 'trip-14', trip: 'ours',
      caption: 'Open meadow, big sky',
      src: 'assets/img/trips/trip-14.jpg',
      alt: 'A wide meadow with a grazing cow, a village and mountains under clouds',
      width: 960, height: 1280
    },
    {
      id: 'trip-15', trip: 'ours',
      caption: 'Village above the meadow',
      src: 'assets/img/trips/trip-15.jpg',
      alt: 'A hillside village above a green meadow with clouds over the hills',
      width: 960, height: 1280
    },
    {
      id: 'trip-16', trip: 'ours',
      caption: 'Wooden temple on the meadow',
      src: 'assets/img/trips/trip-16.jpg',
      alt: 'A wooden temple standing on a green meadow below forest and clouds',
      width: 960, height: 1280
    },
    {
      id: 'trip-17', trip: 'ours',
      caption: 'Night sky',
      src: 'assets/img/trips/trip-17.jpg',
      alt: 'A sky full of stars above dark treetops',
      width: 960, height: 1280
    },
    {
      id: 'trip-18', trip: 'ours',
      caption: 'Stays among the pines',
      src: 'assets/img/trips/trip-18.jpg',
      alt: 'Wooden houses among pine trees with white clouds behind',
      width: 960, height: 1280
    },
    {
      id: 'trip-19', trip: 'ours',
      caption: 'Lights on at night',
      src: 'assets/img/trips/trip-19.jpg',
      alt: 'A glass-fronted cafe lit up at night',
      width: 960, height: 1280
    },
    {
      id: 'trip-20', trip: 'ours',
      caption: 'Sunset over the ridge',
      src: 'assets/img/trips/trip-20.jpg',
      alt: 'An orange sunset glow above a dark forested ridge',
      width: 720, height: 1280
    },
    {
      id: 'trip-21', trip: 'ours',
      caption: 'Layers of hills',
      src: 'assets/img/trips/trip-21.jpg',
      alt: 'Layers of blue hills fading into the haze',
      width: 960, height: 1280
    },
    {
      id: 'web-jibhi-valley', trip: 'jibhi',
      caption: 'Mist over the hills, Jibhi',
      src: 'assets/img/jibhi-mist-hills-hero.webp',
      alt: 'Mist over forested hills and snowy ridges in Jibhi, Himachal Pradesh',
      author: 'Aryan Nikhil',
      source: 'https://unsplash.com/photos/green-trees-on-mountain-during-daytime-jSyzETbKch4',
      width: 1800, height: 830, ratio: 1.3, mobileRatio: .88
    },
    {
      id: 'web-shangarh-meadow', trip: 'shangarh',
      caption: 'Shangarh meadow',
      src: 'assets/img/shangarh-green-meadows.webp',
      alt: 'Green Shangarh meadows beneath forested mountains',
      author: 'Gunjan Jha',
      source: 'https://unsplash.com/photos/brown-cow-on-green-grass-field-near-green-trees-and-mountains-under-blue-and-white-cloudy-MqnQzSj-mnE',
      width: 1800, height: 1200, ratio: 1.07, mobileRatio: .95
    },
    {
      id: 'web-jibhi-canopy', trip: 'jibhi',
      caption: 'Forest canopy, Jibhi',
      src: 'assets/img/jibhi-forest-canopy.webp',
      alt: 'A view up through the forest canopy in Jibhi',
      author: 'Shubham Nikam',
      source: 'https://unsplash.com/photos/a-group-of-trees-that-are-standing-in-the-grass-Ur4TYPpT_Ok',
      width: 1350, height: 1800, ratio: .82, mobileRatio: .75
    },
    {
      id: 'web-shangarh-sunset', trip: 'shangarh',
      caption: 'Evening light, Shangarh',
      src: 'assets/img/shangarh-village-sunset.webp',
      alt: 'A village path and sunset-lit mountains in Shangarh',
      author: 'Lakshit Somani',
      source: 'https://unsplash.com/photos/a-dirt-road-in-front-of-a-mountain-range-Xs9piDwbP5Q',
      width: 1800, height: 1013, ratio: 1.55, mobileRatio: 1.02
    },
    {
      id: 'web-kashmir-gadsar', trip: 'kashmir',
      caption: 'Gadsar Lake, Kashmir (not on our route)',
      src: 'assets/img/kashmir-gadsar-lake.webp',
      alt: 'Turquoise Gadsar Lake beneath rocky peaks in Kashmir',
      author: 'Vivek',
      source: 'https://unsplash.com/photos/lake-in-the-middle-of-mountains-gUsAcu6Ba_A',
      width: 1800, height: 1200, ratio: 1.05, mobileRatio: .82
    },
    {
      id: 'web-jibhi-mountains', trip: 'jibhi',
      caption: 'Snow peaks seen from Jibhi',
      src: 'assets/img/jibhi-mountain-views.webp',
      alt: 'Snow-covered mountains framed by pine branches, photographed from Jibhi',
      author: 'ASHISH RASTOGI',
      source: 'https://unsplash.com/photos/a-view-of-a-mountain-range-from-a-distance-mJqT31Hrndo',
      width: 1800, height: 1013, ratio: 1.33, mobileRatio: .96
    }
  ];

  // ---- Grid ------------------------------------------------------------------------------

  const grid = $('#gallery-grid');
  let shownPhotos = photos;

  function icon(name) {
    const SVG = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }
  function creditLink(photo) {
    const link = element('a', '', `${photo.author} / Unsplash`);
    link.href = photo.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  /** Width / height of a card. Very tall or wide photos are cropped to keep the grid even. */
  function cardRatio(photo) {
    return photo.ratio || Math.max(.85, Math.min(1.5, photo.width / photo.height));
  }
  function photoImage(photo) {
    const image = element('img');
    const fullWidth = photo.trip === 'ours' ? Math.max(photo.width, photo.height) : 1800;
    const smallCopy = photo.src.replace(/\.(webp|jpg)$/, '-800.$1');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.sizes = '(max-width: 700px) 100vw, 33vw';
    image.srcset = `${smallCopy} 800w, ${photo.src} ${fullWidth}w`;
    image.src = photo.src;
    image.alt = photo.alt;
    image.width = photo.width;
    image.height = photo.height;
    return image;
  }
  function photoCard(photo) {
    const button = element('button', 'gallery-photo-button');
    button.type = 'button';
    button.setAttribute('aria-label', `View photo: ${photo.caption}, ${places[photo.trip]}`);
    button.style.setProperty('--gallery-ratio', String(cardRatio(photo)));
    button.style.setProperty('--gallery-mobile-ratio', String(photo.mobileRatio || .9));
    button.addEventListener('click', () => openViewer(photo, button));

    const arrow = element('span');
    arrow.append(icon('diagonal'));
    const caption = element('span', 'gallery-photo-caption');
    caption.append(element('strong', '', photo.caption), arrow);
    button.append(photoImage(photo), element('span', 'gallery-location', places[photo.trip]), caption);

    const card = element('article', 'gallery-card');
    card.dataset.galleryId = photo.id;
    card.append(button);
    if (photo.author) {
      const credit = element('span');
      credit.append(creditLink(photo));
      const details = element('div', 'gallery-card-meta');
      details.append(credit, element('span', '', 'Destination inspiration'));
      card.append(details);
    }
    return card;
  }

  function showPhotos(filter) {
    shownPhotos = filter === 'all' ? photos : photos.filter(photo => photo.trip === filter);
    grid.replaceChildren(...shownPhotos.map(photoCard));
    $('#gallery-result-count').textContent = plural(shownPhotos.length, 'photo');
    $$('[data-gallery-filter]').forEach(button => {
      const active = button.dataset.galleryFilter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  $$('[data-gallery-filter]').forEach(button => {
    button.addEventListener('click', () => showPhotos(button.dataset.galleryFilter));
  });

  // ---- Full-screen viewer --------------------------------------------------------------------

  const viewer = $('#gallery-lightbox');
  let position = 0; // index in shownPhotos
  let opener = null;

  function showInViewer(index) {
    position = (index + shownPhotos.length) % shownPhotos.length;
    const photo = shownPhotos[position];
    const image = $('#gallery-lightbox-image');
    image.src = photo.src;
    image.alt = photo.alt;
    image.width = photo.width;
    image.height = photo.height;
    $('#gallery-lightbox-title').textContent = photo.caption;
    $('#gallery-lightbox-location').textContent = places[photo.trip];
    $('#gallery-lightbox-counter').textContent = `${position + 1} / ${shownPhotos.length}`;
    const credit = $('#gallery-lightbox-credit');
    if (photo.author) credit.replaceChildren('Photo by ', creditLink(photo), element('br'), 'Destination inspiration');
    else credit.textContent = 'Photo from a Trippy Trail trip';
    $('#gallery-lightbox-prev').disabled = shownPhotos.length < 2;
    $('#gallery-lightbox-next').disabled = shownPhotos.length < 2;
  }
  function openViewer(photo, button) {
    opener = button;
    closeOtherDialogs(viewer);
    showInViewer(shownPhotos.indexOf(photo));
    if (!viewer.open) viewer.showModal();
    document.body.style.overflow = 'hidden';
    $('#gallery-lightbox-close').focus({ preventScroll: true });
  }

  $('#gallery-lightbox-close').addEventListener('click', () => viewer.close());
  $('#gallery-lightbox-prev').addEventListener('click', () => showInViewer(position - 1));
  $('#gallery-lightbox-next').addEventListener('click', () => showInViewer(position + 1));
  viewer.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    showInViewer(position + step);
  });
  viewer.addEventListener('click', event => { if (clickedOutside(event, viewer)) viewer.close(); });
  viewer.addEventListener('close', () => {
    if ($('dialog[open]')) return;
    document.body.style.overflow = '';
    opener.focus({ preventScroll: true });
  });

  showPhotos('all');
})();
