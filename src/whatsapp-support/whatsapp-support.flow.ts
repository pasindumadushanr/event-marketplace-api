const welcome = [
  'Hi! Welcome to Nakathata.lk 👋',
  'ආයුබෝවන්! Nakathata.lk වෙත සාදරයෙන් පිළිගනිමු.',
  '',
  'Which language would you prefer? / ඔබ කැමති භාෂාව තෝරන්න.',
  '1️⃣ සිංහල',
  '2️⃣ English',
  '',
  'Reply with 1 or 2. / 1 හෝ 2 ලෙස පිළිතුරු එවන්න.',
  'For a person, type your question. / කණ්ඩායමේ උදව් සඳහා ඔබේ ප්‍රශ්නය ලියන්න.',
].join('\n');

// The team verifies the design code and price in the conversation.
const templateCode = /^[A-Z]{1,4}\d{1,5}$/;

const messages = {
  en: {
    menu: 'How can we help?\n\n1️⃣ Find a wedding or event vendor\n2️⃣ Join Nakathata.lk as a vendor\n3️⃣ Get help with my vendor account or profile\n4️⃣ Order a digital invitation or check an existing order\n5️⃣ Ask something else\n\nReply with the number that matches your request.',
    find: 'Find vendors: https://nakathata.lk/search\n\nIf you need help, send the service, town, and event date. Confirm prices and availability directly with the vendor.',
    join: 'Register as a vendor: https://nakathata.lk/vendor/register\n\nThen complete your business page and submit it for review. Reply HELP if you get stuck.',
    profile:
      'Vendor profile help\n1. Sign in: https://nakathata.lk/vendor/login\n2. Open Edit My Business Page.\n3. Add your details and photos, then save.\n4. Tap View as customer to preview.\n5. Tap Submit for review when ready.\n\nReply HELP if you get stuck. Don’t share your password or verification code.',
    invitation:
      'Browse the invitation designs: https://nakathata.lk/invitation-templates\n\nReply with the template code shown on the design (e.g. W01), or reply STATUS for an existing order.',
    code: 'Thanks. Your template code has been sent in this chat. This is not an order confirmation; our team will confirm the design and price.',
    invalidCode:
      'Please send the template code as shown on the design (e.g. W01), or reply HELP if you can’t find it.',
    status: 'Please send your order reference or the name you ordered under.',
    help: 'Please send your business name and tell us where you got stuck. Don’t send your password or verification code.',
    other: 'Tell us briefly what you need help with.',
    handoff:
      'Thanks. Someone from our team will reply when available. Type MENU if you need the main menu again.',
  },
  si: {
    menu: 'අපට ඔබට උදව් කළ හැක්කේ කොහොමද?\n\n1️⃣ උත්සවයකට සේවා සපයන්නෙකු සොයා ගැනීම\n2️⃣ සේවා සපයන්නෙකු ලෙස Nakathata.lk වෙත එක්වීම\n3️⃣ මගේ ගිණුම හෝ ව්‍යාපාරික පිටුව සඳහා උදව්\n4️⃣ ඩිජිටල් ආරාධනා පත්‍රයක් ඇණවුම් කිරීම හෝ ඇණවුමක් ගැන විමසීම\n5️⃣ වෙනත් ප්‍රශ්නයක්\n\nඔබට අදාළ අංකය එවන්න.',
    find: 'සේවා සපයන්නන් සොයන්න: https://nakathata.lk/search\n\nඋදව් අවශ්‍ය නම් සේවාව, නගරය සහ උත්සව දිනය එවන්න. මිල සහ දිනය සේවා සපයන්නාගෙන් තහවුරු කරගන්න.',
    join: 'සේවා සපයන්නෙකු ලෙස ලියාපදිංචි වන්න: https://nakathata.lk/vendor/register\n\nව්‍යාපාරික පිටුව සම්පූර්ණ කර සමාලෝචනයට එවන්න. උදව් අවශ්‍ය නම් HELP එවන්න.',
    profile:
      'ව්‍යාපාරික පිටුව සකස් කරන්නේ මෙහෙමයි:\n1. පිවිසෙන්න: https://nakathata.lk/vendor/login\n2. Edit My Business Page තෝරන්න.\n3. විස්තර සහ ඡායාරූප එකතු කර සුරකින්න.\n4. View as customer තෝරා පිටුව බලන්න.\n5. සූදානම් වූ විට Submit for review තෝරන්න.\n\nඋදව් අවශ්‍ය නම් HELP එවන්න. මුරපද හෝ තහවුරු කිරීමේ කේත එවන්න එපා.',
    invitation:
      'ආරාධනා පත්‍ර බලන්න: https://nakathata.lk/invitation-templates\n\nඔබ කැමති නිර්මාණයේ කේතය එවන්න (උදා: W01). කලින් කළ ඇණවුමක් ගැන විමසීමට STATUS එවන්න.',
    code: 'ස්තූතියි. ඔබේ නිර්මාණ කේතය මේ chat එකේ ලැබුණා. මෙය ඇණවුම තහවුරු කිරීමක් නොවේ. අපේ කණ්ඩායම නිර්මාණය සහ මිල තහවුරු කරයි.',
    invalidCode:
      'නිර්මාණයේ සඳහන් කේතය එවන්න (උදා: W01). එය සොයාගත නොහැකි නම් HELP එවන්න.',
    status: 'ඇණවුම් අංකය හෝ ඇණවුම කළ නම එවන්න.',
    help: 'ඔබේ ව්‍යාපාරයේ නම සහ ගැටලුව එවන්න. මුරපද හෝ තහවුරු කිරීමේ කේත එවන්න එපා.',
    other: 'ඔබට අවශ්‍ය උදව්ව කෙටියෙන් විස්තර කරන්න.',
    handoff:
      'ස්තූතියි. අපේ කණ්ඩායමේ කෙනෙකු ඔබට පිළිතුරු එවයි. ප්‍රධාන මෙනුවට යාමට MENU එවන්න.',
  },
};

