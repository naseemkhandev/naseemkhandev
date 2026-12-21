// Each card reserves four units on its inside edge for the desktop gap.
export function cardTop(image, imageHeight, title, content, height, right = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="420" height="${height + 8}" viewBox="${right ? -4 : 0} 0 420 ${height + 8}" font-family="Arial,sans-serif">
  <title>${title}</title>
  <defs>
    <clipPath id="frame"><rect width="416" height="${height}" rx="14"/></clipPath>
    <linearGradient id="panel" x2="95%" y2="95%">
      <stop stop-color="#361670"/><stop offset="1" stop-color="#19112d"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="416" height="${height}" fill="url(#panel)"/>
    <image width="416" height="${imageHeight}" preserveAspectRatio="xMidYMin slice" xlink:href="${image}"/>
  </g>
  <rect x=".5" y=".5" width="415" height="${height-1}" rx="14" fill="none" stroke="#70509d"/>
  <g transform="translate(18 ${imageHeight})" fill="#d4b4ff" font-size="14">
    <text font-size="20" font-weight="bold" fill="white" y="31">${title}</text>
    <path stroke="#cfacff" stroke-width="2" fill="none" d="M364 30l13-13m-12 0h12v12"/>
    ${content}
  </g>
</svg>\n`;
}
