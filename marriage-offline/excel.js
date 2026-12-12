const titles={
  BP31:"पाराशर 31 · नवांश पाठ",BP32:"पाराशर 32 · नवांश पाठ",
  JP_first:"जातकपारिजात · लग्नेश पाठ",JP_second:"जातकपारिजात · धनेश पाठ",
  X13_both:"10.13 · दशा और अन्तर्दशा",X14_both:"10.14 · दशा और अन्तर्दशा",
  double7:"द्विगोचर · सप्तम या सप्तमेश",CharaD9:"चर अन्तर्दशा · नवांश सप्तमेश",
  KP7:"KP · सप्तम सम्बन्ध",AV_nonzero:"शुक्र · शून्य शेष छोड़कर",Phala7:"फलदीपिका + KP + द्विगोचर",
  X12:"फलदीपिका 10.12",AV_star:"शुक्र · नक्षत्र",AV_sign:"शुक्र · राशि",AV_lord:"शुक्र · राशिस्वामी",AV_any:"शुक्र · कोई एक",
  double:"गुरु–शनि द्विगोचर",jaimini:"जैमिनी चरदशा",KP:"KP प्रयोग",Phala_any:"फलदीपिका · कोई एक",
  Phala_all:"फलदीपिका · तीनों",Phala_double:"फलदीपिका + द्विगोचर",Phala_AV:"फलदीपिका + शुक्र",joint:"पाँचों पद्धतियाँ",
  VenusPair:"शुक्र सूक्ष्म + प्राण",JP_10_8:"जातकपारिजात 10 / 8",JP_10_9:"जातकपारिजात 10 / 9"
};
function label(key){
  const [id,level]=key.split("_");
  return titles[key] || "फलदीपिका 10."+id.slice(1)+" · "+({MD:"महादशा",AD:"अन्तर्दशा",PD:"प्रत्यन्तर"})[level];
}
function summary(rows){
  const groups=new Map();
  for(const row of rows){
    const key=row[2]+"|"+row[3];
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  return Array.from(groups.values(),group=>{
    const [,,shift,method]=group[0];
    function rate(column){
      const valid=group.filter(r=>r[column]!=null);
      return valid.length?+(100*valid.reduce((a,r)=>a+r[column],0)/valid.length).toFixed(2):null;
    }
    return [label(method),shift,group.length,rate(4),rate(5),group.filter(r=>r[6]!=null).length,rate(6),rate(7),group[0][8]==null?null:+(group.reduce((n,r)=>n+r[8],0)/group.length).toFixed(2)];
  });
}
// ZIP with uncompressed parts for a dependency-free Office Open XML workbook.
function zip(parts){
  const encoder=new TextEncoder(), files=[],directory=[];
  const crcTable=Array.from({length:256},(_,i)=>{
    let c=i;
    for(let k=0;k<8;k++) c=(c>>>1)^((c&1)?0xedb88320:0);
    return c;
  });
  function header(...values){
    const bytes=[];
    for(const v of values){
      if(Array.isArray(v))bytes.push(v[0]&255,v[0]>>>8&255,v[0]>>>16&255,v[0]>>>24&255);
      else bytes.push(v&255,v>>>8&255);
    }
    return Uint8Array.from(bytes);
  }
  let offset=0;
  for(const [name,xml] of Object.entries(parts)){
    const path=encoder.encode(name),data=encoder.encode(xml);
    let crc=-1;
    for(const byte of data)crc=(crc>>>8)^crcTable[(crc^byte)&255];
    const common=[20,0,0,0,33,[~crc],[data.length],[data.length],path.length,0];
    const local=header([0x04034b50],...common);
    files.push(local,path,data);
    directory.push(header([0x02014b50],20,...common,0,0,0,[0],[offset]),path);
    offset+=local.length+path.length+data.length;
  }
  const count=directory.length/2;
  const end=header([0x06054b50],0,0,count,count,[directory.reduce((a,b)=>a+b.length,0)],[offset],0);
  return new Blob([...files,...directory,end],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
function excel(rows,cohort){
  const sheets=[
    ["Summary",[["विधि","अंतर मिनट","कुल","वर्ष %","माह %","तिथि उपलब्ध","दिन %","चुने माह %","औसत चुने वर्ष"],...summary(rows)]],
    ["Records",[["नाम","विवाह","अंतर मिनट","विधि","वर्ष","माह","दिन","चुने माह %","कुल चुने वर्ष","संभावित कैलेंडर वर्ष"],
      ...rows.map(([name,date,shift,key,y,m,d,c,n,list])=>[name,date,shift,label(key),y,m,d,c==null?null:+(100*c).toFixed(2),n,list])]],
    ["Notes",[[cohort],["1 = मिलान, 0 = मिलान नहीं, खाली = अनुपलब्ध।"],
      ["शोध परिणाम। वर्ष और माह में एक भी संकेत मिलने पर मिलान गिना गया है।"],
      ["दिन का आकलन केवल पूरी तारीख वाले रिकॉर्ड पर हुआ है।"],
      ["शुक्र सूक्ष्म और प्राण का मिलान अवधि के किसी भी हिस्से के आधार पर है।"],
      ["पाराशर 31 और 32 में जीवन-वर्ष का कैलेंडर वर्ष से कोई भी मेल गिना है। माह और दिन लागू नहीं।"],
      ["चुने वर्ष केवल मूल समय पर हैं। 27 वर्ष की अवधि में दोनों किनारों के आंशिक वर्ष भी गिने हैं।"],
      ["अन्य नियमों की जाँच रोज़ दोपहर में हुई है। समय क्षेत्र स्रोत के अनुसार है।"],
      ["चुने माह % मूल जन्म समय पर 18वें से 45वें जन्मदिन के बीच का औसत है।"],
      ["अंतर मिनट जन्म समय में जोड़े गए मिनट हैं।"]]]
  ];
  const namespace="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const relationships="http://schemas.openxmlformats.org/package/2006/relationships";
  const base="application/vnd.openxmlformats-officedocument.spreadsheetml.";
  const parts={
    "[Content_Types].xml":`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${base}sheet.main+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${base}worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels":`<Relationships xmlns="${relationships}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml":`<workbook xmlns="${namespace}" xmlns:r="${rel}"><sheets>${sheets.map(([name],i)=>`<sheet name="${name}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels":`<Relationships xmlns="${relationships}">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}</Relationships>`
  };
  sheets.forEach(([name,table],i)=>{
    const columns=table[0].map((_,k)=>`<col min="${k+1}" max="${k+1}" width="${i===2?110:k===9?80:k===0||k===3?34:18}" customWidth="1"/>`).join("");
    const body=table.map((row,j)=>`<row r="${j+1}">${row.map((v,k)=>{
      const address=String.fromCharCode(65+k)+(j+1);
      if(v==null)return "";
      if(typeof v==="number")return `<c r="${address}"><v>${v}</v></c>`;
      return `<c r="${address}" t="inlineStr"><is><t>${v.replaceAll("&","&amp;").replaceAll("<","&lt;")}</t></is></c>`;
    }).join("")}</row>`).join("");
    parts["xl/worksheets/sheet"+(i+1)+".xml"]=`<worksheet xmlns="${namespace}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${columns}</cols><sheetData>${body}</sheetData>${i<2?'<autoFilter ref="A1:'+(i===0?"I":"J")+table.length+'"/>':""}</worksheet>`;
  });
  return zip(parts);
}
