// How each simulation looks: its colour, its background and its buyer's drawing. Nothing here affects play.
// behind is the front page's line on the persuasion principles at work.
// To restyle a buyer, edit this file. To restyle the whole site, edit theme.css.
// front is the expression on the front page, if it isn't guarded.
// Drawings are 600 by 600 with the face near (301, 250). Parts marked data-f show only for the expressions they name.
(function (root) {
  // Eyes, eyebrows and mouth in four expressions, shared by the newer drawings.
  const features = ({ brow, eye = '#24141b', lip = '#8a3b36', nose, width = 5, wary = 'M265 229l23 1M316 225q12-8 24 0' }) => `<g fill="${eye}"><g data-f="guarded neutral warm"><ellipse cx="277" cy="248" rx="6" ry="7"/><ellipse cx="327" cy="248" rx="6" ry="7"/></g><g data-f="annoyed"><path d="M269 247h17v6h-17zM318 247h17v6h-17z"/></g></g>
<g fill="none" stroke="${brow}" stroke-width="${width}" stroke-linecap="round"><path data-f="neutral" d="M265 229q12-6 23-1M316 228q11-5 23 1"/><path data-f="warm" d="M264 224q12-9 24-3M316 221q12-6 24 3"/><path data-f="guarded" d="${wary}"/><path data-f="annoyed" d="M265 227l23 9M316 236l23-9"/></g>
<path d="M301 252q-9 19 3 23" fill="none" stroke="${nose}" stroke-width="4" stroke-linecap="round"/>
<g fill="none" stroke="${lip}" stroke-width="5" stroke-linecap="round"><path data-f="neutral" d="M285 296q17 6 33 0"/><path data-f="guarded" d="M287 298q14-3 28 1"/><path data-f="annoyed" d="M285 302q17-11 33-1"/></g><path data-f="warm" d="M279 291q23 6 45 0-6 21-22 21t-23-21z" fill="#fff" stroke="${lip}" stroke-width="4" stroke-linejoin="round"/>`;

  const cast = {
    'tom-followup': {
      colour: '#6fcfa8', front: 'warm', alt: 'Tom, on the phone in a family kitchen',
      behind: 'He agrees with everything and decides nothing. Follow his hints, let him see what waiting costs, and leave with a day in the diary.',
      room: `<rect width="600" height="600" fill="#6fcfa8"/><path d="M0 0h600v150H0z" fill="#84dab7"/>
<path d="M0 150h600v8H0z" fill="#4fae88"/><path d="M20 0h170v132H20zM400 0h90v132h-90zM498 0h102v132H498z" fill="#fff4dc"/><path d="M100 0h6v132h-6z" fill="#e5d5b2"/><circle cx="90" cy="112" r="5" fill="#c08a3a"/><circle cx="116" cy="112" r="5" fill="#c08a3a"/><circle cx="478" cy="112" r="5" fill="#c08a3a"/><circle cx="512" cy="112" r="5" fill="#c08a3a"/>
<path d="M22 196h152v320H22z" fill="#f4f7f8"/><path d="M22 300h152v7H22z" fill="#c3d0d4"/><path d="M150 226h9v52h-9zM150 330h9v76h-9z" fill="#97a8ae"/>
<path d="M38 216l58-5 4 66-58 5z" fill="#fff"/><path d="M46 270l18-26 14 16 10-12 8 18z" fill="#6fb6e8"/><circle cx="84" cy="228" r="7" fill="#ffb52e"/><path d="M60 206h16v10H60z" fill="#ef4130"/><path d="M106 234h34v44h-34z" fill="#ffe27a"/><path d="M112 246h22M112 256h22M112 266h14" stroke="#b08a20" stroke-width="3"/>
<path d="M470 286h110v16H470z" fill="#c98d5b"/><path d="M484 246h26v40h-26z" fill="#ef4130"/><path d="M516 256h20v30h-20z" fill="#ffcf33"/><path d="M544 236q18-22 26-2-2 14-10 22v30h-12v-30z" fill="#3f8f5e"/>
<path d="M0 500h600v100H0z" fill="#3d6b9c"/><path d="M0 486h600v20H0z" fill="#f2e2c4"/>`,
      person: `<path d="M272 306h58v76h-58z" fill="#d99a72"/><path d="M272 332q30 26 58 0v14q-28 30-58 4z" fill="#b87a55"/>
<path d="M144 600q-4-168 64-202l62-26q30 40 62 0l62 26q70 36 64 202z" fill="#f26b3a"/><path d="M332 372l62 26q70 36 64 202h-72q8-150-54-228z" fill="#d95727"/>
<path d="M254 380q46 62 94 0l14 8q-14 64-60 66-46-2-62-66z" fill="#ff8a5c"/><path d="M272 376q30 40 60 0l6 6q-36 50-72 0z" fill="#fff"/><path d="M276 444l-4 52M330 444l4 52" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<path d="M242 246q-14 2-10 22t18 18zM360 246q14 2 10 22t-18 18z" fill="#dba07a"/>
<path d="M244 230q0-66 57-66t57 66q0 92-57 104-57-12-57-104z" fill="#eebb95"/><path d="M301 164q57 0 57 66 0 92-57 104 34-36 34-100 0-42-34-70z" fill="#e0a57d"/>
<path d="M245 262q6 62 56 72 50-10 56-72-10 20-30 18-26-6-52 0-20 2-30-18z" fill="#b87b45" opacity=".55"/><path d="M276 288q25-14 50 0 2 24-24 26t-26-26z" fill="#e5ad87"/>
<path d="M238 236q-14-74 34-82-6-14 10-18 10 6 14 12 14-16 30-10 0 10-6 14 54 6 44 84-8-34-24-48-24 14-52 6-28 2-36 14-10 14-14 28z" fill="#a4632e"/><path d="M272 154q30-6 48-2 40 8 44 60-14-34-40-42-26-6-52-16z" fill="#bf7a3d"/>
${features({ brow: '#7c4720', nose: '#b87a55', lip: '#8a3b36', width: 6 })}
<g><path d="M362 214l30 8-16 88-28-8z" fill="#24303c"/><path d="M394 470q30-90 0-150-10-26-34-20-22 8-18 34 4 20 14 30l-14 130z" fill="#f26b3a"/><path d="M342 326q-6-40 14-60 6-10 14-4l24-4q14 4 8 20l2 34q0 22-22 28-28 6-40-14z" fill="#eebb95"/><path d="M372 270l28 2M370 286l30 2M370 302l28 2" stroke="#d99a72" stroke-width="4" stroke-linecap="round"/></g>
<g><path d="M176 482h84v82q0 14-14 14h-56q-14 0-14-14z" fill="#fff"/><path d="M178 500q-34-2-32 28t34 26" fill="none" stroke="#fff" stroke-width="12"/><path d="M176 512h84v16h-84z" fill="#2b1238"/><path d="M250 506q26-6 30 10t-6 20q10 6 4 18t-28 8z" fill="#eebb95"/><path d="M200 466q-8-12 2-22t2-20M230 466q-8-12 2-22t2-20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>`
    },
    'claire-enquiry': {
      colour: '#8cc4f2', alt: 'Claire, on the phone among moving boxes, holding a long list',
      behind: 'She’s worried, and pressure makes it worse. Name the feeling, and give her a fix for every fear.',
      room: `<rect width="600" height="600" fill="#8cc4f2"/><path d="M330 0h270v600H480z" fill="#a3d1f7"/>
<path d="M26 70h150v190H26z" fill="#fff"/><path d="M38 82h126v166H38z" fill="#ffe9b0"/><path d="M38 200q34-34 62-10t64-14v72H38z" fill="#f0a05c"/><circle cx="126" cy="122" r="18" fill="#fff"/><path d="M98 82h7v166h-7z" fill="#fff"/>
<path d="M432 96h144v12H432z" fill="#fff"/><path d="M448 56h22v40h-22z" fill="#ef4130"/><path d="M474 48h16v48h-16z" fill="#2b1238"/><path d="M494 60h20v36h-20z" fill="#ffcf33"/><path d="M536 70h28l-5 26h-18z" fill="#fff6e6"/><path d="M550 70q-22-10-20-30 20 4 20 26 4-28 24-28-2 22-24 32z" fill="#3f9a72"/>
<path d="M0 520h600v80H0z" fill="#e9c48e"/><path d="M0 520h600v9H0z" fill="#d6ab6e"/>
<path d="M14 380h150v144H14z" fill="#c98d5b"/><path d="M14 380h150v18H14z" fill="#b1764a"/><path d="M78 380h22v144H78z" fill="#ecd3a6"/><path d="M34 290h112v90H34z" fill="#d79c69"/><path d="M34 290h112v14H34z" fill="#bd8152"/><path d="M80 290h18v90H80z" fill="#f1dcb4"/>
<path d="M452 420h140v104H452z" fill="#d79c69"/><path d="M452 420h140v16H452z" fill="#bd8152"/><path d="M512 420h20v104h-20z" fill="#f1dcb4"/><path d="M470 460h26v32h-26z" fill="#fff" opacity=".7"/>`,
      person: `<circle cx="312" cy="128" r="36" fill="#9c3d1f"/><path d="M288 118q22-22 46 2" fill="none" stroke="#c25a30" stroke-width="7" stroke-linecap="round"/><path d="M282 146q28 12 56 0l4 12h-64z" fill="#ffcf33"/>
<path d="M234 262q-16-112 68-112 84 0 66 112-4 50-14 66l-20-20h-68l-20 20q-8-20-12-66z" fill="#8a3419"/>
<path d="M276 306h50v76h-50z" fill="#eab596"/><path d="M276 332q26 24 50 0v14q-24 28-50 4z" fill="#cf9273"/>
<path d="M166 600q-6-164 54-198l58-24q24 30 48 0l58 24q60 34 54 198z" fill="#8a5fbf"/><path d="M326 378l58 24q60 34 54 198h-64q8-148-48-222z" fill="#744da6"/>
<path d="M262 384q40 54 80 0l8 6-30 210h-36l-30-210z" fill="#fff"/><path d="M262 440h78M264 470h74M268 500h66M272 530h58" stroke="#f0a3b5" stroke-width="9"/>
<path d="M248 236q0-66 53-66t53 66q0 80-53 94-53-14-53-94z" fill="#fbd2b8"/><path d="M301 170q53 0 53 66 0 80-53 94 32-34 32-92 0-42-32-68z" fill="#f2bd9f"/>
<path d="M244 244q-6-86 58-88 64 2 56 88-6-34-30-52-34 26-66 20-14 10-18 32z" fill="#a84523"/>
<ellipse cx="262" cy="282" rx="11" ry="7" fill="#f29b8b" opacity=".6"/><ellipse cx="340" cy="282" rx="11" ry="7" fill="#f29b8b" opacity=".6"/>
${features({ brow: '#8a3419', nose: '#cf8d6f', lip: '#a83e44', width: 4, wary: 'M264 230q12-3 23-10M317 220q11 7 23 10' })}
<g fill="#fff" fill-opacity=".25" stroke="#2b1238" stroke-width="4.5"><circle cx="276" cy="249" r="21"/><circle cx="328" cy="249" r="21"/></g><path d="M297 246q5-5 10 0M255 244l-9-5M349 244l9-5" fill="none" stroke="#2b1238" stroke-width="4.5"/>
<g><path d="M356 218l26 6-14 82-24-6z" fill="#ef4130"/><path d="M388 470q26-88 0-146-10-24-32-18-20 8-16 32 4 18 12 28l-10 120z" fill="#8a5fbf"/><path d="M340 322q-6-36 12-54 6-10 14-4l20-2q14 4 8 18l2 32q0 20-20 26-26 6-36-16z" fill="#fbd2b8"/><path d="M368 274l24 2M366 288l26 2M366 302l24 2" stroke="#eab596" stroke-width="4" stroke-linecap="round"/></g>
<g><path d="M178 424l106-14 26 190H196z" fill="#fff"/><path d="M196 446l78-10M199 466l78-10M202 486l78-10M205 506l78-10M208 526l78-10M211 546l78-10M214 566l78-10" stroke="#b9a9c4" stroke-width="5" stroke-linecap="round"/><path d="M186 448l5 5 7-10M189 468l5 5 7-10M192 488l5 5 7-10" fill="none" stroke="#ef4130" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2 0)"/><path d="M172 548q34-20 56 0 6 16-12 24-30 8-44-24z" fill="#fbd2b8"/><path d="M152 600q4-54 34-58l28 34-14 24z" fill="#8a5fbf"/></g>`
    },
    'priya-appraisal': {
      colour: '#ffcf33', alt: 'Priya, standing in an empty rental unit with a folder',
      behind: 'She has heard it all before. Show her you listened, put evidence in her hands, and give your price with a reason.',
      room: `<rect width="600" height="600" fill="#ffcf33"/><path d="M0 0h600v600H470L330 0z" fill="#ffd95e"/>
<g><rect x="22" y="104" width="196" height="256" rx="4" fill="#fff"/><rect x="34" y="116" width="172" height="232" fill="#8fd6ee"/>
<path d="M34 268q40-26 86-10t86-8v98H34z" fill="#5fb58a"/><path d="M98 348V196h108v152z" fill="#d9583f"/><path d="M98 196h108v14H98z" fill="#a93c2b"/>
<path d="M116 226h26v34h-26zM162 226h26v34h-26zM116 284h26v34h-26zM162 284h26v34h-26z" fill="#ffe9ad"/>
<path d="M60 348c4-60-2-90 6-130" stroke="#f4e6d6" stroke-width="9" fill="none"/><path d="M34 176q8-34 40-34 40 4 36 44 -6 34-40 30-34 2-36-40z" fill="#3f9a72"/><path d="M34 176q8-34 40-34 14 2 22 10-30 0-34 40l-26 8z" fill="#58b389"/>
<rect x="116" y="116" width="8" height="232" fill="#fff"/><path d="M12 360h216v14H12z" fill="#fff"/><path d="M12 374h216v8H12z" fill="#e0a91b"/></g>
<g><path d="M462 0h6v96h-6z" fill="#2b1238"/><path d="M425 132q0-42 40-42t40 42z" fill="#ef4130"/><path d="M465 90q40 0 40 42h-24q0-32-16-42z" fill="#c92f20"/><path d="M447 132a18 14 0 0 0 36 0z" fill="#fff6d6"/></g>
<path d="M0 500h600v100H0z" fill="#7b4b94"/><path d="M0 500h600v10H0z" fill="#9a68b4"/>
<path d="M430 412h110v88H430z" fill="#c98d5b"/><path d="M430 412h110v14H430z" fill="#b1764a"/><path d="M476 412h18v88h-18z" fill="#ecd3a6"/>`,
      person: `<g>
<path d="M232 300q-34-150 68-156 104 4 70 156-6 40-20 48H252q-14-8-20-48z" fill="#2a1a22"/>
<path d="M272 310h58v70h-58z" fill="#a9683f"/><path d="M272 332q30 26 58 0v14q-28 30-58 4z" fill="#8d5231"/>
<path d="M150 600q-6-170 60-206l62-26q28 34 58 0l62 26q66 36 60 206z" fill="#0f8a8a"/><path d="M330 368l62 26q66 36 60 206h-70q10-150-52-232z" fill="#0b6f70"/>
<path d="M264 372q36 50 74 0l10 6-46 86-50-86z" fill="#fff"/><path d="M252 378l50 86-24 24-46-98zM348 378l-46 86 26 24 40-98z" fill="#13a3a1"/>
<path d="M246 232q0-66 55-66t55 66q0 88-55 100-55-12-55-100z" fill="#c07d50"/><path d="M301 166q55 0 55 66 0 88-55 100 34-34 34-96 0-42-34-70z" fill="#ad6c42"/>
<path d="M240 250q-4-96 66-94 64 4 56 94-10-52-42-66-34 24-66 20-10 14-14 46z" fill="#37222d"/>
<g fill="#24141b"><g data-f="guarded neutral warm"><ellipse cx="277" cy="246" rx="6" ry="7"/><ellipse cx="327" cy="246" rx="6" ry="7"/></g>
<g data-f="annoyed"><path d="M269 246h17v6h-17zM318 246h17v6h-17z"/></g></g>
<g fill="none" stroke="#24141b" stroke-width="5" stroke-linecap="round"><path data-f="neutral" d="M266 228q11-6 22-1M316 227q11-5 22 1"/><path data-f="warm" d="M265 224q11-9 23-3M316 221q12-6 23 3"/><path data-f="guarded" d="M266 227l22 3M316 224q11-9 22-1"/><path data-f="annoyed" d="M266 226l22 9M316 235l22-9"/></g>
<path d="M301 250q-8 20 2 24" fill="none" stroke="#8d5231" stroke-width="4" stroke-linecap="round"/>
<g fill="none" stroke="#7c2f2f" stroke-width="5" stroke-linecap="round"><path data-f="neutral" d="M286 295q16 5 32 0"/><path data-f="guarded" d="M287 296h28"/><path data-f="annoyed" d="M286 300q16-10 32-1"/></g><path data-f="warm" d="M280 290q22 6 44 0-6 20-22 20t-22-20z" fill="#fff" stroke="#7c2f2f" stroke-width="4" stroke-linejoin="round"/>
<g><path d="M186 470l150-22 22 118-150 24z" fill="#ef4130"/><path d="M196 462l138-20 4 14-138 20z" fill="#fff"/><path d="M190 540q34-24 62 0 6 20-14 28-34 6-48-28z" fill="#c07d50"/><path d="M150 600q0-60 46-66l30 40-20 26z" fill="#0f8a8a"/></g>
</g>`
    },
    'geoff-appraisal': {
      colour: '#ff9466', alt: 'Geoff, at the front gate with a statement and a calculator',
      behind: 'He wants to know the price in the first minute. Hold your nerve, compare it fairly, and get something back for anything you give.',
      room: `<rect width="600" height="600" fill="#ff9466"/><path d="M0 0h600v110H0z" fill="#ffb08a"/><circle cx="60" cy="66" r="34" fill="#fff0c9"/>
<path d="M330 150L470 40l160 110z" fill="#7d2f2a"/><path d="M350 150h260v300H350z" fill="#fff1df"/><path d="M350 150h260v12H350z" fill="#e2c9ae"/><path d="M540 20h30v66h-30z" fill="#a8453c"/><path d="M400 196h74v84h-74z" fill="#fff"/><path d="M408 204h58v68h-58z" fill="#7cc3e0"/><path d="M434 204h6v68h-6z" fill="#fff"/><path d="M500 196h70v210h-70z" fill="#2f7a78"/><circle cx="558" cy="308" r="5" fill="#ffcf33"/>
<path d="M340 146l60 22-3 8-62-20z" fill="#8d8f98"/>
<path d="M0 220q40-60 90-40 40-44 90 0 40 10 44 60v240H0z" fill="#3f8f5e"/><path d="M20 230q40-44 74-22 30-30 60-4-40 4-50 34-40-10-84-8z" fill="#5aab77"/>
<path d="M0 470h600v130H0z" fill="#6aa84f"/>
<g fill="#fff"><path d="M8 370l15-18 15 18v170H8zM56 370l15-18 15 18v170H56zM104 370l15-18 15 18v170h-30zM152 370l15-18 15 18v170h-30zM430 370l15-18 15 18v170h-30zM478 370l15-18 15 18v170h-30zM526 370l15-18 15 18v170h-30zM574 370l15-18 15 18v170h-30z"/><path d="M0 402h190v16H0zM0 490h190v16H0zM424 402h176v16H424zM424 490h176v16H424z"/></g>`,
      person: `<path d="M268 306h66v78h-66z" fill="#dd9f82"/><path d="M268 334q34 24 66 0v14q-32 28-66 4z" fill="#bd7d62"/>
<path d="M136 600q-6-166 66-200l66-26q32 36 66 0l66 26q74 36 66 200z" fill="#3f73b0"/>
<g stroke="#fff" stroke-width="4" opacity=".55"><path d="M176 420v180M212 402v198M248 388v212M356 388v212M392 402v198M428 424v176M160 440h284M146 480h312M140 520h322M138 560h326"/></g><path d="M334 374l66 26q74 36 66 200h-76q8-148-56-226z" fill="#1f4a80" opacity=".35"/>
<path d="M256 380l46 40 46-40 16 22-46 50-16-20-16 20-46-50z" fill="#5b8dc7"/><path d="M302 432v168" stroke="#1f4a80" stroke-width="4"/><circle cx="302" cy="472" r="5" fill="#fff"/><circle cx="302" cy="522" r="5" fill="#fff"/>
<path d="M238 240q-18 0-13 24t22 20zM364 240q18 0 13 24t-22 20z" fill="#dd9f82"/>
<path d="M242 226q0-64 59-64t59 64q2 96-59 108-61-12-59-108z" fill="#f2bfa4"/><path d="M301 162q59 0 59 64 2 96-59 108 36-34 36-104 0-42-36-68z" fill="#e3a88b"/>
<path d="M240 250q-14-34 2-58l12 6q-6 24-4 46zM362 250q14-34-2-58l-12 6q6 24 4 46z" fill="#e9e6ea"/>
<path d="M232 196q-2-62 70-64 72 2 70 64-68-22-140 0z" fill="#6d5a46"/><path d="M226 204q0-16 22-18 54-14 108 0 24 4 22 18-76-22-152 0z" fill="#54442f"/><path d="M256 150q46-16 92 0M302 134v52" stroke="#8a745a" stroke-width="4" fill="none"/>
<path d="M264 272q-6 8 2 12M340 272q6 8-2 12" fill="none" stroke="#c98a6d" stroke-width="3" stroke-linecap="round"/>
${features({ brow: '#a39ba8', nose: '#bd7d62', lip: '#8a3b36', width: 9, wary: 'M265 226l23 7M316 233l23-7' })}
<path d="M264 294q10-20 38-14 28-6 38 14-18 6-38-2-20 8-38 2z" fill="#f3f0f4"/><path d="M302 280q28-6 38 14-18 6-38-2z" fill="#ddd8e0"/>
<g><path d="M368 440h64v74h-64z" fill="#2b1238"/><path d="M376 448h48v16h-48z" fill="#bfe3c4"/><g fill="#fff"><path d="M376 472h12v9h-12zM394 472h12v9h-12zM376 486h12v9h-12zM394 486h12v9h-12z"/></g><path d="M412 472h12v23h-12z" fill="#ef4130"/><path d="M360 492h82v66q-40 22-82 0z" fill="#35639a"/><path d="M360 492h82v8h-82z" fill="#5b8dc7"/></g>
<g><path d="M158 440l122-12 16 134-122 14z" fill="#fff"/><path d="M174 460l60-6M176 480l84-8M178 498l84-8M180 516l84-8" stroke="#a99bb3" stroke-width="5" stroke-linecap="round"/><path d="M182 538l84-8" stroke="#ef4130" stroke-width="7" stroke-linecap="round"/><ellipse cx="248" cy="533" rx="30" ry="14" fill="none" stroke="#ef4130" stroke-width="4"/><path d="M150 530q34-18 58 0 8 20-12 28-34 8-46-28z" fill="#f2bfa4"/><path d="M118 600q4-62 42-68l32 38-16 30z" fill="#3f73b0"/></g>`
    },
    'grant-coldcall': {
      colour: '#bba2f7', alt: 'Grant, outside an office tower, checking the time with an earphone in',
      behind: 'He has heard every promise, so more promises make it worse. Stop early, let clients like him vouch for you, and ask the moment he’s ready.',
      room: `<rect width="600" height="600" fill="#bba2f7"/><path d="M0 0h600v180H0z" fill="#cbb8fb"/>
<path d="M0 210h70v300H0zM500 150h100v360H500z" fill="#9b7fe0"/><path d="M16 60h170v450H16z" fill="#4b3a8c"/><path d="M400 100h110v410H400z" fill="#5d49a6"/>
<g fill="#ffe28a"><path d="M36 86h30v26H36zM86 86h30v26H86zM136 134h30v26h-30zM36 134h30v26H36zM86 182h30v26H86zM136 230h30v26h-30zM36 278h30v26H36zM86 278h30v26H86zM136 326h30v26h-30zM36 374h30v26H36zM418 124h24v22h-24zM468 166h24v22h-24zM418 208h24v22h-24zM468 250h24v22h-24zM418 334h24v22h-24zM468 292h24v22h-24z"/></g>
<g fill="#7a67c4"><path d="M136 86h30v26h-30zM86 134h30v26H86zM36 182h30v26H36zM136 182h30v26h-30zM36 230h30v26H36zM86 230h30v26H86zM136 278h30v26h-30zM36 326h30v26H36zM86 326h30v26H86zM86 374h30v26H86zM136 374h30v26h-30zM468 124h24v22h-24zM418 166h24v22h-24zM468 208h24v22h-24zM418 250h24v22h-24zM418 292h24v22h-24zM468 334h24v22h-24z"/></g>
<path d="M0 500h600v100H0z" fill="#3a2b6e"/><path d="M0 500h600v9H0z" fill="#8f79d6"/>`,
      person: `<path d="M270 306h62v78h-62z" fill="#b97f55"/><path d="M270 332q32 26 62 0v14q-30 28-62 4z" fill="#97613c"/>
<path d="M134 600q-4-166 68-200l64-26q34 30 70 0l64 26q74 36 68 200z" fill="#24335c"/><path d="M336 374l64 26q74 36 68 200h-76q6-150-56-226z" fill="#1a2546"/>
<path d="M262 380q40 44 80 0l10 8-50 150-50-150z" fill="#fff"/><path d="M262 380l40 36-20 26-32-56zM342 380l-40 36 20 26 32-56z" fill="#eef0f7"/>
<path d="M250 384l52 154-34 10-56-110 28-6-14-30zM354 384l-52 154 34 10 56-110-28-6 14-30z" fill="#33467a"/>
<path d="M386 470l34-8 2 24-32 4z" fill="#ff7a59"/>
<path d="M242 242q-15 0-11 23t19 19zM360 242q15 0 11 23t-19 19z" fill="#b97f55"/>
<path d="M245 230q0-66 56-66t56 66q2 60-16 82-18 22-40 22t-40-22q-18-22-16-82z" fill="#d49a6c"/><path d="M301 164q56 0 56 66 2 60-16 82-18 22-40 22 32-36 32-104 0-42-32-66z" fill="#c2885b"/>
<path d="M241 244q-12-60 12-78 20-26 62-22 44 2 48 44 2 30-4 56-4-32-16-48-40 2-72-14-22 12-24 30z" fill="#1d1a22"/><path d="M262 160q34-18 74 2M258 172q40-18 88 4" fill="none" stroke="#45404f" stroke-width="4" stroke-linecap="round"/>
<path d="M284 320q17 6 34 0" fill="none" stroke="#97613c" stroke-width="3" stroke-linecap="round"/>
${features({ brow: '#1d1a22', nose: '#97613c', lip: '#7c2f2f', width: 7, wary: 'M265 230l23 1M316 222q13-7 24 3' })}
<path d="M360 256q10-2 10 8t-8 10v20q-5 3-7-1v-30q0-6 5-7z" fill="#fff"/>
<g><path d="M126 600q-2-90 60-112l70-26 18 48-66 34q-14 20-14 56z" fill="#24335c"/><path d="M186 488l70-26 18 48-66 34z" fill="#33467a"/><path d="M250 464l14-5 18 48-14 6z" fill="#fff"/><path d="M262 458q40-22 70-8 18 10 12 26-10 26-62 32z" fill="#d49a6c"/><path d="M308 462l34 4M306 476l34 4M302 490l28 2" stroke="#b97f55" stroke-width="4" stroke-linecap="round"/><path d="M264 455l14-5 19 50-15 5z" fill="#1d1a22"/><circle cx="281" cy="477" r="19" fill="#ffcf33"/><circle cx="281" cy="477" r="13" fill="#fff"/><path d="M281 468v9l7 4" fill="none" stroke="#1d1a22" stroke-width="3" stroke-linecap="round"/></g>`
    }
  };

  // When each expression shows. Trust and patience run from 0 to 100.
  const look = { annoyed_below_patience: 22, warm_from_trust: 62, guarded_below_trust: 42, annoyed_after: ['push', 'failed_close', 'repeat'] };

  const drawing = (c, view, fit, room, mood = 'guarded') => `<svg class="face ${mood}" viewBox="${view}" preserveAspectRatio="${fit}" role="img" aria-label="${c.alt}">${room ? c.room : ''}<g class="who">${c.person}</g></svg>`;
  const api = { cast, look, drawing };
  if (typeof module !== 'undefined') module.exports = api; else root.Cast = api;
})(this);
