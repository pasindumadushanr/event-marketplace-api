export const drivePolicy =
  "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'";

const steps = {
  connect: [
    'Connect Google Drive',
    'Choose the Google account where you want to keep your wedding photos and videos.',
    'We’ll create a new folder in your Drive. Uploads use your storage. Guests cannot browse your Drive.',
  ],
  connected: [
    'Google Drive connected',
    'Your wedding album folder is ready in Google Drive.',
    'Your guest QR code is not active yet. Message our team to activate it before sharing it with guests.',
  ],
  expired: [
    'This link is no longer valid',
    'The setup link has expired or has already been used.',
    'Ask our team to check your connection and send a new link if needed.',
  ],
  failed: [
    'Connection not confirmed',
    'We couldn’t confirm your Google Drive connection.',
    'Contact our team for a fresh setup link. Open it in the same browser until setup is complete.',
  ],
};

export function drivePage(step: keyof typeof steps) {
  const [title, description, next] = steps[step];
  const sinhala = {
    connect: 'ඡායාරූප සහ වීඩියෝ තබන Google ගිණුම තෝරන්න. අලුත් ෆෝල්ඩරයක් සෑදෙන අතර ඔබේ ගබඩා ඉඩ භාවිත වේ. අමුත්තන්ට ඔබේ Drive එක පිරික්සන්න බැහැ. මුරපදය කිසිවකුට දෙන්න එපා.',
    connected: 'Google Drive සම්බන්ධ වුණා. අමුත්තන්ට QR කේතය දෙන්න කලින් එය සක්‍රිය කරගන්න අපට පණිවිඩයක් එවන්න.',
    expired: 'මේ සබැඳිය කල් ඉකුත් වී හෝ දැනටමත් භාවිත කර ඇත. අවශ්‍ය නම් අලුත් සබැඳියක් අපෙන් ඉල්ලන්න.',
    failed: 'සම්බන්ධතාව තහවුරු කළ නොහැක. අපෙන් නව සබැඳියක් ඉල්ලා එකම බ්‍රවුසරයෙන් වැඩේ අවසන් කරන්න.',
  };
  const ready = step === 'connected';
  const start = step === 'connect';
  const message = encodeURIComponent(
    ready
      ? 'Hi Nakathata, our Google Drive is connected. Please activate our wedding QR code.'
      : 'Hi Nakathata, please check our Google Drive connection and help us finish setup.',
  );
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${title} · Nakathata Memories</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:32px 16px;background:radial-gradient(ellipse at left top,#f8e5be,transparent 55%),radial-gradient(ellipse at right bottom,#f4dedc,transparent 56%),#fffaf2;color:#472c21;text-align:center;font:16px/1.55 system-ui,sans-serif}
main{width:min(100%,540px);background:#fffefb;border:1px solid #dfc29a;box-shadow:0 22px 60px #69421614;border-radius:26px;padding:clamp(26px,6vw,48px) clamp(20px,6vw,46px);position:relative;overflow:hidden}
main:before,main:after{content:'';position:absolute;top:-108px;width:180px;height:180px;border:1px solid #e4c38e;border-radius:50%;box-shadow:0 0 0 9px #fff6e7,0 0 0 10px #edd6b5,0 0 0 20px #fffaf2,0 0 0 21px #f4e2c8}
main:before{left:-108px}main:after{right:-108px}
.brand{display:block;width:176px;height:auto;margin:auto}
small{display:block;letter-spacing:.23em;text-transform:uppercase;color:#95652b;font-size:11px;font-weight:600}
.icon{display:grid;place-items:center;border-radius:50%;width:68px;height:68px;margin:32px auto 20px;background:${ready ? '#edf4e9' : '#fbefe1'};color:${ready ? '#416547' : '#8c5227'};outline:1px solid #e5ca9e;outline-offset:5px}
h1{font:normal clamp(29px,5vw,39px)/1.12 Georgia,serif;letter-spacing:-.03em;margin:24px auto 12px;text-wrap:balance}
p{margin:0;color:#665349;text-wrap:pretty}
aside{margin:24px 0;padding:18px;border-radius:14px;background:#fbf4e8;font-size:15px}
aside small{margin-bottom:6px;letter-spacing:.14em}
button,a{display:block;width:100%;background:#803d52;color:white;border:none;border-radius:12px;padding:15px 10px;font:600 16px/1.4 system-ui;text-decoration:none;cursor:pointer}
button:hover,a:hover{background:#692d40}
footer{margin-top:16px;font-size:13px;color:#765e51}
[lang=si]{display:block;line-height:1.8;font-size:14px;margin-top:8px}</style></head><body><main>
<svg class="brand" xmlns="http://www.w3.org/2000/svg" width="1220" height="226" viewBox="0 0 1220 226" role="img"><title>Nakathata.lk</title>
<g transform="translate(112.8 112) scale(.44) translate(-256 -253.5)"><path fill="#B48A49" d="M256 41C163.28 128.28 163.98 232.63 256 343C348.02 232.63 348.72 128.28 256 41Z"/>
<path fill="#795720" d="M56.5 149C61.56 274.22 125.84 353.69 245.5 358C178.38 262.53 202.16 174.2 56.5 149ZM455.5 149C450.44 274.22 386.16 353.69 266.5 358C333.62 262.53 309.84 174.2 455.5 149Z"/>
<path fill="#795720" d="M153.5 389.5C183.75 428.05 214.8 454.2 256 466C297.2 454.2 328.25 428.05 358.5 389.5C323.4 402.02 295.36 409.5 256 409.5C216.64 409.5 188.6 402.02 153.5 389.5Z"/></g><g fill="#795720" fill-rule="evenodd"><path transform="translate(0 0)" d="M262 40.5H298.4L360.9 130.6V47.5L344.6 45.2V40.5H386V45.2L370.4 47.5V161.75H360.9L287.1 52.7V154.6L303.4 157V161.75H262V157L277.6 154.6V47.5L262 45.2Z"/>
<path transform="translate(0 0)" d="M406.5 77.8Q420.7 74.85 432.7 74.85C451.8 74.85 459 82.1 459 97.9V155.55L469.7 157.85V161.75H446.1L444.4 153.2C437.5 159.55 428.7 163.5 418.85 163.5C404.1 163.5 396.8 155.4 396.8 138.82C396.8 118.12 407.95 112.35 437.9 112.25L444.15 112.05V98.9C444.15 86.16 440.6 81.72 430.9 81.72Q421.1 81.72 414.54 85.85L411.15 96.6H406.5ZM444.15 118.35L434.75 118.62C417.15 119.22 411.55 122.35 411.55 137.45C411.55 148.25 415.1 153.6 423.7 153.6Q434.7 153.6 444.15 149.05Z"/>
<path transform="translate(0 0)" d="M475.6 33.15H503.25V120.8L538.14 83L529.1 80.4V76.55H558.95V80.4L548.65 82.95L524.3 107.4L555.3 155.3L564.75 157.85V161.75H529.65V157.85L537.55 155.4L514.8 118.85L503.25 130.9V155.4L512.2 157.85V161.75H477.55V157.85L488.4 155.4V39.4L475.6 37.05Z"/>
<path transform="translate(174.4 0)" d="M406.5 77.8Q420.7 74.85 432.7 74.85C451.8 74.85 459 82.1 459 97.9V155.55L469.7 157.85V161.75H446.1L444.4 153.2C437.5 159.55 428.7 163.5 418.85 163.5C404.1 163.5 396.8 155.4 396.8 138.82C396.8 118.12 407.95 112.35 437.9 112.25L444.15 112.05V98.9C444.15 86.16 440.6 81.72 430.9 81.72Q421.1 81.72 414.54 85.85L411.15 96.6H406.5ZM444.15 118.35L434.75 118.62C417.15 119.22 411.55 122.35 411.55 137.45C411.55 148.25 415.1 153.6 423.7 153.6Q434.7 153.6 444.15 149.05Z"/>
<path transform="translate(0 0)" d="M668.65 57.6H674.2V76.55H693.8V84.15H674.2V142.35Q674.2 154.05 683.6 154.05Q689.1 154.05 696.85 152.95V158.6Q685.9 163.5 676.35 163.5C664.7 163.5 659.35 157.65 659.35 144.85V84.15H648.25V80.35L659.4 76.55L668.65 57.6Z"/>
<path transform="translate(0 0)" d="M699.7 33.15H727.36V73.6L726.8 83.85Q745.9 74.75 756.7 74.75C770.3 74.75 777.35 83.65 777.35 99.2V155.4L787.85 157.85V161.75H751.05V157.85L762.5 155.4V101.05C762.5 90.3 758.7 85 748.2 85Q738.8 85 727.36 87.65V155.4L738.95 157.85V161.75H701.45V157.85L712.5 155.4V39.4L699.7 37.05Z"/>
<path transform="translate(400.15 0)" d="M406.5 77.8Q420.7 74.85 432.7 74.85C451.8 74.85 459 82.1 459 97.9V155.55L469.7 157.85V161.75H446.1L444.4 153.2C437.5 159.55 428.7 163.5 418.85 163.5C404.1 163.5 396.8 155.4 396.8 138.82C396.8 118.12 407.95 112.35 437.9 112.25L444.15 112.05V98.9C444.15 86.16 440.6 81.72 430.9 81.72Q421.1 81.72 414.54 85.85L411.15 96.6H406.5ZM444.15 118.35L434.75 118.62C417.15 119.22 411.55 122.35 411.55 137.45C411.55 148.25 415.1 153.6 423.7 153.6Q434.7 153.6 444.15 149.05Z"/>
<path transform="translate(225.8 0)" d="M668.65 57.6H674.2V76.55H693.8V84.15H674.2V142.35Q674.2 154.05 683.6 154.05Q689.1 154.05 696.85 152.95V158.6Q685.9 163.5 676.35 163.5C664.7 163.5 659.35 157.65 659.35 144.85V84.15H648.25V80.35L659.4 76.55L668.65 57.6Z"/>
<path transform="translate(533.25 0)" d="M406.5 77.8Q420.7 74.85 432.7 74.85C451.8 74.85 459 82.1 459 97.9V155.55L469.7 157.85V161.75H446.1L444.4 153.2C437.5 159.55 428.7 163.5 418.85 163.5C404.1 163.5 396.8 155.4 396.8 138.82C396.8 118.12 407.95 112.35 437.9 112.25L444.15 112.05V98.9C444.15 86.16 440.6 81.72 430.9 81.72Q421.1 81.72 414.54 85.85L411.15 96.6H406.5ZM444.15 118.35L434.75 118.62C417.15 119.22 411.55 122.35 411.55 137.45C411.55 148.25 415.1 153.6 423.7 153.6Q434.7 153.6 444.15 149.05Z"/>
<circle cx="1028.75" cy="153.45" r="10.8"/>
<path transform="translate(0 0)" d="M1055.45 33.15H1084.95V155.4L1099.6 157.85V161.75H1055.45V157.85L1070.1 155.4V39.4L1055.45 37.05Z"/>
<path transform="translate(631.3 0)" d="M475.6 33.15H503.25V120.8L538.14 83L529.1 80.4V76.55H558.95V80.4L548.65 82.95L524.3 107.4L555.3 155.3L564.75 157.85V161.75H529.65V157.85L537.55 155.4L514.8 118.85L503.25 130.9V155.4L512.2 157.85V161.75H477.55V157.85L488.4 155.4V39.4L475.6 37.05Z"/></g>
</svg>
<small>Memories</small>
<div class="icon" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ready ? 'M6 16l7 7L26 9' : start ? 'M3 9V6h10l3 4h13v16H3V9zm13 5v8m-4-4h8' : 'M16 6v13m0 6v1'}"/></svg></div>
<h1>${title}</h1><p>${description}</p>
<aside><small>${start ? 'Your storage' : 'Next step'}</small>${next}<span lang="si">${sinhala[step]}</span></aside>
${start ? '<form method="post"><button>Continue to Google →<span lang="si">Google වෙත යන්න</span></button></form>' : '<a rel="noreferrer" href="https://wa.me/94760762353?text=' + message + '">Message Nakathata on WhatsApp →<span lang="si">WhatsApp පණිවිඩයක් එවන්න</span></a>'}
<footer>${start ? 'Never share your Google password with anyone.' : 'Nakathata Studio · 076 076 2353'}</footer>
</main></body></html>`;
}
