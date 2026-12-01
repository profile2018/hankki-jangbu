import {createClient} from "@supabase/supabase-js";
import QRCode from "qrcode";
export async function POST(request){
 try{
 const token=(request.headers.get("authorization")||"").match(/^Bearer (.+)$/)?.[1];
 if(!token)return Response.json({error:"로그인이 필요합니다."},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return Response.json({error:"데이터베이스 설정을 확인해 주세요."},{status:503});
 const s=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:"Bearer "+token}}});
 const {data:{user},error:ue}=await s.auth.getUser(token);if(ue||!user)return Response.json({error:"로그인이 만료되었습니다."},{status:401});
 const {companyId,restaurantId}=await request.json();
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 if(!uuid.test(companyId||"")||!uuid.test(restaurantId||""))return Response.json({error:"업체 정보 오류"},{status:400});
 const {data:member}=await s.from("restaurant_members").select("restaurant_id").eq("user_id",user.id).eq("restaurant_id",restaurantId).maybeSingle();if(!member)return Response.json({error:"권한이 없습니다."},{status:403});
 const [{data:c},{data:r}]=await Promise.all([s.from("companies").select("id,name,contact_email,scan_token").eq("id",companyId).eq("restaurant_id",restaurantId).eq("is_active",true).single(),s.from("restaurants").select("name").eq("id",restaurantId).single()]);
 if(!c||!r||! /^[0-9a-f]{32}$/.test(c.scan_token||""))return Response.json({error:"인증 코드를 확인할 수 없습니다."},{status:404});
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.contact_email||""))return Response.json({error:"담당자 이메일을 확인해 주세요."},{status:400});
 if(!process.env.RESEND_API_KEY)return Response.json({error:"이메일 발송 설정(RESEND_API_KEY)이 필요합니다."},{status:503});
 const qr=await QRCode.toBuffer(c.scan_token,{width:500,margin:4,errorCorrectionLevel:"M"});
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.RESEND_FROM_EMAIL||"한끼장부 <onboarding@resend.dev>",to:[c.contact_email],subject:r.name+" 식사 인증 QR코드",text:c.name+" 담당자님, 첨부된 QR코드를 해당 업체 직원에게만 전달해 주세요. 키오스크 카메라에 보여주면 업체 인증이 됩니다. 기존 비밀번호도 사용 가능합니다.",attachments:[{filename:"hankki-qr.png",content:qr.toString("base64")}]})});
 if(!response.ok)return Response.json({error:"메일 발송 서비스에서 요청을 거절했습니다. 발신자 설정과 이메일 주소를 확인해 주세요."},{status:502});return Response.json({ok:true});
 }catch{return Response.json({error:"인증 카드 이메일 처리 중 오류가 발생했습니다."},{status:500});}
}
