// Original illustrations for entries without a photograph.
export function art(row){
 const i=row.art||[2,4,5][row.type], jar=i===4, bowl=i>=5
 const [bg,base]=[[],['#e9d5c9','#ba4742'],['#d9deca','#ede1be'],['#eadbbd','#bf7829'],['#efdacf','#9f3424'],['#d7d9be','#9eac57']][i]
 const shape=bowl?'M100 113 Q105 218 210 218 Q315 218 320 113 Z':jar?'M152 59 L152 79 Q130 88 130 108 V211 Q130 237 210 237 Q290 237 290 211 V108 Q290 88 268 79 V59Z':'M125 55 L143 212 Q146 239 210 239 Q274 239 277 212 L295 55Z'
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
 <defs>
 <filter id="paper"><feTurbulence baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter>
 <filter id="blur"><feGaussianBlur stdDeviation="7"/></filter>
 <clipPath id="cup"><path d="${shape}"/></clipPath>
 <linearGradient id="tea" x2=".13" y2="1"><stop stop-color="#43521c"/><stop offset=".32" stop-color="#869832"/><stop offset=".55" stop-color="#e2e4af"/><stop offset=".69" stop-color="#fff0d7"/><stop offset=".91" stop-color="${base}"/></linearGradient>
 <linearGradient id="glass"><stop stop-color="#402508" stop-opacity=".42"/><stop offset=".17" stop-color="white" stop-opacity=".24"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset=".93" stop-color="#35260d" stop-opacity=".32"/><stop offset="1" stop-color="white" stop-opacity=".6"/></linearGradient>
 </defs>
 <rect width="420" height="280" fill="${bg}"/>
 <path d="M0 0H420L0 204Z M420 26V56L0 258V228Z" fill="white" opacity=".25" filter="url(#blur)"/>
 <ellipse cx="250" cy="${bowl?218:231}" rx="115" ry="15" fill="#4a3719" opacity=".32" filter="url(#blur)"/>
 <g clip-path="url(#cup)"><rect x="90" y="50" width="240" height="195" fill="${jar?base:bowl?'#665b42':'url(#tea)'}"/>
 <rect x="100" y="45" width="220" height="200" fill="url(#glass)"/>
 <path d="M146 52L162 208 M280 55L263 212" stroke="white" opacity=".3" stroke-width="7"/>
 </g>
 <path d="${shape}" fill="none" stroke="#fff9e6" stroke-width="3"/>
 ${jar?'<rect x="147" y="47" width="126" height="30" rx="6" fill="#957346"/><rect x="163" y="131" width="94" height="59" fill="#fff2cf"/><circle cx="210" cy="161" r="15" fill="#b64d36"/>':
 `<ellipse cx="210" cy="${bowl?113:55}" rx="${bowl?110:85}" ry="${bowl?38:24}" fill="#708622" stroke="#fff3db" stroke-width="5"/>
 ${row.style==='Iced'?[165,210,250].map((x,n)=>`<rect x="${x-20}" y="${n===1?47:36}" width="40" height="30" rx="7" transform="rotate(${n%2?18:-13} ${x} 55)" fill="#fafdeb" fill-opacity=".48" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`).join(''):`<ellipse cx="210" cy="${bowl?113:55}" rx="64" ry="15" fill="#bbcd6c"/>`}`}
 <rect width="100%" height="100%" filter="url(#paper)" opacity=".21" style="mix-blend-mode:multiply"/>
 </svg>`
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
}
