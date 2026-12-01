"use client";

import {useEffect,useRef,useState} from "react";
import appVersion from "../public/app-version.json";

const VERSION=appVersion.version;
const STORAGE_KEY="hankki-jangbu-version";
const CHECK_INTERVAL=5*60*1000;
function compare(a,b){const x=String(a||"").split(".").map(Number),y=String(b||"").split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const n=(x[i]||0)-(y[i]||0);if(n)return Math.sign(n);}return 0;}

export default function UpdateNotice(){
 const [open,setOpen]=useState(false),[latestVersion,setLatestVersion]=useState(VERSION);
 const acknowledged=useRef(""),dismissed=useRef(""),latest=useRef(VERSION);
 useEffect(()=>{
   if(window.location.pathname.startsWith("/kiosk"))return;
   let stopped=false;
   try{acknowledged.current=localStorage.getItem(STORAGE_KEY)||"";}catch{}
   try{const a=sessionStorage.getItem(STORAGE_KEY)||"";if(compare(a,acknowledged.current)>0)acknowledged.current=a;}catch{}
   const requested=new URL(window.location.href).searchParams.get("_appv");
   if(requested&&/^\d+(\.\d+){2}$/.test(requested)&&compare(requested,acknowledged.current)>0)acknowledged.current=requested;
   function show(version){if(stopped||compare(version,acknowledged.current)<=0||compare(version,dismissed.current)<=0||compare(version,latest.current)<0)return;latest.current=version;setLatestVersion(version);setOpen(true);}
   async function check(){try{const response=await fetch("/app-version.json?_="+Date.now(),{cache:"no-store"});if(!response.ok)return;const data=await response.json();const v=String(data?.version||"");if(/^\d+(\.\d+){2}$/.test(v)&&compare(v,VERSION)>0)show(v);}catch{}}
   show(VERSION);check();
   const timer=window.setInterval(check,CHECK_INTERVAL);
   const visible=()=>{if(document.visibilityState==="visible")check();};
   window.addEventListener("focus",check);document.addEventListener("visibilitychange",visible);
   return()=>{stopped=true;window.clearInterval(timer);window.removeEventListener("focus",check);document.removeEventListener("visibilitychange",visible);};
 },[]);
 function applyUpdate(){
   const v=latest.current;acknowledged.current=v;dismissed.current=v;setOpen(false);
   try{localStorage.setItem(STORAGE_KEY,v);}catch{}
   try{sessionStorage.setItem(STORAGE_KEY,v);}catch{}
   if(compare(v,VERSION)>0){const url=new URL(window.location.href);url.searchParams.set("_appv",v);url.searchParams.set("_refresh",String(Date.now()));window.location.replace(url.toString());}
 }
 function later(){dismissed.current=latest.current;setOpen(false);}
 if(!open)return null;
 return <div className="update-backdrop" role="dialog" aria-modal="true" aria-labelledby="update-title"><section className="update-card"><div className="update-badge">새 버전 v{latestVersion}</div><h2 id="update-title">한끼장부가 업데이트되었습니다!</h2><p className="update-lead">엑셀 일괄 등록 및 인증 카드 일괄 발급</p><div className="update-items"><div><strong>QR·바코드 인증</strong><span>엑셀 등록 후 업체별 인증 카드 저장, ZIP 다운로드, A4 인쇄 및 QR 이메일 발송 기능을 이용할 수 있습니다.</span></div><div><strong>기존 기능 유지</strong><span>4자리 비밀번호, 식수 등록 및 정산 기능은 그대로 이용할 수 있습니다.</span></div><div><strong>업데이트 개선</strong><span>가로·세로 화면에 맞게 키오스크 크기가 자동 조절됩니다.</span></div></div><button type="button" className="update-now" onClick={applyUpdate}>지금 업데이트</button><button type="button" className="update-later" onClick={later}>나중에 하기</button><small>키오스크 화면에는 업데이트 팝업이 표시되지 않습니다.</small></section></div>;
}
