import {useEffect,useState} from 'react';
import {AppState} from 'react-native';

/** Recheck day boundaries and waiting times even when the local panel is idle. */
export function usePanelClock(){
  const [now,setNow]=useState(()=>new Date().toISOString());
  useEffect(()=>{
    const update=()=>setNow(new Date().toISOString());
    const interval=setInterval(()=>{if(AppState.currentState==='active')update();},60_000);
    const listener=AppState.addEventListener('change',state=>{if(state==='active')update();});
    return()=>{clearInterval(interval);listener.remove();};
  },[]);
  return now;
}