type Language = 'en' | 'si';
type Step =
  'language' | 'menu' | 'invitation' | 'profile' | 'details' | 'handoff' | 'manual';
export type FlowState = { step: Step; language?: Language };

export function nextReply(
  state: FlowState | undefined,
  input: string,
): { state: FlowState; text?: string } {
  const key = input
    .normalize('NFKC')
    .replace(/[\uFE0F\u20E3]/g, '')
    .trim()
    .toUpperCase();
  if (state?.step === 'manual' && key !== 'MENU') return { state };
  if (state?.step === 'handoff' && key !== 'MENU' && key !== 'LANGUAGE')
    return { state };
  if (
    !state ||
    key === 'LANGUAGE' ||
    (state.step !== 'language' && !state.language)
  )
    return { state: { step: 'language' }, text: welcome };
  if (state.step === 'language') {
    const language = key === '1' ? 'si' : key === '2' ? 'en' : null;
    return language
      ? { state: { step: 'menu', language }, text: messages[language].menu }
      : key === 'MENU'
        ? { state, text: welcome }
        : { state: { step: 'handoff' }, text: messages.si.handoff + '\n' + messages.en.handoff };
  }

  const language = state.language!;
  const copy = messages[language];
  const reply = (step: Step, message: keyof typeof copy) => ({
    state: { step, language },
    text: copy[message],
  });
  if (key === 'MENU') return reply('menu', 'menu');
  if (key === 'HELP') return reply('details', 'help');

  switch (state.step) {
    case 'menu':
      if (key === '1') return reply('details', 'find');
      if (key === '2') return reply('details', 'join');
      if (key === '3') return reply('profile', 'profile');
      if (key === '4') return reply('invitation', 'invitation');
      if (key === '5') return reply('details', 'other');
      return reply('handoff', 'handoff');
    case 'invitation':
      if (key === 'STATUS') return reply('details', 'status');
      if (templateCode.test(key)) return reply('handoff', 'code');
      return reply('handoff', 'handoff');
    default:
      return reply('handoff', 'handoff');
  }
}
