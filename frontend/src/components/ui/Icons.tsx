import * as React from "react"

export const FlagUK = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 512 512" {...props} className={`rounded-full overflow-hidden object-cover ${props.className || ''}`}>
    <mask id="circle-mask"><circle cx="256" cy="256" r="256" fill="white" /></mask>
    <g mask="url(#circle-mask)">
      <rect width="512" height="512" fill="#012169"/>
      <path d="M0,0 L512,512 M512,0 L0,512" stroke="#fff" strokeWidth="60"/>
      <path d="M0,0 L512,512 M512,0 L0,512" stroke="#C8102E" strokeWidth="40"/>
      <rect width="60" height="512" x="226" fill="#fff"/>
      <rect width="512" height="60" y="226" fill="#fff"/>
      <rect width="40" height="512" x="236" fill="#C8102E"/>
      <rect width="512" height="40" y="236" fill="#C8102E"/>
    </g>
  </svg>
)

export const FlagUA = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 512 512" {...props} className={`rounded-full overflow-hidden object-cover ${props.className || ''}`}>
    <mask id="circle-mask-ua"><circle cx="256" cy="256" r="256" fill="white" /></mask>
    <g mask="url(#circle-mask-ua)">
      <rect width="512" height="256" fill="#0057B7"/>
      <rect width="512" height="256" y="256" fill="#FFDD00"/>
    </g>
  </svg>
)