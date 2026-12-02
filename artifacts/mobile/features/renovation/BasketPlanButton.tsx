import React,{useState} from 'react';
import {View} from 'react-native';
import {router} from 'expo-router';
import {Button} from '@/components/ui/Button';
import {Txt} from '@/components/ui/Txt';
import type {PurchaseSnapshot} from '../pricing/purchaseSummary';
import {usePanel} from './usePanel';
import {ordersFromBasket} from './basketImport';
export function BasketPlanButton({snapshot}:{snapshot:PurchaseSnapshot|null}){
  const {panel,dispatch,busy,active,role,error}=usePanel(),[message,setMessage]=useState(''),[failed,setFailed]=useState(false);
  return <View style={{gap:10,padding:16,borderWidth:1,borderColor:'#E2E8F0',borderRadius:16,backgroundColor:'#fff'}}>
    <Txt w="semibold" style={{fontSize:16,color:'#0F172A'}}>Zaplanuj dostawy i wydatki</Txt>
    <Txt style={{fontSize:14,lineHeight:21,color:'#475569'}}>Zapisz wybrany wariant w panelu {active?'wspólnego':'lokalnego'} remontu. Ceny i podział na dostawy zostaną zachowane. Następnie uzupełnij terminy oraz koszt wniesienia. Zapis planu nie składa zamówienia.</Txt>
    <Button label="Dodaj wybrany koszyk do planu zakupów" variant="outline" loading={busy} disabled={!panel||!snapshot||!['owner','editor'].includes(role)} onPress={()=>{setFailed(false);setMessage('');void (async()=>{try{if(!snapshot)throw Error('Poczekaj na aktualną wycenę.');const plan=ordersFromBasket(snapshot);if(panel?.orders.some(o=>o.reference.startsWith('basket:')&&!o.archived&&o.status!=='cancelled'&&o.reference!==plan.reference))throw Error('W panelu jest już aktywny plan z koszyka. Sprawdź go, zanim dodasz kolejną wycenę. Anuluj zastępowane planowane zamówienia, aby nie dublować budżetu.');await dispatch({type:'import_orders',...plan});setMessage('Zapisano plan zakupów. Uzupełnij terminy i niepotwierdzone opłaty w panelu.');}catch(e){setFailed(true);setMessage(e instanceof Error?e.message:'Nie udało się zapisać planu.');}})();}}/>
    {!!(message||error)&&<Txt accessibilityLiveRegion="polite" style={{fontSize:14,lineHeight:21,color:failed||error?'#991B1B':'#0F172A'}}>{message||error}</Txt>}
    <Button label="Otwórz panel remontu" variant="ghost" onPress={()=>router.push('/renovation')}/>
  </View>;
}
