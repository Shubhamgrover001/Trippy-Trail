/*
 * Makes the PDFs in the browser: the trip itinerary and the price estimate.
 * The PDF tools (pdf-libs.js, about 1 MB) and fonts download only when a visitor asks for a PDF.
 *
 * Positions are in points (1/72 inch) measured from the top-left corner of an A4 page.
 */
(() => {
  'use strict';
  const { formatDate, plural } = window.Trippy;
  const { formatMoney } = window.TrippyBooking;
  const FONT_URLS = ['assets/fonts/dm-sans-400.ttf', 'assets/fonts/dm-sans-600.ttf', 'assets/fonts/manrope-800.ttf'];
  const PAGE = { width: 595.28, height: 841.89 };
  const MARGIN = 44;
  const CONTENT_WIDTH = PAGE.width - MARGIN * 2;
  const COLUMN_WIDTH = (CONTENT_WIDTH - 30) / 2;
  const SECOND_COLUMN = MARGIN + COLUMN_WIDTH + 30;
  const LAST_LINE = 765; // content below this goes to a new page

  // ---- Loading ----------------------------------------------------------------------------

  let libsPromise;
  let fontsPromise;

  function loadLibs() {
    if (window.PDFLib && window.fontkit) return Promise.resolve();
    libsPromise ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/js/pdf-libs.js';
      script.onload = resolve;
      script.onerror = () => {
        libsPromise = null; // let the visitor try again
        script.remove();
        reject(new Error('The PDF tools could not be loaded.'));
      };
      document.head.append(script);
    });
    return libsPromise;
  }
  async function loadFont(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('The estimate fonts could not be loaded.');
    return response.arrayBuffer();
  }
  function loadFonts() {
    fontsPromise ||= Promise.all(FONT_URLS.map(loadFont)).catch(error => {
      fontsPromise = null; // let the visitor try again
      throw error;
    });
    return fontsPromise;
  }

  // ---- Text ----------------------------------------------------------------------------------

  /** One line of plain text, with every kind of dash as "-" (the PDF font has no others). */
  const clean = value => String(value ?? '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim();

  /** Letters of a word, keeping joined characters (for example in Hindi) together. */
  function splitLetters(word) {
    if (typeof Intl.Segmenter !== 'function') return Array.from(word);
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(word), part => part.segment);
  }

  /** Breaks text into lines that fit the width. measure(text) returns the width of a piece of text. */
  function wrap(value, width, measure) {
    const lines = [];
    let line = '';
    const finishLine = () => {
      if (line) lines.push(line);
      line = '';
    };
    for (const word of clean(value).split(' ')) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= width) { line = candidate; continue; }
      finishLine();
      if (measure(word) <= width) { line = word; continue; }
      // A word longer than the whole line is cut, so it never runs out of its column.
      for (const letter of splitLetters(word)) {
        if (line && measure(line + letter) > width) finishLine();
        line += letter;
      }
    }
    if (line || !lines.length) lines.push(line);
    return lines;
  }

  // ---- Drawing tools ---------------------------------------------------------------------------

  /** A pen that writes on the current page. pen.y is the next free line. */
  async function createPen(pdf, heading) {
    const { rgb } = window.PDFLib;
    const fontFiles = await loadFonts();
    const [regular, semibold, bold] = await Promise.all(fontFiles.map(file => pdf.embedFont(file, { subset: true })));
    const color = hex => rgb(...hex.match(/\w\w/g).map(part => parseInt(part, 16) / 255));
    const colors = {
      ink: color('143d32'),
      muted: color('5b6e62'),
      orange: color('ed632a'),
      lime: color('e4f18b'),
      pale: color('f1f4e8'),
      line: color('d9dfcf'),
      white: rgb(1, 1, 1)
    };

    const pen = {
      page: null,
      y: 0,
      fonts: { regular, semibold, bold },
      colors,

      text(value, x, top, { size = 10.5, font = regular, fill = colors.ink } = {}) {
        pen.page.drawText(clean(value), { x, y: PAGE.height - top - size, size, font, color: fill });
      },
      /** Text that ends at the right edge. */
      right(value, top, { size = 11, font = semibold, edge = PAGE.width - MARGIN } = {}) {
        pen.text(value, edge - font.widthOfTextAtSize(clean(value), size), top, { size, font });
      },
      box(x, top, width, height, fill) {
        pen.page.drawRectangle({ x, y: PAGE.height - top - height, width, height, color: fill });
      },
      rule(top, x = MARGIN, width = CONTENT_WIDTH) {
        const y = PAGE.height - top;
        pen.page.drawLine({ start: { x, y }, end: { x: x + width, y }, color: colors.line, thickness: 0.7 });
      },
      wrapText(value, width, size = 10.5, font = regular) {
        return wrap(value, width, line => font.widthOfTextAtSize(line, size));
      },
      /** Draws ready-made lines and returns the position below them. */
      lines(lines, x, top, options = {}) {
        const { leading = 15 } = options;
        lines.forEach((line, index) => pen.text(line, x, top + index * leading, options));
        return top + lines.length * leading;
      },
      paragraph(value, x, top, width, options = {}) {
        return pen.lines(pen.wrapText(value, width, options.size, options.font), x, top, options);
      },
      /** A small label with its value below, and optional grey details. */
      pair(label, value, x, top, detail = '') {
        pen.text(label, x, top, { size: 8.5, fill: colors.muted });
        const end = pen.paragraph(value, x, top + 15, COLUMN_WIDTH, { font: semibold, size: 11 });
        if (!detail) return end;
        return pen.paragraph(detail, x, end + 3, COLUMN_WIDTH, { size: 9, fill: colors.muted, leading: 13 });
      },
      section(label) {
        pen.text(label, MARGIN, pen.y, { size: 9, font: semibold, fill: colors.muted });
        pen.y += 25;
      },

      /** Starts a page with the logo, a title and a subtitle. */
      newPage(title, subtitle) {
        pen.page = pdf.addPage([PAGE.width, PAGE.height]);
        pen.page.drawCircle({ x: 59, y: PAGE.height - 52, size: 15, color: colors.orange });
        pen.page.drawSvgPath('M13 14c2 0 2 22 11 22s10-22 11-22M8 15c3-4 8-4 11-3m10 0c4-1 8 0 11 3', {
          x: 44, y: PAGE.height - 37, scale: 0.62, borderColor: colors.white, borderWidth: 3
        });
        pen.text('TrippyTrail', 83, 36, { size: 21, font: bold });
        pen.text('Good vibes. Great trails.', 83, 63, { size: 8.5, fill: colors.muted });
        pen.box(PAGE.width - MARGIN - 140, 41, 140, 25, colors.pale);
        pen.text(heading, PAGE.width - MARGIN - 128, 48, { size: 8.1, font: semibold });
        pen.rule(92);
        pen.text(title, MARGIN, 112, { size: 29, font: bold });
        pen.y = pen.paragraph(subtitle, MARGIN, 154, CONTENT_WIDTH, { size: 10, fill: colors.muted }) + 20;
      }
    };
    return pen;
  }

  // ---- Pages -------------------------------------------------------------------------------------

  function startCover(pen, trip, reference) {
    pen.newPage(trip.title, `${trip.region}  |  ${trip.duration}`);
    pen.y = Math.max(pen.y, 193);
    pen.text(`Reference: ${reference}`, MARGIN, pen.y, { size: 8.5, fill: pen.colors.muted });
    pen.right(`Prepared ${formatDate(new Date())}`, pen.y, { size: 8.5, font: pen.fonts.regular });
    pen.y += 34;
  }

  function drawItineraryCover(pen, trip, reference) {
    const { muted, pale } = pen.colors;
    startCover(pen, trip, reference);
    pen.y = pen.paragraph(trip.description, MARGIN, pen.y, CONTENT_WIDTH) + 20;
    pen.y = Math.max(
      pen.pair('START / FINISH', trip.start, MARGIN, pen.y, `Return to ${trip.end}`),
      pen.pair('MEALS', trip.mealSummary, SECOND_COLUMN, pen.y)
    ) + 20;
    pen.y = Math.max(
      pen.pair('STANDARD STAY', trip.packages.standard.stay, MARGIN, pen.y),
      pen.pair('COMFORT STAY', trip.packages.comfort.stay, SECOND_COLUMN, pen.y)
    ) + 22;
    pen.section('PLACES ON THE ROUTE');
    pen.y = pen.paragraph(trip.places.join('  |  '), MARGIN, pen.y, CONTENT_WIDTH, { size: 10 }) + 22;
    pen.box(MARGIN, pen.y, CONTENT_WIDTH, 52, pale);
    pen.paragraph(
      'Proposed plan only. Dates, prices, availability and arrangements are not confirmed. Please confirm everything with Trippy Trail before planning around this itinerary.',
      MARGIN + 16, pen.y + 11, CONTENT_WIDTH - 32, { size: 9, fill: muted, leading: 13 }
    );
  }

  /** Draws a name the PDF font has no letters for (for example in Hindi) as a small picture. */
  async function drawNameAsImage(pdf, pen, name, top) {
    await document.fonts.ready;
    const scale = 3, size = 11, leading = 17, pad = 8;
    const font = `600 ${size}px "DM Sans", sans-serif`;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to render the traveller name.');
    context.font = font;
    const lines = wrap(name, COLUMN_WIDTH - pad * 2, line => context.measureText(line).width);
    const height = lines.length * leading + pad * 2;
    // Setting the size clears the canvas, so the font is set again below.
    canvas.width = Math.ceil(COLUMN_WIDTH * scale);
    canvas.height = Math.ceil(height * scale);
    context.scale(scale, scale);
    context.font = font;
    context.textBaseline = 'alphabetic';
    context.fillStyle = '#143d32';
    lines.forEach((line, index) => context.fillText(line, pad, pad + size + index * leading));
    const image = await pdf.embedPng(canvas.toDataURL('image/png'));
    pen.page.drawImage(image, {
      x: MARGIN - pad, y: PAGE.height - (top - pad) - height, width: COLUMN_WIDTH, height
    });
    return top + lines.length * leading;
  }
  async function drawTravellerName(pdf, pen, leadName, top) {
    if (!leadName) return top;
    const { semibold } = pen.fonts;
    pen.text('LEAD TRAVELLER', MARGIN, top, { size: 8.5, fill: pen.colors.muted });
    const name = clean(leadName);
    const letters = new Set(semibold.getCharacterSet());
    const fontHasName = Array.from(name).every(character => letters.has(character.codePointAt(0)));
    if (fontHasName) return pen.paragraph(name, MARGIN, top + 15, COLUMN_WIDTH, { size: 11, font: semibold });
    return drawNameAsImage(pdf, pen, name, top + 15);
  }

  function drawPriceBox(pen, price, people) {
    const { regular, semibold, bold } = pen.fonts;
    const { muted, pale } = pen.colors;
    const top = pen.y;
    const left = MARGIN + 20;
    const edge = PAGE.width - MARGIN - 20;
    pen.box(MARGIN, top, CONTENT_WIDTH, 190, pale);
    pen.text('YOUR ESTIMATED PRICE', left, top + 17, { size: 9, font: semibold, fill: muted });
    pen.text(`${formatMoney(price.unitPaise)} × ${plural(people, 'traveller')}`, left, top + 43);
    pen.right(formatMoney(price.subtotalPaise), top + 43, { edge });
    pen.text(`Group saving (${price.discountPercent}%)`, left, top + 69);
    pen.right(`${price.discountPaise ? '-' : ''}${formatMoney(price.discountPaise)}`, top + 69, { edge });
    pen.rule(top + 98, left, CONTENT_WIDTH - 40);
    pen.text('Estimated total', left, top + 115, { size: 12, font: semibold });
    pen.right(formatMoney(price.totalPaise), top + 108, { size: 26, font: bold, edge });
    pen.text('Before applicable taxes. Extras excluded.', left, top + 151, { size: 8.7, fill: muted });
    pen.right(`${formatMoney(price.perPersonPaise)} per person`, top + 151, { size: 9, font: regular, edge });
    pen.y = top + 210;
  }

  async function drawEstimateCover(pdf, pen, { trip, draft, reference, methodLabel, departure }) {
    const { muted } = pen.colors;
    const stay = trip.packages[draft.packageKey];
    const offer = window.TRIPPY_BOOKING_POLICY;
    startCover(pen, trip, reference);
    pen.y = Math.max(
      pen.pair('DEPARTURE DATE', departure, MARGIN, pen.y, 'Departure - the team confirms seats'),
      pen.pair('YOUR GROUP', plural(draft.people, 'traveller'), SECOND_COLUMN, pen.y, trip.mealSummary)
    ) + 20;
    pen.y = Math.max(
      pen.pair('STAY STYLE', stay.label, MARGIN, pen.y, stay.stay),
      pen.pair('START / FINISH', trip.start, SECOND_COLUMN, pen.y, `Return to ${trip.end}`)
    ) + 18;
    const methodEnd = methodLabel ? pen.pair('SIMULATED PAYMENT METHOD', methodLabel, SECOND_COLUMN, pen.y) : pen.y;
    const nameEnd = await drawTravellerName(pdf, pen, draft.leadName, pen.y);
    pen.y = Math.max(nameEnd, methodEnd) + 24;

    drawPriceBox(pen, draft.quote, draft.people);
    pen.text('No payment taken. No reservation made.', MARGIN, pen.y, { font: pen.fonts.semibold, size: 11 });
    pen.y = pen.paragraph(
      'This is an estimate, not an invoice or booking confirmation. Final rates, taxes, availability and arrangements are confirmed with Trippy Trail.',
      MARGIN, pen.y + 21, CONTENT_WIDTH, { size: 9.5, fill: muted, leading: 14 }
    ) + 15;
    pen.paragraph(
      `Group offer: ${offer.discountPercent}% off for ${offer.minimumPeople}+ travellers. Your proposed itinerary and package details follow.`,
      MARGIN, pen.y, CONTENT_WIDTH, { size: 9, fill: muted, leading: 13 }
    );
  }

  function drawDays(pen, trip) {
    const { regular, semibold, bold } = pen.fonts;
    const { muted, lime } = pen.colors;
    const x = MARGIN + 55;
    const width = CONTENT_WIDTH - 55;
    pen.newPage('Day by day', `${trip.title}  |  ${trip.duration}  |  Stops and arrangements need confirmation.`);
    trip.itinerary.forEach((day, index) => {
      // Each block: its text, how it looks, and the gap below it.
      const blocks = [
        { text: day.title, size: 12, font: semibold, leading: 16, gap: 5 },
        { text: day.places, size: 9.5, font: regular, fill: muted, leading: 14, gap: 9 },
        { text: day.description, size: 10, font: regular, leading: 14.5, gap: 9 },
        { text: `Meals: ${day.meals}`, size: 9, font: regular, fill: muted, leading: 13, gap: 0 },
        { text: `Stay: ${day.stay}`, size: 9, font: regular, fill: muted, leading: 13, gap: 0 }
      ].map(block => ({ ...block, lines: pen.wrapText(block.text, width, block.size, block.font) }));
      const textHeight = blocks.reduce((height, block) => height + block.lines.length * block.leading, 0);
      if (pen.y + textHeight + 42 > LAST_LINE) {
        pen.newPage('Day by day (continued)', `${trip.title}  |  Proposed day-by-day itinerary`);
      }
      pen.box(MARGIN, pen.y, 37, 28, lime);
      pen.text(String(index + 1).padStart(2, '0'), MARGIN + 10, pen.y + 6, { size: 11, font: bold });
      let y = pen.y;
      blocks.forEach(block => { y = pen.lines(block.lines, x, y, block) + block.gap; });
      pen.rule(y + 16);
      pen.y = y + 32;
    });
  }

  function drawInclusions(pen, trip, packageLabel) {
    const { muted, orange } = pen.colors;
    pen.newPage('Included and not included', `${trip.title}  |  ${packageLabel}  |  Package scope`);

    function makeRoom(height) {
      if (pen.y + height <= LAST_LINE) return;
      pen.newPage('Included and not included (continued)', `${trip.title}  |  Package details continued`);
    }
    function list(label, items) {
      const wrapped = items.map(item => pen.wrapText(item, CONTENT_WIDTH - 18, 10));
      makeRoom(26 + wrapped.reduce((height, lines) => height + lines.length * 14 + 7, 0));
      pen.section(label);
      wrapped.forEach(lines => {
        pen.page.drawCircle({ x: MARGIN + 3, y: PAGE.height - pen.y - 6, size: 2, color: orange });
        pen.y = pen.lines(lines, MARGIN + 18, pen.y, { size: 10, leading: 14 }) + 7;
      });
      pen.y += 14;
    }
    function note(label, value) {
      const lines = pen.wrapText(value, CONTENT_WIDTH, 9.5);
      makeRoom(26 + lines.length * 14 + 14);
      pen.section(label);
      pen.y = pen.lines(lines, MARGIN, pen.y, { size: 9.5, fill: muted, leading: 14 }) + 18;
    }

    list('IN THE PACKAGE', trip.inclusions);
    list('BUDGET SEPARATELY FOR', trip.exclusions);
    note('ABOUT THE BONFIRE', trip.bonfire);
    note('BEFORE YOU SET OFF', trip.accessNote);
    note('CONFIRM WITH THE TEAM', 'Confirm dates, prices, applicable taxes, availability, room sharing, inclusions and cancellation terms directly with Trippy Trail before a real booking. No enquiry or booking has been sent by this page.');
    makeRoom(35);
    pen.text('WhatsApp or call +91 89209 33972, Trippytrail.in@gmail.com', MARGIN, pen.y, { size: 10, font: pen.fonts.semibold });
  }

  function drawFooters(pdf, pen, reference) {
    const pages = pdf.getPages();
    pages.forEach((page, index) => {
      pen.page = page;
      pen.rule(787);
      pen.text(`${reference}  |  Estimate`, MARGIN, 798, { size: 8, fill: pen.colors.muted });
      pen.right(`${index + 1} / ${pages.length}`, 798, { size: 8, font: pen.fonts.regular });
    });
  }

  // ---- Making and downloading a file ----------------------------------------------------------------

  async function createDocument(title, subject) {
    await loadLibs();
    if (!window.PDFLib || !window.fontkit) throw new Error('The PDF exporter has not loaded. Please reopen the page.');
    const pdf = await window.PDFLib.PDFDocument.create();
    const created = new Date();
    pdf.registerFontkit(window.fontkit);
    pdf.setTitle(title);
    pdf.setAuthor('Trippy Trail');
    pdf.setSubject(subject);
    pdf.setCreator('Trippy Trail estimate builder');
    pdf.setCreationDate(created);
    pdf.setModificationDate(created);
    pdf.setLanguage('en-IN');
    return pdf;
  }
  async function save(pdf, filename) {
    const url = URL.createObjectURL(new Blob([await pdf.save()], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function downloadItinerary(trip) {
    const reference = `TT-ITIN-${trip.id.toUpperCase()}`;
    const pdf = await createDocument(
      `Trippy Trail - ${trip.title} - Itinerary`,
      'Itinerary may change with weather and road conditions. Dates, prices and seats are confirmed by the team.'
    );
    const pen = await createPen(pdf, 'TRIP ITINERARY');
    drawItineraryCover(pen, trip, reference);
    drawDays(pen, trip);
    drawInclusions(pen, trip, 'Standard and Comfort options');
    drawFooters(pdf, pen, reference);
    await save(pdf, `Trippy_Trail_${trip.id}_Itinerary.pdf`);
  }

  /** estimate: { trip, draft, reference, methodLabel, departure } - see booking.js. */
  async function downloadEstimate(estimate) {
    const { trip, draft, reference } = estimate;
    const pdf = await createDocument(
      `Trippy Trail - ${trip.title} - Estimate ${reference}`,
      'Trip estimate. No payment taken and no reservation made.'
    );
    const pen = await createPen(pdf, 'TRIP ESTIMATE');
    await drawEstimateCover(pdf, pen, estimate);
    drawDays(pen, trip);
    drawInclusions(pen, trip, `${trip.packages[draft.packageKey].label} stay`);
    drawFooters(pdf, pen, reference);
    await save(pdf, `Trippy_Trail_${trip.id}_Estimate_${reference}.pdf`);
  }

  window.TrippyPdf = { downloadItinerary, downloadEstimate };
})();
