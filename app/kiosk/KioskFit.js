"use client";
import {useLayoutEffect,useRef,useState} from "react";
export default function KioskFit({mode,children}){
 const host=useRef(null),stage=useRef(null);
 const [size,setSize]=useState(null);
 useLayoutEffect(()=>{
   const root=host.current;
   if(!root)return;
   const update=()=>{const rect=root.getBoundingClientRect();const w=Math.floor(rect.width),h=Math.floor(rect.height);if(w<1||h<1)return;const wide=w>=h*1.12;const bw=wide?1120:720,bh=wide?680:960;const scale=Math.min(w/bw,h/bh);setSize(old=>old&&old.bw===bw&&old.bh===bh&&old.scale===scale?old:{bw,bh,scale,wide});};
   update();const observer=new ResizeObserver(update);observer.observe(root);window.addEventListener("resize",update);window.visualViewport?.addEventListener("resize",update);
   return()=>{observer.disconnect();window.removeEventListener("resize",update);window.visualViewport?.removeEventListener("resize",update);};
 },[]);
 return <div className="kiosk-fit-host" ref={host}><div className="kiosk-fit-stage" ref={stage} data-layout={size?.wide?"wide":"portrait"} data-mode={mode} style={{width:size?.bw||720,height:size?.bh||960,transform:"scale("+(size?.scale||1)+")",visibility:size?"visible":"hidden"}}>{children}</div></div>;
}
