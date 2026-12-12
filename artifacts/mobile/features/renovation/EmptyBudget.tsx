import React from 'react';
import {View} from 'react-native';
import {Txt} from '@/components/ui/Txt';
import {Button} from '@/components/ui/Button';
import {Colors} from '@/constants/colors';
import {formatMoney} from './engine';

export function EmptyBudget({budget,reserve,onAdd,disabled=false}:{budget:number|null;reserve:number;onAdd?:()=>void;disabled?:boolean}){
  return <View style={{gap:12}} testID="panel-budget-empty">
    <Txt w="bold" style={{fontSize:20,lineHeight:28}}>Nie ma jeszcze kosztów</Txt>
    <Txt style={{fontSize:16,lineHeight:24,color:Colors.textSecondary}}>Dodaj wydatek lub zamówienie, aby zobaczyć podsumowanie budżetu.</Txt>
    {budget!==null&&<Txt style={{fontSize:16,lineHeight:24}}>Ustalony limit: {formatMoney(budget)}</Txt>}
    {reserve>0&&<Txt style={{fontSize:16,lineHeight:24}}>Ustalona rezerwa: {formatMoney(reserve)}</Txt>}
    {onAdd&&<Button label="Dodaj pierwszy wydatek" onPress={onAdd} disabled={disabled}/>}
  </View>;
}
