const s=(t,e="USD")=>new Intl.NumberFormat("en-US",{style:"currency",currency:e,maximumFractionDigits:0}).format(t),l=t=>{if(!t)return"";const e=new Date(t);return isNaN(e.getTime())?"":new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short"}).format(e)},i=t=>{if(!t)return"";const e=new Date(t);return isNaN(e.getTime())?"":new Intl.DateTimeFormat("en-US",{dateStyle:"medium"}).format(e)},d=(t,e)=>{const a=e.map(c=>c.map(m=>`"${String(m).replaceAll('"','""')}"`).join(",")).join(`
`),r=new Blob([a],{type:"text/csv;charset=utf-8;"}),n=URL.createObjectURL(r),o=document.createElement("a");o.href=n,o.download=t,o.click(),URL.revokeObjectURL(n)},f=(t,e)=>{const a=`
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8" /></head>
    <body>
      <table border="1">
        ${e.map(c=>`<tr>${c.map(m=>`<td>${m}</td>`).join("")}</tr>`).join("")}
      </table>
    </body>
    </html>
  `,r=new Blob([a],{type:"application/vnd.ms-excel;charset=utf-8;"}),n=URL.createObjectURL(r),o=document.createElement("a");o.href=n,o.download=t,o.click(),URL.revokeObjectURL(n)};export{l as a,i as b,f as c,d,s as f};
