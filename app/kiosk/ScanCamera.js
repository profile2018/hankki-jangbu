"use client";
import {useEffect,useRef,useState} from "react";
import {BrowserMultiFormatReader} from "@zxing/browser";
import {DecodeHintType,BarcodeFormat} from "@zxing/library";
export default function ScanCamera({enabled,onCode}){
 const video=useRef(null),callback=useRef(onCode),active=useRef(enabled),last=useRef({code:"",at:0});
 const [on,setOn]=useState(true),[status,setStatus]=useState("카메라 연결 중"),[retry,setRetry]=useState(0);
 callback.current=onCode;active.current=enabled;
 useEffect(()=>{let disposed=false,controls; if(!on)return;const hints=new Map([[DecodeHintType.POSSIBLE_FORMATS,[BarcodeFormat.QR_CODE,BarcodeFormat.CODE_128]]]);const reader=new BrowserMultiFormatReader(hints,{delayBetweenScanAttempts:180,delayBetweenScanSuccess:500});
 (async()=>{try{controls=await reader.decodeFromConstraints({audio:false,video:{facingMode:{ideal:"user"},width:{ideal:1280},height:{ideal:720}}},video.current,(result)=>{if(disposed||!active.current||!result)return;const code=result.getText().trim().toLowerCase();if(!/^[0-9a-f]{32}$/.test(code))return;const now=Date.now();if(last.current.code===code&&now-last.current.at<2500)return;last.current={code,at:now};callback.current(code);});if(disposed){controls.stop();return;}setStatus("QR · 바코드 자동 인식");}catch{if(!disposed)setStatus("카메라 권한 또는 연결 확인");}})();
 return()=>{disposed=true;controls?.stop();const stream=video.current?.srcObject;stream?.getTracks?.().forEach(t=>t.stop());};},[on,retry]);
 return <aside style={{width:"min(180px,34vw)",textAlign:"center",fontSize:12}}>{on&&<video ref={video} muted autoPlay playsInline style={{width:"100%",aspectRatio:"4 / 3",objectFit:"contain",background:"#222",borderRadius:10,transform:"scaleX(-1)"}}/>}<div role="status">{on?status:"카메라 꺼짐"}</div><button type="button" onClick={()=>setOn(v=>!v)}>{on?"카메라 끄기":"카메라 켜기"}</button>{on&&status.includes("확인")&&<button type="button" onClick={()=>{setStatus("카메라 연결 중");setRetry(v=>v+1)}}>다시 연결</button>}</aside>;
}
