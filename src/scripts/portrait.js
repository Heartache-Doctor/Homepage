// Shared paint layer for the right hand, with the earphone between the fingertips.
const portrait = `
<defs>
 <image id="gesturePaint" width="887" height="1774" href="__HAND__"/>
 <clipPath id="thumbCut"><path d="M658 110Q686 110 729 136V264L603 235L583 177L641 144Z"/></clipPath>
 <clipPath id="indexCut"><path d="M208 0H658V115L641 144L583 177L536 283L478 316L436 374L305 360Z"/></clipPath>
 <clipPath id="palmCut"><path d="M0 1774V345L391 341L468 328L525 275Q578 224 614 225Q656 224 694 265L887 320V1774Z"/></clipPath>
</defs>
<g id="body">
<g id="head">
<image x="48" y="27" width="260" height="346.667" href="__PORTRAIT__"/>
<g transform="translate(48 27) scale(.23941)">
<defs><linearGradient id="lid" x2="0" y2="1"><stop stop-color="#ce744f"/><stop offset="1" stop-color="#ee985e"/></linearGradient></defs>
<defs>
 <clipPath id="eyeOpening"><path d="M535 321Q571 293 598 316Q567 326 535 321 M687 302Q715 274 742 294Q716 303 687 302"/></clipPath>
 <linearGradient id="eyeLight" x2=".08" y2="1"><stop stop-color="#743c30"/><stop offset=".58" stop-color="#d6a38b"/><stop offset="1" stop-color="#da9b7c"/></linearGradient>
 <g id="iris"><circle r="12.2" fill="#29151b"/><circle r="9.8" cy=".7" fill="#4d2923"/><circle cy="-1.4" r="7" fill="#170f16"/><circle cx="-3.5" cy="-3.8" r="1.65" fill="#ffe8c9"/><circle cx=".5" cy="-4.5" r=".9" fill="#dfbfac"/></g>
</defs>
<g id="glance" opacity="0" clip-path="url(#eyeOpening)">
 <path d="M530 300h74v26h-74z" fill="url(#eyeLight)"/>
 <path d="M681 279h65v26h-65z" fill="url(#eyeLight)"/>
 <g id="pupils"><use href="#iris" x="577" y="309"/><use href="#iris" transform="translate(720 290)scale(.92)"/></g>
 <path d="M530 324Q571 292 599 316M684 304Q715 273 745 295" stroke="#301820" stroke-width="5.5" opacity=".65" fill="none"/>
</g>
<g id="eyes">
<path d="M525 326Q559 284 604 316L606 322Q559 337 525 326M686 305Q708 268 747 295L742 299Q724 310 686 305" fill="url(#lid)"/>
<path d="M526 323Q565 331 603 318M687 303Q724 306 744 294" stroke-width="5" stroke-linecap="round" stroke="#472228" fill="none"/>
</g>
<path d="M529 293Q548 271 588 273M680 265Q702 251 728 251" stroke="#ffeca6" opacity=".43" stroke-width="3" fill="none"/>
</g>
</g>
<g id="behindHand">
 <g id="thumb"><use href="#gesturePaint" clip-path="url(#thumbCut)"/></g>
</g>
<path id="cord" fill="none" stroke="#fff3cd" stroke-width="1.9" stroke-linecap="round"/>
<g id="bud">
 <path d="M-4 -4Q3 -8 5 -1L5 3L14 15Q14 18 11 18L0 6Q-9 5 -4 -4" fill="#fff6d8"/>
 <path d="M-2 3L1 4L12 17" stroke="#d0a890" fill="none"/>
</g>
<g id="arm" style="filter:drop-shadow(-1.1px 1.6px 1.6px #21111a66)">
 <g id="hand">
  <g id="indexFinger"><use href="#gesturePaint" clip-path="url(#indexCut)"/></g>
  <use href="#gesturePaint" clip-path="url(#palmCut)"/>
 </g>
</g>
</g>`

