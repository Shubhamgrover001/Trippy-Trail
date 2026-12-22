/*
 * Policy pop-ups (cancellation, refunds and so on).
 * The buttons are hidden in index.html and the texts say "Pending owner approval" until the owner confirms the terms.
 */
(() => {
  'use strict';
  const { $, $$, element, clickedOutside, closeOtherDialogs } = window.Trippy;
  const dialog = $('#policy-dialog');
  if (!dialog) return;
  const paymentNote = window.TRIPPY_PAYMENTS?.enabled
    ? 'Payments are handled by the payment provider; we never see or store card details'
    : 'This website takes no payments; you pay the team directly and we never see or store card details';
  const policies = {
    cancellation: {
      name: 'Cancellation and refunds',
      status: 'Pending owner approval',
      lead: 'No payment is taken on this website, so nothing can be cancelled or refunded here. Ask the team for the cancellation and refund terms before you pay.',
      topics: [
        'Who can cancel, and until when',
        'How refunds are calculated',
        'Refund timeline and method',
        'What happens if Trippy Trail changes or cancels a departure',
        'Weather and road-closure changes',
        'Costs that cannot be refunded, if any'
      ]
    },
    rescheduling: {
      name: 'Rescheduling',
      status: 'Pending owner approval',
      lead: 'Rules for changing a booking have not been approved yet. They will be published before real bookings open.',
      topics: [
        'Changing dates or the number of travellers',
        'Deadlines and any change fees',
        'Moving to another departure',
        'Passing a booking to another person'
      ]
    },
    payments: {
      name: 'Prices, taxes and payments',
      status: 'Pending owner approval',
      lead: 'Prices on this site are indicative. Estimates exclude taxes and extras, which are confirmed by the team.',
      topics: [
        'Whether prices include GST and other taxes',
        'Deposit and balance due dates',
        'Accepted payment methods',
        'Optional costs paid during the trip',
        'Invoice details'
      ]
    },
    terms: {
      name: 'Booking terms',
      status: 'Pending owner approval',
      lead: 'An estimate is not a confirmed booking. The team confirms your booking terms before you pay.',
      topics: [
        'What a booking confirmation means',
        'Group size and departure conditions',
        'Stay, meals and transport as agreed',
        'Safety, conduct and fitness expectations',
        'Weather, permissions and local rules, including bonfires',
        'Support contact during a trip'
      ]
    },
    privacy: {
      name: 'Privacy',
      status: 'Summary',
      lead: 'We only ask for what we need to plan your trip: your name, how to reach you, travel dates and group size. Saved trips, reviews and photos you add on this site stay in your own browser. We never sell your details.',
      topics: [
        'What we collect: name, phone, email, dates, group size and notes you choose to send',
        'Why: to answer you, plan and confirm your trip, and handle payments',
        paymentNote,
        'Shared only with the stays, drivers and partners needed to run your trip',
        'You can ask us to correct or delete your details at any time',
        'Questions: Trippytrail.in@gmail.com or +91 89209 33972'
      ]
    }
  };

  const switcher = $('.policy-switch', dialog);
  let opener = null;

  Object.entries(policies).forEach(([key, policy]) => {
    const button = element('button', 'policy-chip', policy.name);
    button.type = 'button';
    button.dataset.policy = key;
    switcher.append(button);
  });

  function render(key) {
    const policy = policies[key];
    const isPrivacy = key === 'privacy'; // the only policy with a full page of its own
    $('#policy-title').textContent = policy.name;
    $('#policy-status').textContent = policy.status;
    $('#policy-lead').textContent = policy.lead;
    $('#policy-topics-title').textContent = isPrivacy ? 'At a glance' : 'This policy will cover';
    $('#policy-topics').replaceChildren(...policy.topics.map(topic => element('li', '', topic)));
    $('#policy-full').hidden = !isPrivacy;
    $('#policy-note').textContent = isPrivacy
      ? 'This is a short summary. The full privacy policy has all the details.'
      : 'Placeholder only. The owner’s approved wording will replace this page. No terms are being offered yet.';
    $$('button', switcher).forEach(button => {
      if (button.dataset.policy === key) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }
  function open(key, trigger) {
    render(key);
    if (!dialog.open) {
      opener = trigger;
      closeOtherDialogs(dialog);
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    }
    $('#policy-title').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-policy]');
    if (!trigger) return;
    event.preventDefault();
    open(trigger.dataset.policy, trigger);
  });
  $('[data-policy-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (clickedOutside(event, dialog)) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
})();
