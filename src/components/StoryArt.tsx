/** Purpose-built SVG illustrations. Geometry is illustrative, not additional forecast data. */
export function Network({ concentrated }: { concentrated: boolean }) {
  const pts = Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return {x:150+Math.cos(a)*105,y:155+Math.sin(a)*86};});
  return <svg viewBox="0 0 300 260" role="img" aria-label={concentrated ? "One central actor controls the surrounding network" : "Independent actors connect across a distributed network"}>
    <ellipse cx="150" cy="225" rx="120" ry="23" fill={concentrated?"#a0694b":"#6aab92"} opacity=".06"/>
    <g stroke={concentrated?"#b98163":"#79b7a0"} strokeOpacity=".5" fill="none">
      {pts.map((p,i)=><path key={i} d={concentrated?`M${p.x} ${p.y}L150 118`:`M${p.x} ${p.y}L${pts[(i+3)%12].x} ${pts[(i+3)%12].y}`} />)}
    </g>
    {pts.map((p,i)=><g key={i} transform={`translate(${p.x},${p.y})`}><path d="M-9-5 0-10 9-5V7L0 12-9 7Z" fill={concentrated?"#694d3e":"#4b806a"} stroke={concentrated?"#bc8b6e":"#a4d6ae"}/><path d="M-9-5 0 0 9-5M0 0v12" fill="none" stroke={concentrated?"#a5775d":"#81b593"}/></g>)}
    {concentrated?<g><path d="m130 119 20-12 20 12v51l-20 12-20-12Z" fill="#9e684e" stroke="#dcaa81"/><path d="M130 119V70l20-12 20 12v49l-20 12Z" fill="#b7805a" stroke="#e4b487"/><path d="m130 70 20 12 20-12M150 82v100" fill="none" stroke="#edc397"/><circle cx="150" cy="51" r="5" fill="#f1c49c"/></g>:<g fill="#b4dcb5">{[[109,111],[186,125],[145,188]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="9" fill="#2b4d3c" stroke="#a7d5aa"/><circle cx={x} cy={y} r="3"/></g>)}</g>}
  </svg>;
}
