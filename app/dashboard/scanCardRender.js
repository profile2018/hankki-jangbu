import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
export async function drawScanCard(canvas,company,restaurant){
 if(!/^[0-9a-f]{32}$/.test(company.scan_token||""))throw Error("유효한 인증 코드가 없습니다.");
 const qr=document.createElement("canvas"),bar=document.createElement("canvas");
 await QRCode.toCanvas(qr,company.scan_token,{width:330,margin:4,errorCorrectionLevel:"M"});
 JsBarcode(bar,company.scan_token,{format:"CODE128",width:2,height:90,margin:20,displayValue:false});
 canvas.width=Math.max(1000,bar.width+60);canvas.height=650;
 const ctx=canvas.getContext("2d"),mid=canvas.width/2;
 ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,650);
 ctx.fillStyle="#222";ctx.textAlign="center";ctx.font="bold 32px sans-serif";ctx.fillText(company.name,mid,48,canvas.width-60);
 ctx.font="24px sans-serif";ctx.fillText(restaurant.name+" · 한끼장부 식사 인증 카드",mid,86,canvas.width-60);
 ctx.drawImage(qr,mid-165,100);ctx.drawImage(bar,(canvas.width-bar.width)/2,448);
 ctx.fillText("키오스크 카메라에 코드를 보여주세요",mid,620,canvas.width-60);
 return canvas.toDataURL("image/png");
}
export function cardFilename(c){return (String(c.company_no)+"_"+String(c.name)).replace(/[\\/:*?"<>|\x00-\x1f]/g,"_").slice(0,120)+"_"+c.id+"_식사인증카드.png";}
export async function makeScanCard(c,r){return drawScanCard(document.createElement("canvas"),c,r);}
export function saveBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
