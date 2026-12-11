import React,{useState} from 'react';
import {View,Pressable,StyleSheet} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {Txt} from '@/components/ui/Txt';
import {Button} from '@/components/ui/Button';
import {Colors as C} from '@/constants/colors';
import {deadlineLabel,type AttentionItem} from './attention';

export function AttentionCard({items,onOpen}:{items:AttentionItem[];onOpen:(item:AttentionItem)=>void}){
  const [expanded,setExpanded]=useState(false);
  const overdue=items.filter(item=>item.days<0).length;
  return <View style={s.card} testID="panel-attention">
    <View style={s.heading}><Feather name="calendar" size={22} color={C.primary}/><Txt w="bold" style={s.title}>Terminy i pilne sprawy</Txt></View>
    <Txt style={s.caption}>{items.length?`Zaległe i na najbliższe 7 dni${overdue?` · po terminie: ${overdue}`:''}. Dotknij pozycji, aby sprawdzić szczegóły.`:'Nie masz zapisanych zaległych ani zbliżających się terminów. Dodaj daty w planie, wydatkach lub zakupach, aby je tutaj widzieć.'}</Txt>
    {(expanded?items:items.slice(0,4)).map(item=><Pressable key={item.key} accessibilityRole="button" testID={`panel-attention-${item.key}`} onPress={()=>onOpen(item)} style={({pressed})=>[s.item,pressed&&{backgroundColor:C.primaryBg}]}>
      <View style={s.content}>
        <View style={s.labels}><Txt w="semibold" style={[s.badge,item.days<0?s.overdue:item.days===0?s.today:s.upcoming]}>{deadlineLabel(item.days)}</Txt><Txt style={s.caption}>{item.kind} · {item.date.split('-').reverse().join('.')}</Txt></View>
        <Txt w="semibold" style={s.body}>{item.title}</Txt>
        <Txt style={s.detail}>{item.detail}</Txt>
      </View>
      <Feather name="chevron-right" size={20} color={C.textSecondary}/>
    </Pressable>)}
    {items.length>4&&<Button label={expanded?'Zwiń listę':`Pokaż wszystkie (${items.length})`} variant="outline" onPress={()=>setExpanded(value=>!value)}/>}
  </View>;
}
const s=StyleSheet.create({
  card:{padding:18,gap:12,borderRadius:16,borderWidth:1,borderColor:C.border,backgroundColor:C.white},
  heading:{flexDirection:'row',alignItems:'center',gap:10},title:{flex:1,fontSize:17,lineHeight:24,color:C.text},
  caption:{fontSize:13,lineHeight:20,color:C.textSecondary},body:{fontSize:16,lineHeight:24,color:C.text},detail:{fontSize:14,lineHeight:21,color:C.textSecondary},
  item:{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:14,borderTopWidth:1,borderColor:C.borderLight,minHeight:64},content:{flex:1,gap:6},
  labels:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:8},badge:{fontSize:12,lineHeight:18,paddingHorizontal:8,paddingVertical:4,borderRadius:6,overflow:'hidden'},
  overdue:{color:'#991B1B',backgroundColor:'#FEE2E2'},today:{color:'#92400E',backgroundColor:'#FEF3C7'},upcoming:{color:C.textSecondary,backgroundColor:C.surfaceAlt},
});
